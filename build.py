#!/usr/bin/env python3
"""Build mc.uhsmathclub.org into _site/.

Layout:
    content/      site.yml, home.yml, tryouts.md, resources.md
    assets/       photographs and the logo
    templates/    page templates, stylesheet, scripts
    static/       self-contained pages copied as they are (static/cheese -> /cheese)
    apps-script/  the fallback web app; Stylesheet.html, Script.html,
                  Form.html and Hello.html in there are GENERATED from
                  templates/ by this script

Run:  python build.py
"""

from __future__ import annotations

import json
import re
import shutil
import subprocess
import sys
from pathlib import Path
from xml.sax.saxutils import escape

import yaml
from jinja2 import Environment, FileSystemLoader, StrictUndefined
from markdown_it import MarkdownIt
from markupsafe import Markup
from PIL import Image

ROOT = Path(__file__).parent
OUT = ROOT / "_site"
CONTENT = ROOT / "content"
ASSETS = ROOT / "assets"
TEMPLATES = ROOT / "templates"
APPS_SCRIPT = ROOT / "apps-script"
STATIC = ROOT / "static"

DOMAIN = "mc.uhsmathclub.org"
LANGS = {"en": "en", "zh": "zh-Hans", "ko": "ko"}
IMAGE_WIDTHS = (800, 1600)
# The column is 58rem wide with 1.25rem gutters; a floated figure takes 46%
# of it. Below 48rem the figure goes full width.
SIZES = "(min-width: 60rem) 424px, (min-width: 48rem) 44vw, 100vw"

md = MarkdownIt("commonmark").enable("table")

# YAML folds a wrapped line into a space, and markdown does the same with a
# soft line break. Chinese does not use spaces between characters, so a
# paragraph wrapped for readability in home.yml would render with gaps in it.
# Hangul is deliberately excluded: Korean *does* space its words.
_CJK = "[\u3000-\u303F\u4E00-\u9FFF\uF900-\uFAFF\uFF01-\uFF60]"
_CJK_GAP = re.compile(f"(?<={_CJK})[ \n]+(?={_CJK})")


def fold_cjk(text: str) -> str:
    """Drop whitespace that sits between two CJK characters."""
    return _CJK_GAP.sub("", text)


# --------------------------------------------------------------------------
# template helpers
# --------------------------------------------------------------------------

def i18n(node: dict, tag: str = "p", cls: str = "") -> Markup:
    """Render one translated string as sibling blocks, one per language.

    Visibility is decided in CSS from [data-lang] on <html>, so the correct
    language is painted on the first frame with no flash.
    """
    if not isinstance(node, dict):
        raise TypeError(f"expected a mapping of languages, got {node!r}")

    attr = f' class="{cls}"' if cls else ""
    parts = []
    for key, html_lang in LANGS.items():
        if key not in node:
            raise KeyError(f"missing '{key}' translation in {node!r}")
        parts.append(
            f'<{tag} lang="{html_lang}"{attr}>{escape(str(node[key]))}</{tag}>'
        )
    return Markup('<div class="i18n">' + "".join(parts) + "</div>")


def picture(node: dict, eager: bool = False) -> Markup:
    """Render a responsive <picture> from a {src, alt} node."""
    src = node["src"]
    alt = node["alt"]
    stem = Path(src).stem
    variants = IMAGES[src]

    webp = ", ".join(f"/{stem}-{w}.webp {w}w" for w in variants)
    jpeg = ", ".join(f"/{stem}-{w}.jpg {w}w" for w in variants)
    widest = max(variants)
    width, height = variants[widest]

    alt_attrs = " ".join(
        f'data-{key}-alt="{escape(str(alt[key]), {chr(34): "&quot;"})}"'
        for key in ("zh", "ko")
    )

    return Markup(
        f'<picture><source type="image/webp" srcset="{webp}" sizes="{SIZES}">'
        f'<img src="/{stem}-{widest}.jpg" srcset="{jpeg}" sizes="{SIZES}" '
        f'width="{width}" height="{height}" '
        f'loading="{"eager" if eager else "lazy"}" '
        f'decoding="async" '
        f'alt="{escape(str(alt["en"]), {chr(34): "&quot;"})}" {alt_attrs}></picture>'
    )


# --------------------------------------------------------------------------
# check-in parity
# --------------------------------------------------------------------------

# templates/hello.html and apps-script/MATHCOUNTS.html are two hand-written
# copies of one screen, and they have drifted apart more than once: a string
# edited in one file, a message added to the other, a merge that left a key
# defined twice so the page showed the wrong error. The script itself is
# shared now (hello.js and form.js become Hello.html and Form.html), but the
# markup is still written twice. The build refuses to ship a divergence
# rather than letting it surface in front of a room of students.

