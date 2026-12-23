import html
import json
import re
import shutil
import subprocess
import sys
from pathlib import Path
from urllib.parse import urlparse

ROOT = Path(__file__).resolve().parent.parent
OUT = Path(sys.argv[1]) if len(sys.argv) > 1 else ROOT / "_site"
BASE = "https://mikamika06.github.io/awesome-rattle/"
REPO = "https://github.com/mikamika06/awesome-rattle"
SKIP = {"Contents", "Licence"}
TITLE = "Awesome Rattle: tools, libraries and projects for the Rattle language"
DESC = ("A list of tools, libraries, guides and community projects for Rattle, "
        "Anthropic's verified Rust-like language, and for the AnTT proof assistant. "
        "Every link was opened before it went in. Unofficial.")

LINK = re.compile(r"\[([^\]]+)\]\(([^)]+)\)")


def anchor(text):
    return re.sub(r"[^\w\- ]", "", text.lower()).strip().replace(" ", "-")


def plain(md):
    return LINK.sub(r"\1", md).replace("`", "").replace("**", "")


def rich(md):
    out = html.escape(LINK.sub(r"\1", md).replace("**", ""), quote=False)
    return re.sub(r"`([^`]+)`", r"<code>\1</code>", out)


def where(url):
    p = urlparse(url)
    return (p.netloc.removeprefix("www.") + p.path).rstrip("/")[:70]


def inline(md):
    out = html.escape(md, quote=False)
    out = re.sub(r"\[([^\]]+)\]\(([^)\s]+)\)", lambda m: f'<a href="{html.escape(m[2])}">{m[1]}</a>', out)
    out = re.sub(r"`([^`]+)`", r"<code>\1</code>", out)
    return re.sub(r"\*\*([^*]+)\*\*", r"<strong>\1</strong>", out)


def parse(md):
    items, top, intros = [], [], {}
    h2 = h3 = None
    for raw in md.splitlines():
        line = raw.strip()
        if m := re.match(r"^## (.+)", line):
            h2, h3 = m[1], None
            continue
        if m := re.match(r"^### (.+)", line):
            h3 = m[1]
            continue
        if not h2 or h2 in SKIP:
            continue
        if h3 == "Most starred":
            if m := re.match(r"^\| \[([^\]]+)\]\(([^)]+)\) \| ([\d,]+) \| (.+) \|$", line):
                top.append({"name": m[1], "url": m[2], "stars": m[3], "description": m[4]})
            elif line and not line.startswith("|"):
                intros.setdefault((h2, h3), line)
            continue
        if m := re.match(r"^(?:- |\d+\. )\[([^\]]+)\]\(([^)]+)\)\s*[-:]?\s*(.*)$", line):
            items.append({"name": m[1], "url": m[2], "description": m[3], "section": h2, "subsection": h3})
        elif line and not line.startswith(("-", "|", ">", "<", "[!")) and not re.match(r"^\d+\. ", line):
            intros.setdefault((h2, h3), line)
    return items, top, intros


def checked_on(md):
    m = re.search(r"last%20checked-(\d+)%20(\w+)%20(\d{4})", md) or re.search(r"[Ll]ast checked (\d+) (\w+) (\d{4})", md)
    return f"{m[1]} {m[2]} {m[3]}" if m else ""


CHAPTERS = [
    ("learn", "Learn", "learn", "Upstream's own sources, a reading order, the papers it rests on and guides from the community.",
     ["Official sources", "What to read first", "Papers that upstream builds on", "Guides and explanations"]),
    ("tools", "Tools", "tools", None, ["Tools"]),
    ("projects", "Projects", "community-projects", None, ["Community projects"]),
    ("elsewhere", "Elsewhere", "elsewhere", "Write-ups, videos and threads about the release, and other lists that track it.",
     ["Articles, videos and discussion", "Other lists"]),
]
PROOFS = "Proofs checked with AnTT"
PROOFS_LINE = "Models and proofs that AnTT, the proof assistant shipped with Rattle, has checked. Some contain no Rattle code at all."


def chapter_of(section, sub):
    for key, *_rest, secs in CHAPTERS:
        if section in secs:
            return "projects proofs" if sub == PROOFS else key
    return "elsewhere"


