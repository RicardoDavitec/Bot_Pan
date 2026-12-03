#!/usr/bin/env python3
"""Confere se a marcacao do codigo segue a colocacao do MaintenanceTag."""
from __future__ import annotations

import argparse
import os
import re
import sys
from pathlib import Path

EXTENSOES = {".html", ".htm", ".tsx", ".jsx", ".vue"}
IGNORAR_DIR = {".git", "node_modules", ".venv", "venv", "__pycache__"}
ABRE = re.compile(
    r"<(?P<nome>[A-Za-z][\w.-]*)\b(?P<attrs>[^>]*?\bdata-maint-id\s*=\s*(?P<q>['\"])(?P<codigo>[^'\"]+)(?P=q)[^>]*)>",
    re.IGNORECASE | re.DOTALL,
)
CLASSE = re.compile(
    r"""(?:class|className)\s*=\s*(['"])(.*?)\1""",
    re.IGNORECASE | re.DOTALL,
)
SPAN = re.compile(
    r"""<span\b[^>]*\b(?:class|className)\s*=\s*(['"])[^'"]*\bmaint-tag\b[^'"]*\1[^>]*>(?P<miolo>.*?)</span>""",
    re.IGNORECASE | re.DOTALL,
)
LEGEND = re.compile(r"<legend\b[^>]*>.*?</legend>", re.IGNORECASE | re.DOTALL)
DINAMICO = re.compile(r"^\{[^{}]+\}$")


def _espaco_no_html(miolo: str) -> bool:
    """Espaco ou nbsp colado ao codigo. Quebra de linha do formatador nao conta."""
    if miolo[:1] in (" ", "\t", "\u00a0"):
        return True
    return "\u00a0" in miolo


def _tokens(attrs: str) -> list[str]:
    achado = CLASSE.search(attrs)
    if not achado:
        return []
    return achado.group(2).split()


def _linha(texto: str, indice: int) -> int:
    return texto.count("\n", 0, indice) + 1


def conferir_texto(texto: str, caminho: Path) -> list[str]:
    """Devolve mensagens de erro. Lista vazia significa marcacao aceita."""
    erros: list[str] = []
    for abertura in ABRE.finditer(texto):
        codigo = abertura.group("codigo")
        attrs = abertura.group("attrs")
        tokens = _tokens(attrs)
        linha = _linha(texto, abertura.start())
        prefixo = f"{caminho}:{linha}"
        if "elemento" not in tokens:
            erros.append(f"{prefixo}: {codigo} sem a classe elemento")
        casca = "elemento-painel" in tokens or "elemento-casca" in tokens
        janela = texto[abertura.end() : abertura.end() + 4000]
        if casca:
            span = next(
                (
                    item
                    for item in SPAN.finditer(janela)
                    if item.group("miolo").strip() == codigo
                    or DINAMICO.fullmatch(item.group("miolo").strip())
                ),
                None,
            )
            if span is None:
                erros.append(f"{prefixo}: {codigo} sem span.maint-tag na casca")
            elif _espaco_no_html(span.group("miolo")):
                erros.append(f"{prefixo}: {codigo} com espaco no HTML; o espaco fica no CSS")
            continue
        resto = janela.lstrip()
        legend = LEGEND.match(resto)
        if legend:
            resto = resto[legend.end() :].lstrip()
        span = SPAN.match(resto)
        if span is None:
            erros.append(f"{prefixo}: {codigo} sem span.maint-tag como primeiro filho")
            continue
        miolo = span.group("miolo")
        if _espaco_no_html(miolo):
            erros.append(f"{prefixo}: {codigo} com espaco no HTML; o espaco fica no CSS")
        valor = miolo.strip()
        if valor != codigo and not DINAMICO.fullmatch(valor):
            erros.append(f"{prefixo}: span {valor} diferente de {codigo}")
    return erros


def conferir(raiz: Path) -> list[str]:
    erros: list[str] = []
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
            erros.extend(conferir_texto(texto, caminho))
    return erros


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(description="Confere a colocacao do codigo de manutencao.")
    parser.add_argument("raiz", nargs="?", default=".", help="Pasta a conferir")
    args = parser.parse_args(argv)
    raiz = Path(args.raiz)
    if not raiz.is_dir():
        print(f"pasta inexistente: {raiz}", file=sys.stderr)
        return 2
    erros = conferir(raiz)
    for erro in erros:
        print(erro, file=sys.stderr)
    return 1 if erros else 0


if __name__ == "__main__":
    sys.exit(main())
