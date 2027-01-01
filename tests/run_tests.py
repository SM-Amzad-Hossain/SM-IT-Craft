#!/usr/bin/env python3
"""SM-IT-Craft site checks: structure, SEO, security, a11y, performance.

Run: python3 tests/run_tests.py
Exit code 0 = all pass, 1 = failures.
"""
import json
import re
import subprocess
import sys
import xml.etree.ElementTree as ET
from html.parser import HTMLParser
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
failures = []
passes = []


def check(name, ok, detail=""):
    if ok:
        passes.append(name)
        print(f"  PASS  {name}")
    else:
        failures.append(name)
        print(f"  FAIL  {name}" + (f" — {detail}" if detail else ""))


def read(p):
    return (ROOT / p).read_text(encoding="utf-8")


# ---------------------------------------------------------------- files
print("\n[Files]")
for f in ["index.html", "css/style.css", "js/main.js", "favicon.png",
          "assets/logo.png", "assets/logo-mark.png",
          "robots.txt", "sitemap.xml", "llms.txt", "_headers"]:
    check(f"exists: {f}", (ROOT / f).exists())

html = read("index.html")
css = read("css/style.css")
js = read("js/main.js")

# ---------------------------------------------------------------- structure
print("\n[Structure]")
check("doctype", html.lstrip().lower().startswith("<!doctype html>"))
check('lang="en"', '<html lang="en">' in html)
check("viewport meta", 'name="viewport"' in html)
check("exactly one h1", len(re.findall(r"<h1[\s>]", html)) == 1)
check("title present", bool(re.search(r"<title>.+</title>", html, re.S)))

# heading order: no skipped levels
levels = [int(m) for m in re.findall(r"<h([1-6])[\s>]", html)]
skips = [f"h{a}->h{b}" for a, b in zip(levels, levels[1:]) if b - a > 1]
check("heading order has no skips", not skips, ", ".join(skips))

# anchor links resolve
ids = set(re.findall(r'id="([^"]+)"', html))
anchors = set(re.findall(r'href="#([^"]+)"', html))
missing = anchors - ids
check("all in-page anchors resolve", not missing, ", ".join(sorted(missing)))

# aria references resolve
for attr in ["aria-controls", "aria-labelledby", "aria-describedby"]:
    refs = set()
    for m in re.findall(attr + r'="([^"]+)"', html):
        refs.update(m.split())
    bad = refs - ids
    check(f"all {attr} targets exist", not bad, ", ".join(sorted(bad)))

# balanced tags (rough parse)
class Balance(HTMLParser):
    VOID = {"meta", "link", "br", "hr", "img", "input", "source", "wbr"}
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.stack = []
        self.errors = []
    def handle_starttag(self, tag, attrs):
        if tag not in self.VOID:
            self.stack.append(tag)
    def handle_endtag(self, tag):
        if tag in self.VOID:
            return
        if self.stack and self.stack[-1] == tag:
            self.stack.pop()
        elif tag in self.stack:
            while self.stack and self.stack[-1] != tag:
                self.errors.append(f"unclosed <{self.stack.pop()}> before </{tag}>")
            self.stack.pop()
        else:
            self.errors.append(f"stray </{tag}>")

parser = Balance()
parser.feed(html)
check("html tags balanced", not parser.errors and not parser.stack,
      "; ".join(parser.errors[:3]) + (f" unclosed: {parser.stack}" if parser.stack else ""))

# ---------------------------------------------------------------- SEO
print("\n[SEO]")
m = re.search(r'name="description" content="([^"]+)"', html)
check("meta description 50-160 chars", bool(m) and 50 <= len(m.group(1)) <= 160,
      f"len={len(m.group(1)) if m else 0}")
check("canonical link", 'rel="canonical"' in html)
for prop in ["og:title", "og:description", "og:url", "og:image", "og:type"]:
    check(f"meta {prop}", f'property="{prop}"' in html)
check("twitter card", 'name="twitter:card"' in html)

ld_blocks = re.findall(r'<script type="application/ld\+json">(.*?)</script>', html, re.S)
check("JSON-LD blocks present", len(ld_blocks) >= 2, f"found {len(ld_blocks)}")
for i, block in enumerate(ld_blocks):
    try:
        json.loads(block)
        check(f"JSON-LD block {i + 1} valid JSON", True)
    except json.JSONDecodeError as e:
        check(f"JSON-LD block {i + 1} valid JSON", False, str(e))

try:
    ET.parse(ROOT / "sitemap.xml")
    check("sitemap.xml valid XML", True)
except ET.ParseError as e:
    check("sitemap.xml valid XML", False, str(e))
check("robots.txt has sitemap", "Sitemap:" in read("robots.txt"))
check("llms.txt non-empty", len(read("llms.txt").strip()) > 100)

# ---------------------------------------------------------------- security
print("\n[Security]")
check("CSP meta present", "Content-Security-Policy" in html)
check("CSP blocks inline scripts", "script-src 'self'" in html and "'unsafe-inline'" not in html)
check("no inline event handlers", not re.search(r"\son\w+\s*=", html))
check("no javascript: URLs", "javascript:" not in html)
check("no eval() in JS", "eval(" not in js)
external = re.findall(r'<a [^>]*target="_blank"[^>]*>', html)
check("external links use noopener",
      all("noopener" in tag for tag in external),
      f"{sum(1 for t in external if 'noopener' not in t)} missing")