_SPAN = re.compile(r'<span\b([^>]*\bdata-key="[^"]+"[^>]*)>([^<]*)</span>', re.S)
# Every message key a script uses is written as show(slot, "key"),
# bank("key") or fail(element, "key"), so the build can find them all.
_KEY_USE = re.compile(r'\b(?:show|bank|fail)\(\s*(?:[\w.]+\s*,\s*)?"([a-z][a-z-]*)"')
_TEMPLATE = re.compile(r'data-template-(\w+)="([^"]*)"')
SCRIPTS = ("hello.js", "form.js")


def _attr(attrs: str, name: str) -> str:
    found = re.search(name + r'="([^"]*)"', attrs)
    return found.group(1) if found else ""


def _message_bank(text: str) -> tuple[dict, list]:
    bank, duplicates = {}, []
    for match in _SPAN.finditer(text):
        attrs, english = match.group(1), " ".join(match.group(2).split())
        key = _attr(attrs, "data-key")
        if key in bank:
            duplicates.append(key)
            continue  # querySelector shows the first, so the first is compared
        bank[key] = (english, _attr(attrs, "data-zh"), _attr(attrs, "data-ko"))
    return bank, duplicates


def check_checkin_parity() -> None:
    pages = {
        "templates/hello.html": TEMPLATES / "hello.html",
        "apps-script/MATHCOUNTS.html": APPS_SCRIPT / "MATHCOUNTS.html",
    }
    texts = {name: path.read_text(encoding="utf-8") for name, path in pages.items()}

    problems = []
    banks = {}
    for name, text in texts.items():
        banks[name], duplicates = _message_bank(text)
        for key in duplicates:
            problems.append(f"{name} defines {key!r} more than once; only the first is ever shown")

    names = list(banks)
    left, right = banks[names[0]], banks[names[1]]

    for key in sorted(set(left) - set(right)):
        problems.append(f"{key!r} is in {names[0]} but not {names[1]}")
    for key in sorted(set(right) - set(left)):
        problems.append(f"{key!r} is in {names[1]} but not {names[0]}")

    for key in sorted(set(left) & set(right)):
        for lang, index in (("en", 0), ("zh", 1), ("ko", 2)):
            if left[key][index] != right[key][index]:
                problems.append(
                    f"{key!r} {lang} differs:\n"
                    f"      {names[0]}: {left[key][index]}\n"
                    f"      {names[1]}: {right[key][index]}"
                )

    greetings = {name: _TEMPLATE.findall(text) for name, text in texts.items()}
    if greetings[names[0]] != greetings[names[1]]:
        problems.append(
            "the greeting templates differ:\n"
            f"      {names[0]}: {greetings[names[0]]}\n"
            f"      {names[1]}: {greetings[names[1]]}"
        )

    # A script asking for a key that a page does not define shows an empty message.
    for script in SCRIPTS:
        used = set(_KEY_USE.findall((TEMPLATES / script).read_text(encoding="utf-8")))
        for name, bank in banks.items():
            for key in sorted(used - set(bank)):
                problems.append(f"templates/{script} shows {key!r}, which {name} does not define")

    if problems:
        raise SystemExit(
            "check-in parity failed:\n  - " + "\n  - ".join(problems) +
            "\n\nThese two files are maintained by hand. Fix both."
        )

    print(f"check-in: {len(left)} messages, both pages agree")


# --------------------------------------------------------------------------
# content loading
# --------------------------------------------------------------------------

def load_yaml(name: str) -> dict:
    return yaml.safe_load((CONTENT / name).read_text(encoding="utf-8"))


def load_tryouts() -> tuple[dict, Markup]:
    """Split front matter from per-language markdown blocks."""
    raw = (CONTENT / "tryouts.md").read_text(encoding="utf-8")
    _, front, body = raw.split("---", 2)
    meta = yaml.safe_load(front)

    blocks = re.split(r"<!--lang:(\w+)-->", body)[1:]
    rendered = []
    for key, chunk in zip(blocks[0::2], blocks[1::2]):
        if key not in LANGS:
            raise KeyError(f"tryouts.md has an unknown language block: {key}")
        rendered.append(
            f'<div lang="{LANGS[key]}">{md.render(chunk.strip())}</div>'
        )

    missing = set(LANGS) - set(blocks[0::2])
    if missing:
        raise KeyError(f"tryouts.md is missing language blocks: {sorted(missing)}")

    return meta, Markup('<div class="i18n">' + "".join(rendered) + "</div>")


# --------------------------------------------------------------------------
# images
# --------------------------------------------------------------------------

