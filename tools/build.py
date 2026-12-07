#!/usr/bin/env python3
"""NEVERENDING QROOM release build — no dependencies beyond Python 3.8+.

  python3 tools/build.py            # → dist/web/ (PWA, deploy to any static host)
                                    #   dist/web/mart/ (G05 Zero's Strange Mart, its own PWA)
                                    #   dist/web/tori/ (G02 Tori's Repair Shop, its own PWA)
                                    #   dist/web/qpet/ (Quantum Pet Rescue, its own PWA)
                                    #   dist/web/chrono/ (G03 Chrono's Butterfly Deck, its own PWA)
                                    #   dist/web/orbit/ (G04 Nexi's Marble Orbit, its own PWA)
                                    #   dist/web/stack/ (Lucky Stack, its own PWA)
                                    # → dist/qroom-single.html (one offline file, everything inlined)
                                    # → dist/itch/<game>.zip (HTML5 upload for itch.io, index.html at the root)

The version is read from src/app.js (VERSION) and stamped into sw.js so every release
invalidates the offline cache.
"""
import base64
import hashlib
import pathlib
import re
import shutil
import sys
import zipfile

ROOT = pathlib.Path(__file__).resolve().parent.parent
DIST = ROOT / "dist"
WEB = DIST / "web"

SCRIPTS = ["src/core/engine.js", "src/i18n.js", "src/store.js", "src/audio.js",
           "src/scenes.js", "src/card.js", "src/app.js"]
COPY = ["index.html", "guide.html", "manifest.webmanifest", "sw.js", "src", "assets", "LICENSE.md"]
SKIP_IN_WEB = {".DS_Store"}
# G05 (/mart/), G02 (/tori/), Quantum Pet Rescue (/qpet/), G03 (/chrono/), G04 (/orbit/) and Lucky Stack (/stack/) ship beside QROOM; their tests and dev pages stay out of the site
GAME_SKIP = {".DS_Store", "tests", "_*.html"}


def read(rel):
    return (ROOT / rel).read_text(encoding="utf-8")


def version():
    m = re.search(r"var VERSION = '([^']+)'", read("src/app.js"))
    if not m:
        sys.exit("VERSION not found in src/app.js")
    return m.group(1)


def data_uri(rel, mime):
    return "data:%s;base64,%s" % (mime, base64.b64encode((ROOT / rel).read_bytes()).decode("ascii"))


def build_web(v):
    if WEB.exists():
        shutil.rmtree(WEB)
    WEB.mkdir(parents=True)
    for item in COPY:
        src = ROOT / item
        dst = WEB / item
        if src.is_dir():
            shutil.copytree(src, dst, ignore=shutil.ignore_patterns(*SKIP_IN_WEB))
        else:
            shutil.copy2(src, dst)
    sw = (WEB / "sw.js").read_text(encoding="utf-8")
    sw = re.sub(r"var VERSION = 'qroom-[^']+';", "var VERSION = 'qroom-%s';" % v, sw)
    (WEB / "sw.js").write_text(sw, encoding="utf-8")
    for name, prefix in GAMES:
        build_game(name, prefix)
    # GitHub Pages: don't run Jekyll over the files
    (WEB / ".nojekyll").write_text("", encoding="utf-8")
    return sum(1 for p in WEB.rglob("*") if p.is_file())


GAMES = (("mart", "zmart"), ("tori", "tori"), ("qpet", "qpet"), ("chrono", "chrono"), ("orbit", "orbit"), ("stack", "stack"))