check("referrer policy meta", "Referrer-Policy" in html)
check("nosniff meta", "X-Content-Type-Options" in html)
check("_headers has HSTS", "Strict-Transport-Security" in read("_headers"))
check("_headers has X-Frame-Options", "X-Frame-Options" in read("_headers"))

# ---------------------------------------------------------------- accessibility
print("\n[Accessibility]")
check("skip link", 'class="skip-link"' in html and 'href="#main"' in html)
check("focus-visible styles", ":focus-visible" in css)
check("reduced-motion styles", "prefers-reduced-motion" in css)
check("44px touch targets (buttons)", ".btn {" in css and "min-height: 48px" in css)
check("menu toggle 44px", ".menu-toggle" in css and "width: 44px" in css)

# every input/select/textarea has a label
label_fors = set(re.findall(r'<label for="([^"]+)"', html))
field_ids = re.findall(r'<(?:input|select|textarea) [^>]*id="([^"]+)"', html)
unlabeled = [i for i in field_ids if i not in label_fors]
check("all form fields labelled", not unlabeled, ", ".join(unlabeled))

# every button has an accessible name (aria-label or visible text)
buttons = re.findall(r"(<button[^>]*>)(.*?)</button>", html, re.S)
def button_name(open_tag, inner):
    if 'aria-label="' in open_tag:
        return True
    text = re.sub(r"<[^>]+>", "", inner).strip()
    return bool(text)
check("all buttons have accessible names",
      all(button_name(tag, inner) for tag, inner in buttons))

# accordion buttons expose aria-expanded
faq_btns = re.findall(r'class="faq-btn"[^>]*', html)
check("faq buttons have aria-expanded", all("aria-expanded" in b for b in faq_btns))
check("menu toggle has aria-expanded", 'id="menuToggle"' in html and 'aria-expanded="false"' in html)

# no emoji in markup (icons are SVG per UI/UX Pro Max)
emoji_re = re.compile(r"[\U0001F300-\U0001FAFF\u2600-\u27BF\u2B00-\u2BFF]")
check("no emoji in markup", not emoji_re.search(html))

# contrast ratios for key token pairs
def lum(hexcolor):
    hexcolor = hexcolor.lstrip("#")
    r, g, b = (int(hexcolor[i:i + 2], 16) / 255 for i in (0, 2, 4))
    def f(c):
        return c / 12.92 if c <= 0.03928 else ((c + 0.055) / 1.055) ** 2.4
    return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b)

def contrast(a, b):
    la, lb = lum(a), lum(b)
    hi, lo = max(la, lb), min(la, lb)
    return (hi + 0.05) / (lo + 0.05)

tokens = dict(re.findall(r"--([\w-]+):\s*(#[0-9a-fA-F]{6})", css))
pairs = [
    ("ink on paper", "ink", "paper"),
    ("ink-soft on paper", "ink-soft", "paper"),
    ("muted on paper", "muted", "paper"),
    ("accent on paper", "accent", "paper"),
    ("white on accent", "ffffff", "accent"),
    ("dark-muted on dark", "dark-muted", "dark"),
    ("dark-text on dark", "dark-text", "dark"),
    ("error on surface", "error", "surface"),
    ("success on surface", "success", "surface"),
]
for name, fg, bg in pairs:
    fg_hex = tokens.get(fg, fg if fg == "ffffff" else None)
    bg_hex = tokens.get(bg)
    if not fg_hex or not bg_hex:
        check(f"contrast: {name}", False, "token missing")
        continue
    ratio = contrast(fg_hex, bg_hex)
    check(f"contrast: {name} ({ratio:.1f}:1 >= 4.5)", ratio >= 4.5, f"{ratio:.2f}")

# ---------------------------------------------------------------- performance
print("\n[Performance]")
imgs = re.findall(r"<img[^>]*>", html)
check("only brand logos use <img> (visuals are CSS/SVG)",
      all('src="assets/logo' in tag for tag in imgs))
check("all <img> tags have alt attributes", all("alt=" in tag for tag in imgs))
check("logo images are lazy-safe size (<200KB each)",
      all((ROOT / p).stat().st_size < 200 * 1024
          for p in ["assets/logo.png", "assets/logo-mark.png"]))
check("script deferred", '<script src="js/main.js" defer>' in html)
check("fonts display=swap", "display=swap" in html)
check("font preconnect", 'rel="preconnect" href="https://fonts.googleapis.com"' in html)
check("CLS-safe aspect-ratio used", "aspect-ratio" in css)
check("CWV monitoring in JS", "largest-contentful-paint" in js and "layout-shift" in js)
total = sum((ROOT / f).stat().st_size for f in ["index.html", "css/style.css", "js/main.js"])
check(f"total payload < 150KB ({total // 1024}KB)", total < 150 * 1024)

# JS syntax
print("\n[JS]")
r = subprocess.run(["node", "--check", str(ROOT / "js" / "main.js")],
                   capture_output=True, text=True)
check("node --check js/main.js", r.returncode == 0, r.stderr.strip()[:200])

# ---------------------------------------------------------------- summary
print(f"\n{'=' * 50}")
print(f"Passed: {len(passes)}   Failed: {len(failures)}")
if failures:
    print("Failures:")
    for f in failures:
        print(f"  - {f}")
    sys.exit(1)
print("All checks passed.")