def build_images(sources: list[str]) -> dict:
    """Write webp + jpg at each width. Returns {src: {width: (w, h)}}."""
    table = {}
    for src in sources:
        image = Image.open(ASSETS / src)
        if image.mode != "RGB":
            image = image.convert("RGB")
        stem = Path(src).stem
        variants = {}

        for width in IMAGE_WIDTHS:
            if width > image.width:
                continue
            height = round(image.height * width / image.width)
            resized = image.resize((width, height), Image.LANCZOS)
            resized.save(OUT / f"{stem}-{width}.jpg", quality=82, optimize=True,
                         progressive=True)
            resized.save(OUT / f"{stem}-{width}.webp", quality=80, method=6)
            variants[width] = (width, height)

        if not variants:
            height = image.height
            image.save(OUT / f"{stem}-{image.width}.jpg", quality=82, optimize=True)
            image.save(OUT / f"{stem}-{image.width}.webp", quality=80, method=6)
            variants[image.width] = (image.width, height)

        table[src] = variants
        print(f"  {src} -> {sorted(variants)}")
    return table


# --------------------------------------------------------------------------
# icons
# --------------------------------------------------------------------------

def minify_svg() -> str:
    """Strip the XML prolog and the <style> block, inlining the two fills."""
    raw = (ASSETS / "favicon.svg").read_text(encoding="utf-8")
    path = re.search(r'<path class="cls-2"[^>]*\sd="([^"]+)"', raw).group(1)
    return (
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 170.18 170.18">'
        '<clipPath id="c"><circle cx="85.09" cy="85.09" r="85.09"/></clipPath>'
        '<circle cx="85.09" cy="85.09" r="85.09" fill="#132749"/>'
        f'<path clip-path="url(#c)" fill="#fdb717" d="{path}"/>'
        "</svg>"
    )


def build_icons(svg_path: Path) -> None:
    """Rasterize the logo. Needs rsvg-convert; skipped with a warning if absent."""
    if shutil.which("rsvg-convert") is None:
        print("  ! rsvg-convert not found - skipping PNG/ICO icons")
        return

    sizes = {"icon-192.png": 192, "icon-512.png": 512, "apple-touch-icon.png": 180}
    for name, size in sizes.items():
        subprocess.run(
            ["rsvg-convert", "-w", str(size), "-h", str(size),
             str(svg_path), "-o", str(OUT / name)],
            check=True,
        )

    subprocess.run(
        ["rsvg-convert", "-w", "256", "-h", "256", str(svg_path),
         "-o", str(OUT / "_ico.png")],
        check=True,
    )
    Image.open(OUT / "_ico.png").save(
        OUT / "favicon.ico", sizes=[(16, 16), (32, 32), (48, 48)]
    )
    (OUT / "_ico.png").unlink()
    print(f"  icons: {', '.join(sizes)}, favicon.ico")


# --------------------------------------------------------------------------
# build
# --------------------------------------------------------------------------

