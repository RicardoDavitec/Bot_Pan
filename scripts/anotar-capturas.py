#!/usr/bin/env python3
"""Desenha callouts numerados a partir de capturas/capturas.yml. F1.S1.P8."""

from pathlib import Path

import yaml
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parents[1]
CAPTURAS = ROOT / "docs/07_doc_academica/manuais/capturas"
COR = (245, 197, 24)
FONTE = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"


def desenhar(imagem: Image.Image, callouts: list) -> Image.Image:
    base = imagem.convert("RGBA")
    overlay = Image.new("RGBA", base.size, (0, 0, 0, 0))
    draw = ImageDraw.Draw(overlay)
    fonte = ImageFont.truetype(FONTE, 22)
    raio = 16
    for item in callouts:
        x, y = int(item["x"]), int(item["y"])
        draw.ellipse(
            (x - raio, y - raio, x + raio, y + raio),
            fill=COR + (255,),
            outline=(0, 0, 0, 255),
            width=2,
        )
        texto = str(item["n"])
        caixa = draw.textbbox((0, 0), texto, font=fonte)
        draw.text(
            (x - (caixa[2] - caixa[0]) / 2, y - (caixa[3] - caixa[1]) / 2 - 2),
            texto,
            fill=(0, 0, 0, 255),
            font=fonte,
        )
    return Image.alpha_composite(base, overlay).convert("RGB")


def main() -> None:
    manifesto = yaml.safe_load((CAPTURAS / "capturas.yml").read_text(encoding="utf-8"))
    for captura in manifesto["capturas"]:
        origem = CAPTURAS / captura["arquivo"]
        destino = CAPTURAS / captura["saida"]
        destino.parent.mkdir(parents=True, exist_ok=True)
        anotada = desenhar(Image.open(origem), captura["callouts"])
        anotada.save(destino)
        print(f"ok {captura['id']} {destino.relative_to(ROOT)}")


if __name__ == "__main__":
    main()
