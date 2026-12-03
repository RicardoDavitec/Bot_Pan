#!/usr/bin/env python3
"""Testes de inventar_candidatos.py."""
from __future__ import annotations

import json
import sys
import tempfile
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

import inventar_candidatos  # noqa: E402


class TesteInventar(unittest.TestCase):
    def test_page_sem_tag_vira_painel(self) -> None:
        with tempfile.TemporaryDirectory() as pasta:
            raiz = Path(pasta)
            (raiz / "login-page.tsx").write_text(
                "export function LoginPage() { return <div/> }", encoding="utf-8"
            )
            itens = inventar_candidatos.inventar(raiz, set())
            self.assertTrue(any(i["codigo"].startswith("p") for i in itens))
            self.assertTrue(any("page/layout" in i["motivo"] for i in itens))

    def test_form_multilinha_ja_marcado(self) -> None:
        with tempfile.TemporaryDirectory() as pasta:
            raiz = Path(pasta)
            (raiz / "x.tsx").write_text(
                '<form\n  className="x"\n  data-maint-id="elogi1"\n>\n',
                encoding="utf-8",
            )
            itens = inventar_candidatos.inventar(raiz, set())
            self.assertFalse(any(i["codigo"].startswith("e") for i in itens))

    def test_form_e_configwindow(self) -> None:
        with tempfile.TemporaryDirectory() as pasta:
            raiz = Path(pasta)
            (raiz / "admin-x-page.tsx").write_text(
                '<form onSubmit={fn}>\n<ConfigWindow title="TARM">\n',
                encoding="utf-8",
            )
            itens = inventar_candidatos.inventar(raiz, set())
            prefixos = {i["codigo"][0] for i in itens}
            self.assertIn("p", prefixos)
            self.assertIn("e", prefixos)
            self.assertIn("j", prefixos)

    def test_nao_repete_codigo_ocupado(self) -> None:
        with tempfile.TemporaryDirectory() as pasta:
            raiz = Path(pasta)
            (raiz / "a-page.tsx").write_text("<div/>", encoding="utf-8")
            ocupados = {"ppage1", "ppage2"}
            itens = inventar_candidatos.inventar(raiz, ocupados)
            paineis = [i["codigo"] for i in itens if i["codigo"].startswith("p")]
            self.assertTrue(paineis)
            self.assertNotIn("ppage1", paineis)
            self.assertNotIn("ppage2", paineis)

    def test_page_ja_marcada_nao_duplica_painel(self) -> None:
        with tempfile.TemporaryDirectory() as pasta:
            raiz = Path(pasta)
            (raiz / "login-page.tsx").write_text(
                '<div data-maint-id="plogi1"></div>\n', encoding="utf-8"
            )
            itens = inventar_candidatos.inventar(raiz, {"plogi1"})
            self.assertFalse(any("page/layout" in i["motivo"] for i in itens))

    def test_cli_json(self) -> None:
        with tempfile.TemporaryDirectory() as pasta:
            raiz = Path(pasta)
            (raiz / "sms-page.tsx").write_text("<form></form>\n", encoding="utf-8")
            rc = inventar_candidatos.main([str(raiz), "--json"])
            self.assertEqual(rc, 0)


if __name__ == "__main__":
    unittest.main()
