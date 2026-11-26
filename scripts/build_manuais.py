#!/usr/bin/env python3
"""Gera HTML, PDF A4/A5 e index.json dos manuais (F1.S1.P7)."""
import argparse
import hashlib
import json
import re
import subprocess
import sys
from datetime import datetime, timezone
from pathlib import Path

FM_RE = re.compile(r"^---\n(.*?)\n---\n", re.S)
PAGE_CSS = {
    "a4": "@page { size: A4; margin: 16mm; }",
    "a5": "@page { size: A5; margin: 10mm; }",
}
BASE_CSS = """
body { font-family: "Liberation Sans", sans-serif; font-size: 11pt; line-height: 1.4; color: #1a1a1a; }
h1 { font-size: 16pt; } h2 { font-size: 13pt; margin-top: 1.2em; }
a { color: #0b3d91; } code { font-size: 0.9em; }
blockquote { border-left: 3px solid #b00; padding-left: 0.8em; color: #333; }
"""


def frontmatter(text: str) -> dict:
    m = FM_RE.match(text)
    if not m:
        return {}
    data = {}
    for line in m.group(1).splitlines():
        if ":" not in line or line.startswith(" ") or line.startswith("-"):
            continue
        key, value = line.split(":", 1)
        data[key.strip()] = value.strip().strip('"')
    return data


def manuals(src: Path):
    for path in sorted(src.rglob("*.md")):
        if any(p.startswith("_") and p not in ("_comum",) for p in path.relative_to(src).parts[:-1]):
            continue
        if "_modelo" in path.parts or path.parent.name.startswith("_"):
            continue
        text = path.read_text(encoding="utf-8")
        fm = frontmatter(text)
        if "versao_manual" in fm and "id" in fm:
            yield path, text, fm


def check(src: Path) -> int:
    errors = 0
    found = 0
    for path, _text, fm in manuals(src):
        found += 1
        changelog = path.parent / "CHANGELOG.md"
        version = fm["versao_manual"]
        if not changelog.exists():
            print(f"ERRO: {path.relative_to(src)} sem CHANGELOG.md", file=sys.stderr)
            errors += 1
            continue
        if version not in changelog.read_text(encoding="utf-8"):
            print(f"ERRO: {changelog.relative_to(src)} nao contem {version}", file=sys.stderr)
            errors += 1
    if found == 0:
        print("ERRO: nenhum manual com versao_manual", file=sys.stderr)
        return 1
    return 1 if errors else 0


def inject_ajuda_anchors(html: str) -> str:
    """F1.S1.P11: cada comentário ajuda vira âncora ajuda-<id> no HTML."""
    def repl(match: re.Match) -> str:
        aid = match.group(1).strip()
        return f'<a id="ajuda-{aid}"></a>\n<!-- ajuda: {aid} -->'

    return re.sub(r"<!-- ajuda:\s*([a-z0-9-]+)\s*-->", repl, html)


def html_for(md: Path, css: str, out: Path) -> None:
    proc = subprocess.run(
        ["pandoc", str(md), "-f", "markdown", "-t", "html5", "--standalone"],
        check=True, capture_output=True, text=True,
    )
    html = inject_ajuda_anchors(proc.stdout)
    html = html.replace("</head>", f"<style>{BASE_CSS}\n{css}</style></head>", 1)
    out.write_text(html, encoding="utf-8")


def build(src: Path, out: Path) -> None:
    out.mkdir(parents=True, exist_ok=True)
    index = []
    for path, text, fm in manuals(src):
        folder = out / fm["id"]
        folder.mkdir(parents=True, exist_ok=True)
        stem = path.stem
        html_for(path, PAGE_CSS["a4"], folder / f"{stem}.html")
        for size in ("a4", "a5"):
            sized = folder / f"{stem}-{size}.html"
            html_for(path, PAGE_CSS[size], sized)
            subprocess.run(
                ["weasyprint", str(sized), str(folder / f"{stem}-{size}.pdf")],
                check=True,
            )
            sized.unlink()
        digest = hashlib.sha256(text.encode("utf-8")).hexdigest()
        index.append({
            "id": fm["id"],
            "perfil": fm.get("perfil", ""),
            "versao": fm["versao_manual"],
            "status": fm.get("status", ""),
            "publico": fm.get("publico", ""),
            "sha256": digest,
            "html": f"{fm['id']}/{stem}.html",
            "pdf_a4": f"{fm['id']}/{stem}-a4.pdf",
            "pdf_a5": f"{fm['id']}/{stem}-a5.pdf",
        })
        print(f"ok {fm['id']} {fm['versao_manual']}")
    payload = {
        "gerado_em": datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"),
        "manuais": index,
    }
    (out / "index.json").write_text(
        json.dumps(payload, ensure_ascii=False, indent=2) + "\n", encoding="utf-8",
    )
    print(f"index.json com {len(index)} manual(is)")


def main() -> int:
    parser = argparse.ArgumentParser()
    parser.add_argument("--root", required=True)
    parser.add_argument("--check", action="store_true")
    args = parser.parse_args()
    src = Path(args.root) / "docs/07_doc_academica/manuais"
    if args.check:
        code = check(src)
        if code:
            return code
        script = Path(args.root) / "scripts/extract_ajuda.py"
        return subprocess.call([sys.executable, str(script), "--check"])
    code = check(src)
    if code:
        return code
    build(src, src / "_saida")
    return 0


if __name__ == "__main__":
    sys.exit(main())
