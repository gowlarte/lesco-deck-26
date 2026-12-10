# -*- coding: utf-8 -*-
"""Recorta a elevacao da porta frontal de Curitiba do esquema tecnico em SVG.

O arquivo de origem (`esquema tecnico.svg`, Illustrator sobre AutoCAD) traz a
elevacao e a planta na mesma prancha A4, so com `line`, `polyline` e
`polygon` -- sem texto, sem carimbo e sem cota. Separar e, de novo, questao
de faixa de papel: entre os dois desenhos ha 40 pontos de folga.

Tres coisas que o arquivo esconde e o script resolve:

  . as classes `st0` (aqua) e `st2`/`st3` (vermelho) nao sao desenho. Sao
    oito linhas de construcao e um ponto solto do CAD;

  . a tinta vai assada. O desenho entra na ficha por <img>, e um <img> e um
    documento a parte: `currentColor` ali nao enxerga a cor da ficha;

  . o traco do CAD e 0,5, e o quadro reduz o desenho. Sem reescalar o traco
    junto, a elevacao chega em meio pixel no palco e some na projecao. O
    alvo e o mesmo traco dos wireframes de perfil, que sao o padrao que le:
    2,1 px no palco de 1920.

Uso:
    python -I tools/esquema-curitiba.py <esquema.svg> <pasta-de-saida>
"""

import io
import os
import re
import sys

# A fronteira entre os dois desenhos, em unidades do viewBox de 595 x 842.
# A elevacao ocupa 175,8 a 505,0 e a planta 546,5 a 557,3: 525 cai na folga.
CORTE_Y = 525.0

# Classes que nao sao desenho: linha de construcao em aqua e ponto em vermelho.
CLASSES_FORA = {'st0', 'st2', 'st3'}

TINTA = {
    'elevacao': '#edf2ed',   # --ficha-claro, sobre a banda verde
    'planta':   '#4b534b',   # --ficha-tinta, sobre o papel
}

# Largura do quadro no palco, para cada desenho, e o traco que se quer ver
# nele. Daqui sai a espessura em unidades do arquivo.
QUADRO = {
    'elevacao': 283.0,
    'planta':   420.4,
}

# O traco que se quer ver no palco de 1920, por desenho.
#
# O padrao da ficha sao os wireframes de perfil, em 2,1 px -- e e o que o
# Matheus pediu. Na elevacao ele nao cabe, e isso foi medido: o muxarabi e
# uma trama de celulas de ~6 unidades, e no quadro da banda (283 px para 515
# unidades de desenho) cada celula tem 3,3 px. Com 2,1 px de traco a celula
# fecha e os dois paineis viram bloco solido; com 1,2 ainda fecha. 0,75 e o
# mais grosso que ainda deixa a trama aparecer nesse tamanho.
#
# A leitura de verdade da elevacao nao esta aqui: esta no slide proprio, onde
# ela tem 800 px e carrega o traco do padrao sem fechar.
TRACO_NO_PALCO = {'elevacao': 0.75, 'planta': 1.7}

ELEMENTO = re.compile(r'<(line|polyline|polygon)\b([^>]*?)/?>', re.S)
NUMERO = re.compile(r'-?\d*\.?\d+(?:[eE][-+]?\d+)?')


def atributo(texto, nome):
    m = re.search(nome + r'="([^"]*)"', texto)
    return m.group(1) if m else None


def caixa(tag, attrs):
    """Caixa do elemento. Line e polyline/polygon sao retos: basta os pontos."""
    if tag == 'line':
        xs = [float(atributo(attrs, n) or 0) for n in ('x1', 'x2')]
        ys = [float(atributo(attrs, n) or 0) for n in ('y1', 'y2')]
    else:
        nums = [float(n) for n in NUMERO.findall(atributo(attrs, 'points') or '')]
        xs, ys = nums[0::2], nums[1::2]
    if not xs or not ys:
        return None
    return min(xs), min(ys), max(xs), max(ys)


def main(origem, destino):
    svg = io.open(origem, encoding='utf-8').read()

    grupos = {'elevacao': [], 'planta': []}
    limites = {'elevacao': None, 'planta': None}

    for m in ELEMENTO.finditer(svg):
        tag, attrs = m.group(1), m.group(2)
        if (atributo(attrs, 'class') or '') in CLASSES_FORA:
            continue
        cx = caixa(tag, attrs)
        if cx is None:
            continue
        meio = (cx[1] + cx[3]) / 2.0
        faixa = 'elevacao' if meio < CORTE_Y else 'planta'

        limpo = re.sub(r'\s*class="[^"]*"', '', attrs).strip()
        grupos[faixa].append('<%s %s/>' % (tag, limpo))

        a = limites[faixa]
        limites[faixa] = cx if a is None else (
            min(a[0], cx[0]), min(a[1], cx[1]), max(a[2], cx[2]), max(a[3], cx[3]))

    for faixa, pedacos in grupos.items():
        if not pedacos:
            print('  %-9s vazia' % faixa)
            continue
        x0, y0, x1, y1 = limites[faixa]
        larg, alt = x1 - x0, y1 - y0
        folga = max(larg, alt) * 0.01
        x0, y0, larg, alt = x0 - folga, y0 - folga, larg + folga * 2, alt + folga * 2

        traco = TRACO_NO_PALCO[faixa] / (QUADRO[faixa] / larg)

        saida = (
            '<?xml version="1.0" encoding="UTF-8"?>\n'
            '<svg xmlns="http://www.w3.org/2000/svg" '
            'width="%.0f" height="%.0f" viewBox="%.2f %.2f %.2f %.2f">\n'
            '  <g fill="none" stroke="%s" stroke-width="%.3f" '
            'stroke-linecap="round" stroke-linejoin="round">\n    %s\n  </g>\n</svg>\n'
        ) % (larg * 4, alt * 4, x0, y0, larg, alt,
             TINTA[faixa], traco, '\n    '.join(pedacos))

        caminho = os.path.join(destino, faixa.replace('elevacao', 'fachada')
                                               .replace('planta', 'sistema') + '.svg')
        io.open(caminho, 'w', encoding='utf-8', newline='').write(saida)
        print('  %-9s %4d elementos, viewBox %.1f %.1f %.1f %.1f (%.2f:1), traco %.2f -> %s'
              % (faixa, len(pedacos), x0, y0, larg, alt, larg / alt, traco,
                 os.path.basename(caminho)))


if __name__ == '__main__':
    main(sys.argv[1], sys.argv[2])