def build_game(name, prefix):
    """Copy a game folder and stamp its service worker with a hash of its files, so any change refreshes the offline cache."""
    src, dst = ROOT / name, WEB / name
    shutil.copytree(src, dst, ignore=shutil.ignore_patterns(*GAME_SKIP))
    h = hashlib.sha1()
    for p in sorted(dst.rglob("*")):
        if p.is_file() and p.name != "sw.js":
            h.update(p.relative_to(dst).as_posix().encode())
            h.update(p.read_bytes())
    cv = re.search(r"CONTENT_VERSION = '([^']+)'|CONTENT_VERSION: '([^']+)'", read(name + "/src/data.js"))
    cv = cv.group(1) or cv.group(2)
    sw = (dst / "sw.js").read_text(encoding="utf-8")
    sw, n = re.subn(r"var VERSION = '%s-[^']+';" % prefix, "var VERSION = '%s-%s-%s';" % (prefix, cv, h.hexdigest()[:8]), sw)
    if n != 1:
        sys.exit("VERSION not found in %s/sw.js" % name)
    (dst / "sw.js").write_text(sw, encoding="utf-8")
    return cv


def build_single(v):
    html = read("index.html")
    css = read("src/styles.css")
    # strip things that only make sense when served as a site
    html = re.sub(r'\s*<link rel="manifest"[^>]*>', "", html)
    html = re.sub(r'\s*<link rel="icon" href="assets/icons/icon-192.png"[^>]*>', "", html)
    html = re.sub(r'\s*<link rel="apple-touch-icon"[^>]*>', "", html)
    html = re.sub(r'\s*<meta property="og:image"[^>]*>', "", html)
    html = html.replace('href="assets/icons/favicon.svg"', 'href="%s"' % data_uri("assets/icons/favicon.svg", "image/svg+xml"))
    html = html.replace('<link rel="stylesheet" href="src/styles.css">', "<style>\n%s\n</style>" % css)

    js = []
    for rel in SCRIPTS:
        code = read(rel)
        if rel == "src/app.js":
            for img in sorted((ROOT / "assets/characters").glob("*.jpg")):
                rel_img = "assets/characters/" + img.name
                code = code.replace("'%s'" % rel_img, "'%s'" % data_uri(rel_img, "image/jpeg"))
        js.append("/* ---- %s ---- */\n%s" % (rel, code.replace("</script", "<\\/script")))
    bundle = "<script>window.QROOM_SINGLE = true;</script>\n<script>\n%s\n</script>" % "\n".join(js)
    html = re.sub(r'(\s*<script src="src/[^"]+"></script>)+', "\n  " + bundle.replace("\\", "\\\\"), html, count=1)
    if 'src="src/' in html or "assets/characters/" in html:
        sys.exit("single-file build still references external files")
    out = DIST / "qroom-single.html"
    out.write_text(html, encoding="utf-8")
    return out.stat().st_size


# itch.io plays the game in a frame from its own CDN: no service worker, no install manifest
ITCH_SKIP = {"sw.js", "manifest.webmanifest"}


def build_itch(name):
    """Zip a game folder already copied into dist/web/ for an itch.io HTML5 upload."""
    src = WEB / name
    html = (src / "index.html").read_text(encoding="utf-8")
    html = re.sub(r'\s*<link rel="manifest"[^>]*>', "", html)
    out = DIST / "itch" / ("%s.zip" % name)
    out.parent.mkdir(parents=True, exist_ok=True)
    with zipfile.ZipFile(out, "w", zipfile.ZIP_DEFLATED) as z:
        z.writestr("index.html", html)
        for p in sorted(src.rglob("*")):
            rel = p.relative_to(src).as_posix()
            if p.is_file() and rel != "index.html" and p.name not in ITCH_SKIP:
                z.write(p, rel)
    return out


def main():
    v = version()
    DIST.mkdir(exist_ok=True)
    n = build_web(v)
    size = build_single(v)
    print("QROOM %s" % v)
    print("  dist/web/               %d files (PWA, incl. mart/, tori/, qpet/, chrono/, orbit/ and stack/)" % n)
    print("  dist/qroom-single.html  %.0f KB (offline, no install)" % (size / 1024))
    for game, _ in GAMES:
        z = build_itch(game)
        print("  %-23s %.0f KB (itch.io HTML5 upload)" % (z.relative_to(ROOT), z.stat().st_size / 1024))


if __name__ == "__main__":
    main()
