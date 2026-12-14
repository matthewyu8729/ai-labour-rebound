"""Reconcile five supplied packages and generate the site's comparison pages.

Usage: python3 scripts/compare-occupations.py SOURCE_FOLDER [--write]
Requires openpyxl (read-only) and Node on PATH, or set JEVONS_NODE.
The source workbooks, reports and range files are read locally and never copied to dist.
"""
import argparse
from html import escape
from site_paths import relative_urls
from pathlib import Path
import json
import math
import os
import re
import subprocess

from openpyxl import load_workbook

ROOT = Path(__file__).resolve().parents[1]
STUDIES = [
    ("Software", "software-development", "Software developers", "US-software-scenario.json",
     "U.S. SOC 15-1252. The baseline scales 1,717,800 jobs by 2,000 paid hours per year. The 29% external, 10% publisher and 61% other funded split uses industry proxies.",
     "External output is a fixed engineering bundle formerly requiring one billed hour, including its share of nonbillable time. Funded output is comparable accepted engineering work.",
     "Fee pass-through, buyer response and how much of the backlog will receive funding are working assumptions. Some studies find slower work with AI. The task worksheet cannot represent a negative time saving."),
    ("Graphic", "graphic-design", "Graphic designers", "US-graphic-design-scenario.json",
     "U.S. SOC 27-1024. The baseline scales 253,100 jobs by 2,000 hours per year, including a paid-hours equivalent for owners. The 37.30% external share uses self-employment and industry proxies.",
     "One external unit is a fixed design bundle formerly requiring one billable designer hour, with its associated nonbillable time. The funded residual includes in-house and public work.",
     "Published industry counts do not identify the purchaser. The funded backlog, fee pass-through and buyer response are assumptions. The ranges file leaves central new-service revenue blank. The scenario and workbook explicitly use zero."),
    ("Customer", "customer-service", "Customer service representatives", "US-customer-service-scenario.json",
     "U.S. SOC 43-4051. The baseline scales 2,666,000 jobs by 2,000 paid hours per year. The 8% outsourced share is a business-support industry proxy. Offshore agent hours are excluded.",
     "One external unit is the mix and quality of resolved issues originally delivered per paid outsourced agent hour. The buyer is an organization purchasing support. Direct in-house and public provision use the funded mechanism.",
     "The outsourcing share, negotiated pass-through, buyer response and release of funded backlog are weakly identified. A shorter wait alone does not count as another resolved issue."),
    ("Lawyers", "lawyers", "Lawyers", "US-lawyers-scenario.json",
     "U.S. lawyers. The baseline scales 863,700 jobs by 2,000 hours per year, including owner hours as paid equivalents. The split is 63% external, 17% in-house or other funded and 20% government.",
     "One external unit is a fixed legal bundle formerly requiring one billed lawyer hour plus its share of unrecorded lawyer time. In-house and government work have separate workload and authorization assumptions.",
     "The in-house share is a residual. Fee pass-through, buyer response, funded backlog and new-category receipts are weakly identified."),
    ("Translation", "translation", "Written translation", "Translation-central.json",
     "Selected U.S.-based professional written translation. The portfolio has 4,000 purchased and 1,000 in-house baseline hours. National written-only hours and outsourcing shares are unavailable. The 80:20 split is a normalization.",
     "One purchased unit is 1,000 comparable source words into one target language. Existing translation memory, glossaries and deployed machine translation stay in the comparison workflow. Interpretation is excluded.",
     "The national occupation code combines translators and interpreters. The selected portfolio cannot provide a national translation result. Buyer response is provisional. The task worksheet cannot represent a negative time saving."),
]

