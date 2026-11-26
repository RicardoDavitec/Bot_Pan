#!/usr/bin/env python3
"""Publica o HTML dos manuais para o site (F1.S1.P9). Sem PDF."""

from __future__ import annotations

import json
import subprocess
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
MANUAIS = ROOT / "docs/07_doc_academica/manuais"
PUBLICO = ROOT / "apps/web/public/manuais"
OPERADOR = ROOT / "apps/web/src/manuais"


def frontmatter(text: str) -> dict[str, str]:
    if not text.startswith("---\n"):
        return {}
    end = text.find("\n---", 4)
    if end < 0:
        return {}
    out: dict[str, str] = {}
    for line in text[4:end].splitlines():
        if ":" not in line:
            continue
        key, value = line.split(":", 1)
        out[key.strip()] = value.strip().strip('"')
    return out


def main() -> None:
    PUBLICO.mkdir(parents=True, exist_ok=True)
    OPERADOR.mkdir(parents=True, exist_ok=True)
    cards: list[dict[str, object]] = []
    for folder in sorted(p for p in MANUAIS.iterdir() if p.is_dir() and not p.name.startswith("_")):
        guides = sorted(folder.glob("guia_*.md"))
        if not guides:
            continue
        meta = frontmatter(guides[0].read_text(encoding="utf-8"))
        manual_id = meta.get("id") or folder.name
        publico = meta.get("publico", "true").lower() != "false"
        dest = PUBLICO / f"{manual_id}.html" if publico else OPERADOR / "operador.html"
        subprocess.check_call(
            ["pandoc", str(guides[0]), "-s", "-o", str(dest), "--metadata", f"lang=pt-BR"],
            cwd=folder,
        )
        if publico:
            cards.append(
                {
                    "id": manual_id,
                    "titulo": meta.get("titulo", manual_id).replace("*", "").strip(),
                    "perfil": meta.get("perfil", ""),
                    "versao": meta.get("versao_manual", ""),
                    "href": f"/manuais/{manual_id}.html",
                }
            )
    (PUBLICO / "index.json").write_text(
        json.dumps({"manuais": cards}, ensure_ascii=False, indent=2) + "\n",
        encoding="utf-8",
    )
    print(f"ok {len(cards)} manuais publicos")


if __name__ == "__main__":
    main()