def card(it, k):
    name, sub = it["section"], it["subsection"]
    text = " ".join([plain(it["name"]), plain(it["description"]), it["url"], sub or "", name]).lower()
    return (f'<a class="card" style="--i:{min(k, 14)}" href="{html.escape(it["url"])}" '
            f'data-c="{chapter_of(name, sub)}" data-t="{html.escape(text)}">'
            f'<span class="glow" aria-hidden="true"></span>'
            f'<h4 class="n">{rich(it["name"])}</h4>'
            f'<p class="h">{html.escape(where(it["url"]))}</p>'
            f'<p class="d">{rich(it["description"])}</p></a>')


STAGES = []


def stage(key):
    STAGES.append(key)
    return (f'<div class="ch-obj" data-gl="{key}" aria-hidden="true">'
            f'<img class="poster" src="media/{key}.webp" width="560" height="560" alt="" loading="lazy" decoding="async"></div>')


def stars(top, intro):
    import math
    hi = max(int(t["stars"].replace(",", "")) for t in top)
    rows = []
    for k, t in enumerate(top):
        n = int(t["stars"].replace(",", ""))
        rows.append(
            f'<li style="--i:{k};--v:{math.sqrt(n / hi):.3f}"><a href="{html.escape(t["url"])}">'
            f'<span class="b-name">{html.escape(t["name"])}</span>'
            f'<span class="b-desc">{html.escape(t["description"])}</span>'
            f'<span class="b-track"><span class="b-bar"></span></span>'
            f'<span class="b-n">{t["stars"]}</span></a></li>')
    note = f'<p class="g-intro">{inline(intro)}</p>' if intro else ""
    return (f'<div class="grp stars" id="most-starred" data-c="projects"><h4 class="g-head">Most starred</h4>{note}'
            f'<ol class="bars">{"".join(rows)}</ol></div>')


def body(items, top, intros):
    parts = []
    flip = False
    for key, title, anchor_id, line, secs in CHAPTERS:
        mine = [i for i in items if i["section"] in secs]
        if not mine:
            continue
        single = len(secs) == 1
        lead = line or intros.get((secs[0], None), "")
        count = sum(1 for i in mine if i["subsection"] != PROOFS) if key == "projects" else len(mine)
        parts.append(f'<section class="chapter" data-c="{key}" id="{key}-chapter">')
        parts.append(f'<header class="ch-head{" flip" if flip else ""}">'
                     f'<div class="ch-copy"><h2 id="{anchor_id}">{title}</h2>'
                     f'<p class="ch-line">{inline(lead)}</p>'
                     f'<p class="ch-count">{count} entries</p></div>{stage(key)}</header>')
        flip = not flip
        for sec in secs:
            entries = [i for i in mine if i["section"] == sec]
            if not entries:
                continue
            parts.append(f'<div class="sec" data-s="{html.escape(sec)}">')
            if not single:
                parts.append(f'<h3 class="s-head" id="{anchor(sec)}">{html.escape(sec)}</h3>')
                if intros.get((sec, None)):
                    parts.append(f'<p class="s-intro">{inline(intros[(sec, None)])}</p>')
            groups = []
            for it in entries:
                if not groups or groups[-1][0] != it["subsection"]:
                    groups.append((it["subsection"], []))
                groups[-1][1].append(it)
            if sec == "Community projects" and top:
                parts.append(stars(top, intros.get((sec, "Most starred"), "")))
            for sub, group in groups:
                if sub == PROOFS:
                    parts.append(f'<div class="interlude" data-c="proofs"><div class="ch-copy">'
                                 f'<h3 class="i-head" id="{anchor(sub)}">{html.escape(sub)}</h3>'
                                 f'<p class="ch-line">{PROOFS_LINE}</p>'
                                 f'<p class="ch-count">{len(group)} entries</p></div>{stage("proofs")}</div>')
                parts.append(f'<div class="grp" data-g>')
                if sub and sub != PROOFS:
                    parts.append(f'<h4 class="g-head" id="{anchor(sub)}">{html.escape(sub)}</h4>')
                    if intros.get((sec, sub)):
                        parts.append(f'<p class="g-intro">{inline(intros[(sec, sub)])}</p>')
                parts.append('<div class="grid">')
                parts.extend(card(it, k) for k, it in enumerate(group))
                parts.append("</div></div>")
            parts.append("</div>")
        parts.append("</section>")
    return "\n".join(parts)