# Workbook output cells and scale conversions into the engine's conventions.
CELLS = {
    "Software": {"Results": {"H0":"B2", "S":"B3", "returned":"B4", "netHours":"B5", "net":"B6", "totalRebound":("B7",100), "newRevenue":"B8"},
                 "Calculation": {"Hfixed":("B10:D10",1), "Hexisting":("B12:D12",1), "marketReturned":"B13", "fundedReturned":("C13:D13",1), "rows.0.P1":"B8", "rows.0.Q1":"B9", "rows.1.Hexisting":"C12","rows.2.Hexisting":"D12"}},
    "Graphic": {"Model": {"H0":"B7", "Hfixed":"B17", "S":"B18", "returned":"B23", "Hnew":"B21", "Htotal":"B22", "totalRebound":("B24",100), "net":"B25","newRevenue":"B26", "rows.0.P1":"B11", "rows.0.epsilon":"B13", "rows.0.Hexisting":"B15", "rows.1.Hexisting":"B16"}},
    "Customer": {"Results": {"H0":"D2", "savedShare":"D4", "S":"D7", "Hfixed":"D6", "Hnew":"D13", "Htotal":"D14", "netHours":"D15", "marketReturned":"B16", "fundedReturned":"C16", "totalRebound":("D17",100), "net":"D18", "rows.0.P1":"B9", "rows.0.epsilon":"B10", "rows.0.Hexisting":"B12", "rows.1.Hexisting":"C12"}},
    "Lawyers": {"Derived": {"H0":"D2", "savedShare":"D4", "Hfixed":"D7", "S":"D8", "rows.0.P1":"D10", "rows.0.epsilon":"D12", "rows.0.Q1":"D13", "Hexisting":"D16", "Hnew":"D18", "Htotal":"D19", "totalRebound":"D20", "net":"D21","newRevenue":"D22"}},
    "Translation": {"Central model": {"rows.0.r":"B3", "rows.1.r":"B5", "rows.0.P1":"B8", "rows.0.epsilon":"B10", "rows.0.Hexisting":"B12", "rows.1.Hexisting":"B13", "H0":"B14", "Hfixed":"B15", "S":"B16", "returned":"B17", "Hnew":"B19", "Htotal":"B20", "totalRebound":("B21",100), "net":"B22","newRevenue":"B23"},
                    "Cases": {"totalRebound":("J3",100), "net":"K3"}},
}

def single(folder, glob):
    paths = list(folder.glob(glob))
    if len(paths) != 1:
        raise ValueError(f"Expected one {glob} in {folder}: {paths}")
    return paths[0]

def read_study(parent, study):
    key, slug, name, scenario_file, scope, unit, gaps = study
    folder = parent / (key + "_Jevons")
    workbook = single(folder, "*.xlsx")
    sheets = load_workbook(workbook, read_only=True, data_only=True)
    checks = []
    for sheet, entries in CELLS[key].items():
        for metric, reference in entries.items():
            address, scale = (reference, 1) if isinstance(reference, str) else reference
            ws = sheets[sheet]
            if ":" in address:
                value = sum(cell.value for row in ws[address] for cell in row)
            else:
                value = ws[address].value
            checks.append(dict(key=metric, value=value * scale, cell=f"{sheet}!{address}"))
    sheets.close()
    scenario = json.loads((folder / scenario_file).read_text())
    range_data = json.loads(single(folder, "*ranges.json").read_text())
    ranges = range_data if isinstance(range_data, list) else range_data.get("parameters", range_data.get("inputs"))
    by_path = {}
    for record in ranges:
        path = record.get("JSON path") or record.get("Studio path") or record.get("id")
        if not path:
            continue
        if key == "Translation":
            head, _, tail = path.partition(".")
            ids = [segment["id"] for segment in scenario["segments"]]
            if head in ids:
                tail = "time." + tail if tail.startswith("tasks[") else tail
                path = f"segments.{ids.index(head)}.{tail}"
        path = re.sub(r"\[(\d+)\]", r".\1", path)
        by_path[path] = record

    checked_inputs = 0
    input_notes = []
    for i, segment in enumerate(scenario["segments"]):
        assert segment["time"]["method"] == "tasks"
        paths = {f"time.tasks.{j}.{field}": task[field]
                 for j, task in enumerate(segment["time"]["tasks"]) for field in ("b", "u", "s" if task["kind"] == "saved" else "g")}
        if segment["type"] == "market":
            assert segment["demand"]["method"] == "buyers"
            paths.update({"market."+k: v for k, v in segment["market"].items()})
            paths.update({"demand.buyers."+k: v for k, v in segment["demand"]["buyers"].items()})
        else:
            paths.update({k: segment[k] for k in ("H0", "D", "F")})
        for path, value in paths.items():
            assert isinstance(value, (int, float)) and math.isfinite(value), (key, path)
            record = by_path.get(f"segments.{i}.{path}", {})
            expected = record.get("Central", record.get("central"))
            if isinstance(expected, (int, float)):
                if not math.isclose(value, expected, abs_tol=1e-10, rel_tol=1e-10):
                    input_notes.append(f"{segment['id']} {path}: scenario {value:g}, ranges file {expected:g}.")
                else:
                    checked_inputs += 1
            else:
                input_notes.append(f"{segment['id']} {path}: no numeric estimate at the mapped ranges path.")
    return dict(slug=slug, name=name, scope=scope, unit=unit, gaps=gaps, scenario=scenario,
                workbook=workbook.name, report=single(folder, "*.pdf").name,
                scenario_file=scenario_file, checks=checks, checked_inputs=checked_inputs, input_notes=input_notes)

