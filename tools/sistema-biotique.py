# Converte o esquema de encaixe do Biotique (PDF da Engenharia) no desenho
# do sistema da ficha: mesma geometria, tinta da ficha, enquadrado no quadro.
#
#   python -I sistema_biotique.py <entrada.pdf> <saida.svg>

import re
import sys

import pymupdf

TINTA = "#4b534b"      # --ficha-tinta, a mesma do desenho da Decathlon
LARGURA_ALVO = 379.15  # unidades do viewBox, como o sistema da Decathlon
MARGEM = 10            # pontos de folga em volta do conteudo, antes da escala
TRACO = 1.0            # espessura final, em unidades do viewBox


def conteudo(pagina):
    """Retangulo que abraca tudo que a pagina desenha, texto incluido."""
    r = None
    for d in pagina.get_drawings():
        r = d["rect"] if r is None else r | d["rect"]
    for b in pagina.get_text("dict")["blocks"]:
        r = r | pymupdf.Rect(b["bbox"])
    return r


def main(entrada, saida):
    doc = pymupdf.open(entrada)
    pagina = doc[0]

    caixa = conteudo(pagina)
    x0 = caixa.x0 - MARGEM
    y0 = caixa.y0 - MARGEM
    larg = caixa.width + MARGEM * 2
    alt = caixa.height + MARGEM * 2

    escala = LARGURA_ALVO / larg
    vb_larg = LARGURA_ALVO
    vb_alt = alt * escala

    bruto = pagina.get_svg_image(text_as_path=True)
    defs = bruto.split("<defs>")[1].split("</defs>")[0]
    corpo = bruto.split("</defs>")[1].rsplit("</svg>", 1)[0]

    # O traco vem com 1pt da prancheta; dentro do grupo em escala ele some.
    # Reescrevo para que o resultado na tela seja TRACO em unidades do viewBox.
    corpo = corpo.replace('stroke-width="1"', 'stroke-width="%s"' % n(TRACO / escala))
    corpo = corpo.replace('stroke="#000000"', 'stroke="%s"' % TINTA)

    # O exportador marca a camada com atributos do Inkscape; sem o namespace
    # dele o arquivo nao e XML valido, e a camada nao serve para nada aqui.
    corpo = re.sub(r'\s*inkscape:[a-zA-Z-]+="[^"]*"', "", corpo)

    saida_svg = (
        '<?xml version="1.0" encoding="UTF-8"?>\n'
        "<!--\n"
        "  Esquema de encaixe do Biotique, vindo do PDF da Engenharia\n"
        "  (esquemaencaixe biotique.pdf). Geometria intacta: so a tinta\n"
        "  virou a da ficha e o desenho foi enquadrado no quadro.\n"
        "  Perfil 25 x 50 a cada 38 mm: 25 de peca, 13 de vao.\n"
        "-->\n"
        '<svg xmlns="http://www.w3.org/2000/svg" '
        'xmlns:xlink="http://www.w3.org/1999/xlink" '
        'width="%s" height="%s" viewBox="0 0 %s %s" '
        'role="img" aria-label="Esquema de encaixe: dois perfis 25 x 50 '
        'montados no trilho, com 13 mm de vao entre eles">\n'
        '<g fill="%s" transform="scale(%s) translate(%s,%s)">'
        "%s\n</g>\n</svg>\n"
    ) % (
        n(vb_larg * 4), n(vb_alt * 4), n(vb_larg), n(vb_alt),
        TINTA, n(escala), n(-x0), n(-y0),
        corpo.rstrip(),
    )

    # As fontes dos numeros das cotas viram paths, e eles moram no <defs>.
    saida_svg = saida_svg.replace("<g fill=", "<defs>%s</defs>\n<g fill=" % defs, 1)

    with open(saida, "w", encoding="utf-8") as f:
        f.write(saida_svg)

    print("%s  %s x %s  (viewBox %s x %s)" % (saida, n(vb_larg * 4), n(vb_alt * 4), n(vb_larg), n(vb_alt)))
    print("paths: %d" % saida_svg.count("<path"))


def n(v):
    return ("%.4f" % v).rstrip("0").rstrip(".")


if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2])
