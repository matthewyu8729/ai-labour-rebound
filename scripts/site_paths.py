"""Make generated HTML portable between a domain root and a project directory."""
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1] / "dist"


def relative_urls(page, html):
    prefix = "../" * len(page.parent.relative_to(ROOT).parts) or "./"
    return re.sub(r"""(\b(?:href|src)=["'])/(?!/)""", lambda m: m[1] + prefix, html)
