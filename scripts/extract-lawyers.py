"""Extract supplied workbook records without recalculating or changing the source."""
import json, zipfile, re, pathlib, xml.etree.ElementTree as E
import argparse
from pathlib import Path as SourcePath

parser = argparse.ArgumentParser(description='Read a local occupation research package')
parser.add_argument('package', type=SourcePath, help='Directory with this occupation’s workbook and scenario files')
package = parser.parse_args().package
root=pathlib.Path(__file__).resolve().parents[1]
z=zipfile.ZipFile(package/'US-lawyers-evidence.xlsx')
ns={'s':'http://schemas.openxmlformats.org/spreadsheetml/2006/main'}
ss=[''.join(e.itertext()) for e in E.fromstring(z.read('xl/sharedStrings.xml'))] if 'xl/sharedStrings.xml' in z.namelist() else []
rels={x.attrib['Id']:x.attrib['Target'] for x in E.fromstring(z.read('xl/_rels/workbook.xml.rels'))}
out={}
for sh in E.fromstring(z.read('xl/workbook.xml')).find('s:sheets',ns):
    if sh.attrib['name'] not in ['Literature','Evidence','Profiles','Sensitivity','Derived']: continue
    target=rels[sh.attrib['{http://schemas.openxmlformats.org/officeDocument/2006/relationships}id']]
    target=target.lstrip('/') if target.startswith('/') else 'xl/'+target
    rows=[]
    for row in E.fromstring(z.read(target)).findall('s:sheetData/s:row',ns):
        values={}
        for c in row:
            col=re.sub(r'\d','',c.attrib['r']);v=c.find('s:v',ns);inline=c.find('s:is',ns)
            value=v.text if v is not None else ''.join(inline.itertext()) if inline is not None else ''
            if c.attrib.get('t')=='s': value=ss[int(value)]
            elif value and c.attrib.get('t') not in ['str','inlineStr']:
                try: value=float(value)
                except ValueError: pass
            values[col]=value
        rows.append(values)
    headers=rows[0];out[sh.attrib['name']]=[{str(headers[k]):r.get(k,'') for k in headers} for r in rows[1:]]
data={'central':json.loads((package/'US-lawyers-scenario.json').read_text()),'ranges':json.loads((package/'US-lawyers-parameter-ranges.json').read_text()),'workbook':out}
out.pop('Derived',None)
out['Sensitivity']=[x for x in out['Sensitivity'] if x['Scenario'] in ['Central','Unfavourable demand alignment','Strong buyers and full pass-through']]
# Publish only the fields required by the interactive page, not raw source files.
keep={'JSON path','Parameter ID','Central','Lower','Upper','Confidence','Method','Supporting IDs','Units','Valid domain','Exact definition','Evidence or rationale','Calculation','Limitations'}
data['ranges']=[{k:v for k,v in x.items() if k in keep} for x in data['ranges']]
keep_lit={'ID','Full title','Direct URL','Authors / corporate author','Year / edition','Source type','Locator','Limitations'}
data['workbook']['Literature']=[{k:v for k,v in x.items() if k in keep_lit} for x in data['workbook']['Literature']]
keep_e={'Evidence ID','Source ID','Parameter ID / family','Original estimate','Original definition and units','Source locator','Transfer limitation'}
data['workbook']['Evidence']=[{k:v for k,v in x.items() if k in keep_e} for x in data['workbook']['Evidence']]
(root/'dist/lawyers-data.js').write_text('globalThis.LawyerData='+json.dumps(data,ensure_ascii=False).replace('</','<\\/')+';\n')
print({k:len(v) for k,v in out.items()})