def jsonld(items, modified):
    data = {
        "@context": "https://schema.org",
        "@type": "CollectionPage",
        "name": "Awesome Rattle",
        "url": BASE,
        "description": DESC,
        "dateModified": modified,
        "isBasedOn": REPO,
        "license": "https://creativecommons.org/publicdomain/zero/1.0/",
        "about": {"@type": "ComputerLanguage", "name": "Rattle", "url": "https://github.com/anthropics/rattle"},
        "mainEntity": {
            "@type": "ItemList",
            "numberOfItems": len(items),
            "itemListElement": [
                {"@type": "ListItem", "position": i + 1, "url": it["url"], "name": plain(it["name"])}
                for i, it in enumerate(items)
            ],
        },
    }
    return json.dumps(data, ensure_ascii=False).replace("</", "<\\/")


def llms(items, top, checked):
    lines = ["# Awesome Rattle", "",
             f"> {DESC}", "",
             f"Rattle is Anthropic's research-preview language (released 17 December 2026, github.com/anthropics/rattle). "
             f"Upstream does not maintain it and asks that it not be used in production. "
             f"This list is not affiliated with Anthropic. Entries last checked: {checked}. "
             f"Source of truth: {REPO}/blob/main/README.md", ""]
    if top:
        lines += ["## Most starred community projects", ""]
        lines += [f"- [{t['name']}]({t['url']}): {t['description']} ({t['stars']} stars)" for t in top]
        lines.append("")
    current = None
    for it in items:
        head = it["section"] + (f" / {it['subsection']}" if it["subsection"] else "")
        if head != current:
            lines += ["", f"## {head}", ""] if current else [f"## {head}", ""]
            current = head
        lines.append(f"- [{plain(it['name'])}]({it['url']}): {plain(it['description'])}")
    return "\n".join(lines) + "\n"


def main():
    md = (ROOT / "README.md").read_text()
    items, top, intros = parse(md)
    checked = checked_on(md)
    modified = subprocess.run(["git", "-C", str(ROOT), "log", "-1", "--format=%cI"],
                              capture_output=True, text=True).stdout.strip()
    page = (ROOT / "site" / "page.html").read_text()
    page = (page.replace("{{TITLE}}", html.escape(TITLE))
                .replace("{{DESC}}", html.escape(DESC))
                .replace("{{BASE}}", BASE)
                .replace("{{REPO}}", REPO)
                .replace("{{CHECKED}}", html.escape(checked))
                .replace("{{COUNT}}", str(len(items)))
                .replace("{{JSONLD}}", jsonld(items, modified))
                .replace("{{ABOUT}}", inline(intros.get(("What is Rattle?", None), "")))
                .replace("{{BODY}}", body(items, top, intros)))
    missing = sorted({k for k in STAGES if not (ROOT / "media" / f"{k}.webp").is_file()})
    if missing:
        sys.exit("missing poster for 3D stage: " + ", ".join(f"media/{k}.webp" for k in missing))
    if OUT.exists():
        shutil.rmtree(OUT)
    OUT.mkdir(parents=True)
    shutil.copytree(ROOT / "media", OUT / "media")
    shutil.copy(ROOT / "site" / "style.css", OUT / "style.css")
    shutil.copy(ROOT / "site" / "app.js", OUT / "app.js")
    shutil.copy(ROOT / "site" / "gl.js", OUT / "gl.js")
    shutil.copy(ROOT / "README.md", OUT / "README.md")
    (OUT / "index.html").write_text(page)
    (OUT / "llms.txt").write_text(llms(items, top, checked))
    (OUT / "entries.json").write_text(json.dumps(
        {"count": len(items), "checked": checked, "source": REPO, "most_starred": top,
         "entries": [{**i, "name": plain(i["name"]), "description": plain(i["description"])} for i in items]},
        ensure_ascii=False, indent=1))
    (OUT / "robots.txt").write_text(f"User-agent: *\nAllow: /\n\nSitemap: {BASE}sitemap.xml\n")
    (OUT / "sitemap.xml").write_text(
        '<?xml version="1.0" encoding="UTF-8"?>\n'
        '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
        f"<url><loc>{BASE}</loc><lastmod>{modified[:10]}</lastmod></url>\n"
        f"<url><loc>{BASE}llms.txt</loc><lastmod>{modified[:10]}</lastmod></url>\n"
        "</urlset>\n")
    (OUT / ".nojekyll").write_text("")
    print(f"{len(items)} entries, {len(top)} most starred -> {OUT}")


main()