def main() -> int:
    if OUT.exists():
        shutil.rmtree(OUT)
    OUT.mkdir(parents=True)

    check_checkin_parity()

    site = load_yaml("site.yml")
    home = load_yaml("home.yml")
    tryouts_meta, tryouts_body = load_tryouts()

    endpoint = (site.get("apps_script_url") or "").strip()
    hello_mode = site.get("hello_mode", "form")
    if hello_mode is False:  # YAML reads a bare  off  as false
        hello_mode = "off"
    hello_mode = str(hello_mode or "form").strip()
    if hello_mode not in ("form", "redirect", "static", "off"):
        raise SystemExit(f"site.yml: hello_mode is {hello_mode!r}; use static, form, redirect or off")
    if hello_mode == "redirect" and not endpoint:
        raise SystemExit("site.yml: hello_mode is redirect but apps_script_url is empty")
    if not endpoint:
        print("  ! site.yml has no apps_script_url - /hello will not work")

    print("images:")
    global IMAGES
    IMAGES = build_images(
        [home["main"]["picture"]["src"]] + [p["src"] for p in home["pictures"]]
    )

    env = Environment(
        loader=FileSystemLoader(TEMPLATES),
        autoescape=True,
        undefined=StrictUndefined,
        trim_blocks=True,
        lstrip_blocks=True,
    )
    logo = Markup(minify_svg().replace("<svg ", '<svg aria-hidden="true" focusable="false" '))
    env.globals.update(i18n=i18n, picture=picture, logo=logo)

    pages = [
        ("index.html", "index.html", {
            "title": "Rancho MATHCOUNTS",
            "description": "A weekly after-school math enrichment program at "
                           "Rancho San Joaquin Middle School.",
            "page": "home",
            "home": home,
        }),
        ("tryouts.html", "tryouts/index.html", {
            "title": "Tryouts — Rancho MATHCOUNTS",
            "description": "When MATHCOUNTS tryouts happen and when registration opens.",
            "page": "tryouts",
            "meta": tryouts_meta,
            "body": tryouts_body,
        }),
        ("resources.html", "resources/index.html", {
            "title": "Resources — Rancho MATHCOUNTS",
            "description": "Books, practice sites, and past exams for "
                           "MATHCOUNTS preparation.",
            "page": "resources",
            "body": Markup(md.render(
                (CONTENT / "resources.md").read_text(encoding="utf-8"))),
        }),
        ("hello.html", "hello/index.html", {
            "title": "Check In — Rancho MATHCOUNTS",
            "description": None,
            "page": "hello",
            "noindex": True,
            "endpoint": endpoint,
            "mode": hello_mode,
        }),
        ("404.html", "404.html", {
            "title": "Page Not Found — Rancho MATHCOUNTS",
            "description": None,
            "page": "404",
            "noindex": True,
        }),
    ]

    print("pages:")
    for template_name, target, context in pages:
        context.setdefault("noindex", False)
        html = fold_cjk(env.get_template(template_name).render(**context))
        destination = OUT / target
        destination.parent.mkdir(parents=True, exist_ok=True)
        destination.write_text(html, encoding="utf-8")
        print(f"  /{target}")

    # static assets
    for name in ("site.css", "site.js", "form.js", "hello.js"):
        shutil.copy(TEMPLATES / name, OUT / name)

    # The encrypted check-in that the spreadsheet's "Build GitHub" commits.
    bundle = CONTENT / "checkin.json"
    if bundle.exists():
        shutil.copy(bundle, OUT / "hello" / "checkin.json")
    elif hello_mode == "static":
        print("  ! no content/checkin.json yet - run Build GitHub in the spreadsheet")

    # Self-contained pages published as they are, outside the site's design:
    # static/cheese/ becomes /cheese/. A folder's index.html is its address,
    # so static/cheese/projector/index.html serves /cheese/projector.
    if STATIC.exists():
        print("static:")
        for folder in sorted(p for p in STATIC.iterdir() if not p.name.startswith(".")):
            if folder.is_dir():
                shutil.copytree(folder, OUT / folder.name)
            else:
                shutil.copy(folder, OUT / folder.name)
            print(f"  /{folder.name}{'/' if folder.is_dir() else ''}")

    svg = minify_svg()
    (OUT / "favicon.svg").write_text(svg, encoding="utf-8")
    original = (ASSETS / "favicon.svg").stat().st_size
    print(f"icons:\n  favicon.svg {original} -> {len(svg.encode())} bytes")
    build_icons(ASSETS / "favicon.svg")

    (OUT / "site.webmanifest").write_text(json.dumps({
        "name": "Rancho MATHCOUNTS",
        "short_name": "MATHCOUNTS",
        "icons": [
            {"src": "/icon-192.png", "sizes": "192x192", "type": "image/png"},
            {"src": "/icon-512.png", "sizes": "512x512", "type": "image/png"},
        ],
        "theme_color": "#132749",
        "background_color": "#fbf7ef",
        "display": "browser",
    }, indent=2), encoding="utf-8")

    (OUT / "CNAME").write_text(DOMAIN + "\n", encoding="utf-8")
    (OUT / ".nojekyll").write_text("", encoding="utf-8")
    (OUT / "robots.txt").write_text(
        f"User-agent: *\nDisallow: /hello/\n\nSitemap: https://{DOMAIN}/sitemap.xml\n",
        encoding="utf-8",
    )

    urls = "".join(
        f"<url><loc>https://{DOMAIN}{path}</loc></url>"
        for path in ("/", "/tryouts/", "/resources/")
    )
    (OUT / "sitemap.xml").write_text(
        '<?xml version="1.0" encoding="UTF-8"?>'
        f'<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">{urls}</urlset>\n',
        encoding="utf-8",
    )

    # The Apps Script fallback shares the stylesheet, the language switch and
    # the whole check-in script with the site, pulled in with printing
    # scriptlets so there is one copy of each. These files are generated;
    # edit templates/, never these.
    print("apps script:")
    for target, source, wrapper in (
        ("Stylesheet.html", "site.css", "style"),
        ("Script.html", "site.js", "script"),
        ("Form.html", "form.js", "script"),
        ("Hello.html", "hello.js", "script"),
    ):
        (APPS_SCRIPT / target).write_text(
            f"<!-- GENERATED BY build.py FROM templates/{source} - DO NOT EDIT -->\n"
            f"<{wrapper}>\n"
            + (TEMPLATES / source).read_text(encoding="utf-8")
            + f"</{wrapper}>\n",
            encoding="utf-8",
        )
        print(f"  {target} regenerated from templates/{source}")

    print(f"\ndone -> {OUT}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