MODES = [
    ("scenario", "Central configurations", "Each study uses its own task, price, buyer and funding assumptions."),
    ("time", "Same 20% time saving", "Set fixed-output hours to 80% of baseline in every segment. Recalculate market costs and prices with each study’s own pass-through. Retain buyer and funded workload assumptions."),
    ("price", "Same 10% market price cut", "Set every market price to 90% of its own baseline price. Keep central time savings, buyer elasticities and funded settings. The cost-to-price calculation is bypassed."),
]

def number(value, places=0):
    return f"{value:,.{places}f}"

def hours(value):
    if abs(value) >= 1_000_000:
        return number(value / 1_000_000, 2) + "m"
    if abs(value) >= 1_000:
        return number(value / 1_000, 2) + "k"
    return number(value, 2 if value else 0)

def percent(value, signed=False):
    return f"{value:{'+' if signed and value else ''}.2f}%"

def mode_sections(body):
    controls = '<div class="run-switch" role="group" aria-label="Comparison run">' + "".join(
        f'<button type="button" data-run-button="{key}" aria-pressed="{str(key == "scenario").lower()}">{label}</button>'
        for key, label, _ in MODES) + '</div>'
    return controls + "".join(f'<section data-run="{key}" aria-label="{label}"{" hidden" if key != "scenario" else ""}>'
                              f'<p class="run-note">{desc}</p>{body(key)}</section>' for key, label, desc in MODES)

def table(headers, rows, caption):
    return f'<div class="comparison-scroll" tabindex="0" role="region" aria-label="{caption}"><table><caption>{caption}</caption><thead><tr>' + "".join(
        f'<th scope="col">{label}</th>' for label in headers
    ) + '</tr></thead><tbody>' + "".join(
        '<tr>' + f'<th scope="row">{row[0]}</th>' + "".join(f'<td>{value}</td>' for value in row[1:]) + '</tr>'
        for row in rows
    ) + '</tbody></table></div>'

def summary_row(study, mode):
    r = study["results"][mode]
    label = "Selected portfolio" if study["slug"] == "translation" else "U.S. occupation proxy"
    return [f'<a href="/occupations/{study["slug"]}/">{study["name"]}</a><small>{label}</small>',
            hours(r["H0"]), percent(r["savedShare"]*100)+f'<small>{hours(r["S"])} hours</small>',
            percent(r["totalRebound"]), percent(r["net"]*100, True)+f'<small>{hours(r["netHours"])} hours</small>',
            hours(r["marketReturned"]), hours(r["fundedReturned"]), hours(r["Hnew"])]

def segment_table(study, mode):
    r = study["results"][mode]
    return table(["Work setting", "Baseline hours", "Initially saved", "Hours restored", "Final existing hours", "Effective driver"],
         [[escape(x["name"]), hours(x["H0"]), hours(x["S"]), hours(x["returned"]), hours(x["Hexisting"]),
           f'{percent(x["priceCut"]*100)} price cut · ε {number(x["epsilon"],3)}' if x["type"] == "market" else escape(x["limit"])]
          for x in r["rows"]], "Results by segment")

