#!/usr/bin/env python3
"""Static verification for alexhraber.github.io Jekyll template, CSS, and README markers."""
import os
import re

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

for rel in (
    "index.html",
    "_includes/profile-portrait.html",
    "assets/profile/site.css",
    "assets/alex-raber-resume.pdf",
    "README.md",
):
    full = os.path.join(ROOT, rel)
    assert os.path.isfile(full) and os.path.getsize(full) > 0, f"Missing required file: {rel}"

index_html = open(os.path.join(ROOT, "index.html"), encoding="utf-8").read()
readme = open(os.path.join(ROOT, "README.md"), encoding="utf-8").read()

# Verify Jekyll front matter and include
assert index_html.startswith("---\n---\n"), "index.html must begin with Jekyll front matter"
assert "{% include_relative README.md %}" in index_html, "index.html must include README.md"
assert "{% include profile-portrait.html" in index_html, "index.html must include profile-portrait.html"

def between(src, start, end):
    assert start in src and end in src, f"Missing marker pair: {start} .. {end}"
    return src.split(start, 1)[1].split(end, 1)[0]

name = between(readme, "<!-- profile:name=", "-->").strip()
roles = between(readme, "<!-- profile:roles=", "-->").strip()
summary = re.sub(r"<[^>]+>", "", between(readme, "<!-- profile:summary -->", "<!-- /profile:summary -->")).strip()
assert name and roles and summary, "Hero metadata (name, roles, summary) must be non-empty"

for section, min_items in (
    ("metrics", 3),
    ("flagship", 3),
    ("opensource", 4),
    ("career", 5),
    ("research", 3),
):
    block = between(readme, f"<!-- profile:{section} -->", f"<!-- /profile:{section} -->")
    items = block.split("<li")[1:]
    assert len(items) >= min_items, f"Section {section} expected >= {min_items} items, found {len(items)}"

tools = between(readme, "<!-- profile:tools -->", "<!-- /profile:tools -->").split("<img ")[1:]
assert len(tools) >= 10, f"Expected >= 10 tools, found {len(tools)}"
domains = [d.strip() for d in between(readme, "<!-- profile:domains -->", "<!-- /profile:domains -->").split("·") if d.strip()]
assert len(domains) >= 5, f"Expected >= 5 domains, found {len(domains)}"
assert "data-profile-resume" in between(readme, "<!-- profile:contact -->", "<!-- /profile:contact -->")

print(f"check_site.py: OK (name={name!r}, tools={len(tools)}, domains={len(domains)})")
