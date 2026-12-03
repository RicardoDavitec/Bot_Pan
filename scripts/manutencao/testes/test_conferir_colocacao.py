#!/usr/bin/env python3
"""Testes de conferir_colocacao.py."""
from __future__ import annotations

import sys
import tempfile
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

import conferir_colocacao  # noqa: E402


class TesteColocacao(unittest.TestCase):
    def test_bloco_e_fieldset_e_casca(self) -> None:
        texto = """
        <div class="elemento" data-maint-id="qkart1">
          <span class="maint-tag">qkart1</span>
        </div>
        <fieldset class="elemento" data-maint-id="eform1">
          <legend>Dados</legend>
          <span class="maint-tag">eform1</span>
        </fieldset>
        <div class="elemento elemento-painel" data-maint-id="ppain1">
          <div class="elemento-painel-corpo"></div>
          <span class="maint-tag">ppain1</span>
        </div>
        """
        self.assertEqual(conferir_colocacao.conferir_texto(texto, Path("tela.html")), [])

    def test_span_depois_do_texto(self) -> None:
        texto = '<div class="elemento" data-maint-id="qkart1"><p>Titulo</p><span class="maint-tag">qkart1</span></div>'
        erros = conferir_colocacao.conferir_texto(texto, Path("tela.html"))
        self.assertTrue(any("primeiro filho" in erro for erro in erros))

    def test_sem_classe_elemento(self) -> None:
        texto = '<div data-maint-id="qkart1"><span class="maint-tag">qkart1</span></div>'
        erros = conferir_colocacao.conferir_texto(texto, Path("tela.html"))
        self.assertTrue(any("sem a classe elemento" in erro for erro in erros))

    def test_espaco_no_html(self) -> None:
        texto = '<div class="elemento" data-maint-id="qkart1"><span class="maint-tag"> qkart1</span></div>'
        erros = conferir_colocacao.conferir_texto(texto, Path("tela.html"))
        self.assertTrue(any("espaco no HTML" in erro for erro in erros))

    def test_codigo_dinamico(self) -> None:
        texto = '<div className="elemento" data-maint-id="qkart1"><span className="maint-tag">{codigo}</span></div>'
        self.assertEqual(conferir_colocacao.conferir_texto(texto, Path("tela.tsx")), [])

    def test_pasta(self) -> None:
        with tempfile.TemporaryDirectory() as pasta:
            raiz = Path(pasta)
            (raiz / "ok.html").write_text(
                '<div class="elemento" data-maint-id="ccomp1"><span class="maint-tag">ccomp1</span></div>\n',
                encoding="utf-8",
            )
            self.assertEqual(conferir_colocacao.conferir(raiz), [])
            self.assertEqual(conferir_colocacao.main([str(raiz)]), 0)

    def test_pasta_inexistente(self) -> None:
        self.assertEqual(conferir_colocacao.main(["/pasta/que/nao/existe"]), 2)


if __name__ == "__main__":
    unittest.main()