def sources(study):
    file_labels = " · ".join(escape(study[k]) for k in ("scenario_file", "workbook", "report"))
    locators = ", ".join(escape(c["cell"]) for c in study["checks"])
    note = "".join(f"<li>{escape(x)}</li>" for x in study["input_notes"])
    return f'<p>{file_labels}</p><p>Engine outputs match {len(study["checks"])} workbook checks at numeric precision. {study["checked_inputs"]} active numeric inputs also match their ranges entries.</p><details><summary>Workbook cells checked</summary><p>{locators}</p></details>' + (f'<ul>{note}</ul>' if note else "")

def page(title, content, comparison=False):
    current = ' aria-current="page"' if comparison else ""
    return f'''<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>{title} | Human Labour Rebound Lab</title>
<link rel="stylesheet" href="/comparison.css"><script src="/comparison.js" defer></script></head>
<body><header><a class="brand" href="/#workspace">Human Labour Rebound <span>Lab</span></a><nav aria-label="Main navigation"><a href="/#workspace">Playground</a><a href="/comparison/"{current}>Compare occupations</a></nav></header>
<main>{content}</main></body></html>
'''

def comparison_page(studies):
    heading = """<h1>Compare occupations</h1>
<p class="intro">How much paid human work returns after AI saves time? Compare five U.S. research scenarios over one operating year relative to each study’s same-period baseline.</p>"""
    keys = ["Occupation or portfolio", "Baseline hours", "Initial time saved", "Rebound", "Net paid hours", "Market hours restored", "Funded hours restored", "New-service hours"]
    explanation = """<div class="reading"><p><strong>Rebound</strong> is the share of initially saved hours that return. At 100%, final hours equal baseline. Net change uses baseline hours as its denominator.</p>
<p><strong>Hours restored</strong> are measured from each segment’s fixed-output hours. The market and funded columns plus new-service hours add up to all hours restored. “m” means million and “k” means thousand.</p></div>"""
    def body(mode):
        findings = {
            "scenario": "Paid hours fall in all five central cases. Funded work restores more hours than market purchases in four of the five.",
            "time": "Paid hours fall in all five cases. More efficient work saves additional hours, and the assumed demand and funding bring back only part of that saving.",
            "price": "Graphic design is the only case to exceed baseline. Its 114.98% rebound raises paid hours by 0.62%.",
        }
        breakdown = "".join(f'<details class="study"><summary>{s["name"]} · segment results</summary>{segment_table(s, mode)}</details>' for s in studies)
        return f'<p class="run-finding">{findings[mode]}</p>' + table(keys, [summary_row(s, mode) for s in studies], "Annual paid human hours") + explanation + breakdown
    context = """<section class="notes"><h2>Coverage and evidence</h2>
<p>The 20% and 10% settings are experimental controls. The 20% run holds workload and funding assumptions fixed as efficiency rises. In the 10% run, the discount is imposed independently of whether central cost savings would cover it. The four occupation-wide baselines use job counts and assumed hours. Written translation covers a 5,000-hour portfolio. Compare percentages in their stated scopes and keep the absolute hours separate across studies.</p>
<p>Service units and prices differ across studies. We compare paid hours and use a percentage price change within each market. The four occupation-wide studies use near-2025–26 proxies. Translation uses an incumbent workflow with indicative 2025 prices. These are one-year scenarios.</p>
<p>All three runs use $0 per year in genuinely new-service revenue for each occupation. Evidence does not establish the revenue for new service categories. First-time buyers of existing services are included in the market response.</p>"""
    for s in studies:
        context += f'<details class="study"><summary>{s["name"]} · scope and reconciliation</summary><p>{s["scope"]}</p><p>{s["unit"]}</p><p>{s["gaps"]}</p>{sources(s)}</details>'
    context += "</section>"
    return page("Compare occupations", heading + mode_sections(body) + context, True)

