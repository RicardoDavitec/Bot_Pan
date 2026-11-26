#!/usr/bin/env python3
"""Catálogo dos blocos <!-- ajuda: id --> (F1.S1.P11)."""
import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
MANUAIS = ROOT / "docs/07_doc_academica/manuais"
OUT = MANUAIS / "ajuda.json"
WEB = ROOT / "apps/web/src/ajuda/catalogo.json"
MOBILE = ROOT / "apps/mobile/lib/ajuda-catalogo.json"
BLOCK = re.compile(
    r"<!-- ajuda:\s*([a-z0-9-]+)(?:\s+nivel=(N[1-4]))?\s*-->\s*(.*?)\s*<!-- /ajuda -->",
    re.S,
)
FM = re.compile(r"^---\n(.*?)\n---\n", re.S)


def frontmatter(text: str) -> dict:
    match = FM.match(text)
    if not match:
        return {}
    data = {}
    for line in match.group(1).splitlines():
        if ":" not in line or line.startswith(" ") or line.startswith("-"):
            continue
        key, value = line.split(":", 1)
        data[key.strip()] = value.strip().strip('"')
    return data


def skip(path: Path) -> bool:
    rel = path.relative_to(MANUAIS)
    if path.name.startswith("Estudo"):
        return True
    return any(part.startswith("_") or part == "_saida" for part in rel.parts)


def collect() -> list[dict]:
    found: dict[str, dict] = {}
    for path in sorted(MANUAIS.rglob("*.md")):
        if skip(path):
            continue
        text = path.read_text(encoding="utf-8")
        fm = frontmatter(text)
        for match in BLOCK.finditer(text):
            aid, nivel, body = match.group(1), match.group(2), match.group(3)
            texto = " ".join(body.split())
            if not texto:
                raise SystemExit(f"ERRO: ajuda {aid} sem texto em {path}")
            entry = found.get(aid)
            manual = fm.get("id") or path.stem
            if entry is None:
                found[aid] = {
                    "id": aid,
                    "texto": texto,
                    "perfil": fm.get("perfil", ""),
                    "manual": manual,
                    "ancora": f"ajuda-{aid}",
                    "nivel_minimo": nivel or fm.get("nivel_minimo", ""),
                }
                continue
            if entry["texto"] != texto:
                raise SystemExit(f"ERRO: ajuda {aid} com textos diferentes")
    return [found[key] for key in sorted(found)]


def main() -> int:
    items = collect()
    payload = {"versao": 1, "itens": items}
    text = json.dumps(payload, ensure_ascii=False, indent=2) + "\n"
    alvos = [OUT, WEB, MOBILE]
    if "--check" in sys.argv:
        for alvo in alvos:
            current = alvo.read_text(encoding="utf-8") if alvo.exists() else ""
            if current != text:
                print(f"ERRO: {alvo} desatualizado. Rode scripts/extract_ajuda.py", file=sys.stderr)
                return 1
        print(f"ok ajuda.json {len(items)} itens")
        return 0
    for alvo in alvos:
        alvo.parent.mkdir(parents=True, exist_ok=True)
        alvo.write_text(text, encoding="utf-8")
    print(f"ajuda.json {len(items)} itens")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
