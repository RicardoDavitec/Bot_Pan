#!/usr/bin/env python3
"""Inventaria superficies de UI ainda sem data-maint-id.

Serve a qualquer repo no layout apps/web (SAMU, Bot_Pan e semelhantes):
paginas, layouts, forms, ConfigWindow, dialogos. Nao grava arquivo de produto.
"""
from __future__ import annotations

import argparse
import json
import os
import re
import sys
from pathlib import Path

import varrer_codigos
from validar_registro import CODIGO_RE, ler_itens

IGNORAR_DIR = {".git", "node_modules", ".venv", "venv", "__pycache__", "dist", "build"}
EXTENSOES = {".tsx", ".jsx", ".vue", ".html", ".svelte"}
STOP = {
    "admin",
    "page",
    "pages",
    "layout",
    "layouts",
    "panel",
    "form",
    "index",
    "src",
    "app",
    "apps",
    "web",
    "components",
}
FORM_RE = re.compile(r"<form\b", re.I)
CONFIG_RE = re.compile(r"<ConfigWindow\b")
DIALOG_RE = re.compile(r"""(?:role\s*=\s*['"]dialog['"]|aria-modal\s*=\s*['"]true['"])""", re.I)
MAINT_RE = re.compile(r"data-maint-id\s*=", re.I)
PAGINA_RE = re.compile(r"(?:^|[-_])(page|layout)$", re.I)


def stem_arquivo(nome: str) -> str:
    base = Path(nome).stem.lower()
    pecas = [p for p in re.split(r"[-_]+", base) if p and p not in STOP]
    bruto = "".join(pecas) or "item"
    bruto = re.sub(r"[^a-z]", "", bruto) or "item"
    if len(bruto) < 2:
        bruto = (bruto + "xx")[:2]
    return bruto[:4]


def proximo_codigo(prefixo: str, radical: str, ocupados: set[str]) -> str:
    radical = re.sub(r"[^a-z]", "", radical.lower())
    if len(radical) < 2:
        radical = (radical + "xx")[:2]
    radical = radical[:4]
    for n in range(1, 100):
        codigo = f"{prefixo}{radical}{n}"
        if CODIGO_RE.fullmatch(codigo) and codigo not in ocupados:
            ocupados.add(codigo)
            return codigo
    raise RuntimeError(f"sem codigo livre para {prefixo}{radical}")


def ocupados_na_raiz(raiz: Path, registro: Path | None) -> set[str]:
    usados = {codigo for codigo, _, _ in varrer_codigos.varrer(raiz)}
    if registro is None or not registro.is_file():
        return usados
    texto = registro.read_text(encoding="utf-8")
    itens, erros = ler_itens(texto)
    if erros or itens is None:
        return usados
    for item in itens:
        codigo = item.get("codigo")
        if isinstance(codigo, str):
            usados.add(codigo)
    return usados


def janela_tem_maint(linhas: list[str], inicio: int) -> bool:
    trecho = "\n".join(linhas[inicio : inicio + 12])
    return MAINT_RE.search(trecho) is not None


def inventar(raiz: Path, ocupados: set[str]) -> list[dict]:
    candidatos: list[dict] = []
    for dirpath, dirnames, filenames in os.walk(raiz, followlinks=False):
        base = Path(dirpath)
        dirnames[:] = [
            nome
            for nome in dirnames
            if nome not in IGNORAR_DIR and not (base / nome).is_symlink()
        ]
        for nome in filenames:
            caminho = base / nome
            if caminho.suffix.lower() not in EXTENSOES or caminho.is_symlink():
                continue
            try:
                texto = caminho.read_text(encoding="utf-8")
            except (UnicodeDecodeError, OSError):
                continue
            linhas = texto.splitlines()
            rel = caminho
            try:
                rel = caminho.relative_to(raiz)
            except ValueError:
                pass
            rel_s = str(rel).replace("\\", "/")
            radical = stem_arquivo(nome)

            if PAGINA_RE.search(Path(nome).stem) and "data-maint-id" not in texto:
                tipo = "q" if "layout" in Path(nome).stem.lower() else "p"
                codigo = proximo_codigo(tipo, radical, ocupados)
                candidatos.append(
                    {
                        "codigo": codigo,
                        "caminho": rel_s,
                        "descricao": f"Candidato {tipo} em {nome}",
                        "aposentado": False,
                        "motivo": "arquivo page/layout sem data-maint-id",
                        "linha": 1,
                    }
                )

            for numero, linha in enumerate(linhas, 1):
                if FORM_RE.search(linha) and not janela_tem_maint(linhas, numero - 1):
                    codigo = proximo_codigo("e", radical, ocupados)
                    candidatos.append(
                        {
                            "codigo": codigo,
                            "caminho": rel_s,
                            "descricao": f"Formulario em {nome}:{numero}",
                            "aposentado": False,
                            "motivo": "form sem data-maint-id na linha",
                            "linha": numero,
                        }
                    )
                if CONFIG_RE.search(linha) and not janela_tem_maint(linhas, numero - 1):
                    codigo = proximo_codigo("j", radical, ocupados)
                    candidatos.append(
                        {
                            "codigo": codigo,
                            "caminho": rel_s,
                            "descricao": f"ConfigWindow em {nome}:{numero}",
                            "aposentado": False,
                            "motivo": "ConfigWindow sem data-maint-id",
                            "linha": numero,
                        }
                    )
                if DIALOG_RE.search(linha) and not janela_tem_maint(linhas, numero - 1):
                    codigo = proximo_codigo("m", radical, ocupados)
                    candidatos.append(
                        {
                            "codigo": codigo,
                            "caminho": rel_s,
                            "descricao": f"Dialogo em {nome}:{numero}",
                            "aposentado": False,
                            "motivo": "dialog/aria-modal sem data-maint-id",
                            "linha": numero,
                        }
                    )
    return candidatos


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(
        description="Inventaria UI sem data-maint-id (nao grava o registro)."
    )
    parser.add_argument("raiz", nargs="?", default=".", help="Pasta do projeto")
    parser.add_argument(
        "--registro",
        default=".glpi/manutencao/registro-codigos.json",
        help="Registro para nao reutilizar codigo",
    )
    parser.add_argument("--json", action="store_true", help="Sai no formato do registro")
    args = parser.parse_args(argv)
    raiz = Path(args.raiz)
    if not raiz.is_dir():
        print(f"pasta inexistente: {raiz}", file=sys.stderr)
        return 2
    registro = Path(args.registro)
    if not registro.is_absolute():
        registro = raiz / registro
    ocupados = ocupados_na_raiz(raiz, registro if registro.is_file() else None)
    itens = inventar(raiz, ocupados)
    if args.json:
        print(json.dumps({"itens": itens}, ensure_ascii=True, indent=2))
    else:
        print(f"# candidatos={len(itens)} ocupados={len(ocupados)}")
        for item in itens:
            print(
                f"{item['codigo']}\t{item['caminho']}:{item['linha']}\t{item['motivo']}"
            )
    return 0


if __name__ == "__main__":
    sys.exit(main())