def detail_page(study):
    name = study["name"]
    heading = f'<h1>{name}</h1><p class="intro">{study["scope"]}</p><p>{study["unit"]}</p>'
    def body(mode):
        r = study["results"][mode]
        cards = [(percent(r["savedShare"]*100), "Initial time saved"), (percent(r["totalRebound"]), "Rebound"),
                 (percent(r["net"]*100, True), "Paid hours vs. baseline")]
        return '<div class="summary-cards">' + "".join(f'<div><strong>{value}</strong><span>{label}</span></div>' for value,label in cards) + '</div>' + segment_table(study, mode)
    details = '<section class="notes"><h2>Central assumptions</h2>'
    for s in study["scenario"]["segments"]:
        details += f'<details class="study"><summary>{escape(s["name"])}</summary>'
        if s["type"] == "market":
            m = s["market"]
            b = s["demand"]["buyers"]
            details += f'<p>{number(m["h0"],3)} paid hours per baseline unit. {number(m["Q0"])} units/year at ${number(m["P0"],3)} per unit. Employer cost ${number(m["w"],3)}/hour. Added AI cost ${number(m["k"],3)}/unit. Pass-through {percent(m["tau"]*100)}.</p>'
            details += f'<p>Buyer worksheet: reference discount {percent(b["d"]*100)}, extra purchases by existing buyers {percent(b["i"]*100)} of baseline, potential entrant pool {percent(b["L"]*100)}, entrant conversion {percent(b["c"]*100)}, entrant basket {percent(b["v"]*100)} of an incumbent basket.</p>'
        else:
            details += f'<p>Desired workload is {percent(s["D"]*100)} of baseline output. Authorized hours are {percent(s["F"]*100)} of baseline hours.</p>'
        details += table(["Task", "Hour weight", "AI reach", "Time saved on reached hours"],
                         [[escape(t["name"]), percent(t["b"]*100), percent(t["u"]*100), percent((t["s"] if t["kind"]=="saved" else t["g"]/(1+t["g"]))*100)]
                          for t in s["time"]["tasks"]], "Task mix") + "</details>"
    details += f'<h2>Evidence and limits</h2><p>{study["gaps"]}</p><p>The central case uses one annual period and $0 in genuinely new-service revenue. No independent estimate of that revenue is used.</p>{sources(study)}</section>'
    return page(name, heading + mode_sections(body) + details)

def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("source_folder", type=Path)
    parser.add_argument("--write", action="store_true")
    args = parser.parse_args()
    studies = [read_study(args.source_folder, study) for study in STUDIES]
    run = subprocess.run([os.environ.get("JEVONS_NODE", "node"), str(ROOT / "scripts/compare-occupations.js")],
                         input=json.dumps(studies), encoding="utf-8", check=True, stdout=subprocess.PIPE)
    verified = json.loads(run.stdout)
    for study in verified:
        print(study["name"], len(study["checks"]), "workbook checks;", study["checked_inputs"], "ranges matches")
        for note in study["input_notes"]:
            print(" ", note)
        for mode, r in study["results"].items():
            print(f'  {mode:8} saved {r["savedShare"]:8.4%} / {r["S"]:.3f} h; rebound {r["totalRebound"]:8.4f}%; '
                  f'net {r["net"]:8.4%}; price cut {r["rows"][0]["priceCut"]:.4%}; '
                  f'market {r["marketReturned"]:.3f} h, funded {r["fundedReturned"]:.3f} h, new {r["Hnew"]:.3f} h')
    if args.write:
        path = ROOT / "dist/comparison"
        path.mkdir(exist_ok=True)
        (path / "index.html").write_text(relative_urls(path / "index.html", comparison_page(verified)))
        for study in verified:
            if study["slug"] != "lawyers":
                path = ROOT / "dist/occupations" / study["slug"]
                path.mkdir(exist_ok=True)
                (path / "index.html").write_text(relative_urls(path / "index.html", detail_page(study)))

if __name__ == "__main__":
    main()
