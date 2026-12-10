# Recorta o executivo da porta frontal da Valeria (Curitiba) em dois desenhos
# da ficha: a elevacao, que vai na banda verde, e a planta, que vai no quadro
# do sistema.
#
#   python -I tools/desenho-valeria.py <entrada.pdf> <pasta de saida>
#
# O PDF vem do AutoCAD com a pagina girada 270 graus e tudo numa camada so:
# elevacao, planta e carimbo dividem o mesmo fluxo. Separar por faixa e o
# unico corte que o arquivo permite, e as faixas sao folgadas porque entre
# elas ha mais de 20 pt de papel vazio.
#
# A geometria nao e tocada. Muda a tinta (o vermelho do hachurado e o preto
# do contorno viram uma cor so, a da ficha) e o enquadramento.

import re
import sys
import os

import pymupdf

# As tres faixas do papel, em x da pagina NAO girada (ver page.mediabox).
# Medidas das lacunas de conteudo: carimbo ate 101.7, planta 127.4 a 191.3,
# elevacao 214.4 a 564.0.
FAIXAS = {
    'elevacao': (214.4, 564.0),
    # O piso da planta e 132, e nao os 127.4 da lacuna: em 127.4 passa o
    # primeiro filete do carimbo, que atravessaria o desenho de ponta a
    # ponta como se fosse cota.
    'planta':   (132.0, 191.3),
}

# Espessura final do traco, em pixels do palco de 1920. O CAD entrega 2 e
# o quadro reduz o desenho: sem reescalar o traco junto, a planta chega
# em meio pixel e some na projecao. O divisor e a reducao de cada quadro
# (largura do quadro / largura do viewBox), medida no slide.
TRACO = {
    'elevacao': 1.0 / 0.53,   # 293 px de quadro para 554,5 de desenho
    'planta':   2.248,        # 1,7 px no palco: 420 px de quadro para 553,8
}

MARGEM = 8        # folga em volta do conteudo, em pontos
ESCALA_PNG = 4    # width/height do <svg> = viewBox x isto

CAMPO = re.compile(r'<(path|use)\b[^>]*/?>')
NUM = re.compile(r'-?\d*\.?\d+(?:[eE][-+]?\d+)?')


def matriz(txt):
    m = re.search(r'matrix\(([^)]*)\)', txt or '')
    if not m:
        return (1, 0, 0, 1, 0, 0)
    v = [float(x) for x in NUM.findall(m.group(1))]
    return tuple(v[:6]) if len(v) >= 6 else (1, 0, 0, 1, 0, 0)


# Quantos numeros cada comando de path consome por repeticao.
ARGS = {'m': 2, 'l': 2, 'h': 1, 'v': 1, 'c': 6, 's': 4, 'q': 4, 't': 2,
        'a': 7, 'z': 0}

COMANDO = re.compile(r'([MmLlHhVvCcSsQqTtAaZz])|(-?\d*\.?\d+(?:[eE][-+]?\d+)?)')


def pontos_do_d(d):
    """Pontos de um atributo d, percorrido comando a comando.

    Parear os numeros dois a dois nao serve: `H` e `V` levam UM numero, e
    o pareamento cego inventa pontos fora do desenho. Foi assim que a
    primeira versao perdeu metade do hachurado de um dos paineis -- as
    caixas falsas caiam fora da faixa e o filtro jogava o traco fora."""
    fichas = [(m.group(1), m.group(2)) for m in COMANDO.finditer(d)]
    pts = []
    x = y = 0.0
    ix = iy = 0.0           # inicio do subcaminho, para o Z
    cmd = None
    i = 0
    while i < len(fichas):
        letra, num = fichas[i]
        if letra:
            cmd = letra
            i += 1
            if cmd.lower() == 'z':
                x, y = ix, iy
                pts.append((x, y))
            continue
        if cmd is None:
            i += 1
            continue
        n_args = ARGS[cmd.lower()]
        vals = []
        while len(vals) < n_args and i < len(fichas) and fichas[i][1] is not None:
            vals.append(float(fichas[i][1]))
            i += 1
        if len(vals) < n_args:
            break
        rel = cmd.islower()
        c = cmd.lower()
        if c == 'h':
            x = x + vals[0] if rel else vals[0]
        elif c == 'v':
            y = y + vals[0] if rel else vals[0]
        elif c == 'a':
            x = x + vals[5] if rel else vals[5]
            y = y + vals[6] if rel else vals[6]
        else:
            # Os pares intermediarios sao pontos de controle: entram na
            # caixa tambem, que e o que uma caixa de path costuma fazer.
            for k in range(0, n_args, 2):
                px = (x if rel else 0) + vals[k]
                py = (y if rel else 0) + vals[k + 1]
                if k + 2 < n_args:
                    pts.append((px, py))
            x = (x + vals[n_args - 2]) if rel else vals[n_args - 2]
            y = (y + vals[n_args - 1]) if rel else vals[n_args - 1]
        pts.append((x, y))
        if c == 'm':
            ix, iy = x, y
        # Numeros repetidos depois de um M viram L (regra do SVG).
        if c == 'm':
            cmd = 'l' if rel else 'L'
    return pts


def caixa(el):
    """Caixa do elemento ja no sistema do <svg> (pagina girada)."""
    a, b, c, d, e, f = matriz(re.search(r'transform="([^"]*)"', el).group(1)
                              if 'transform="' in el else '')
    md = re.search(r'\sd="([^"]*)"', el)
    if md:
        pts = pontos_do_d(md.group(1))
    else:
        # Um <use> e um numero de cota: o glifo vem posicionado pela
        # translacao da matriz, sem x/y proprios. A origem transformada
        # ja diz em que faixa ele cai, que e tudo o que a caixa decide.
        mx = re.search(r'\sx="([-\d.]+)"', el)
        my = re.search(r'\sy="([-\d.]+)"', el)
        pts = [(float(mx.group(1)), float(my.group(1)))] if (mx and my) else [(0.0, 0.0)]
    if not pts:
        return None
    xs = [a * x + c * y + e for x, y in pts]
    ys = [b * x + d * y + f for x, y in pts]
    return min(xs), min(ys), max(xs), max(ys)


def main(entrada, pasta):
    doc = pymupdf.open(entrada)
    pag = doc[0]
    alt_pag = pag.mediabox.y1          # 842 aqui; o giro usa a largura

    # x da pagina nao girada vira y da pagina girada: y = larg - x.
    larg_nao_girada = pag.mediabox.x1  # 595

    bruto = pag.get_svg_image(text_as_path=True)
    defs = bruto.split('<defs>')[1].split('</defs>')[0] if '<defs>' in bruto else ''
    corpo = bruto.split('</defs>')[1] if '</defs>' in bruto else bruto
    corpo = corpo.rsplit('</svg>', 1)[0]

    elementos = [m.group(0) for m in CAMPO.finditer(corpo)]
    print('%d elementos no PDF inteiro' % len(elementos))

    for nome, (x0, x1) in FAIXAS.items():
        y_min = larg_nao_girada - x1
        y_max = larg_nao_girada - x0

        guardados, cx0, cy0, cx1, cy1 = [], None, None, None, None
        for el in elementos:
            cx = caixa(el)
            if not cx:
                continue
            if cx[1] < y_min - 0.5 or cx[3] > y_max + 0.5:
                continue
            guardados.append(el)
            cx0 = cx[0] if cx0 is None else min(cx0, cx[0])
            cy0 = cx[1] if cy0 is None else min(cy0, cx[1])
            cx1 = cx[2] if cx1 is None else max(cx1, cx[2])
            cy1 = cx[3] if cy1 is None else max(cy1, cx[3])

        vx = cx0 - MARGEM
        vy = cy0 - MARGEM
        vw = (cx1 - cx0) + MARGEM * 2
        vh = (cy1 - cy0) + MARGEM * 2

        corpo_n = '\n'.join(guardados)
        yield_svg(os.path.join(pasta, nome + '.svg'), nome, defs, corpo_n, vx, vy, vw, vh)
        print('%-9s  %4d elementos  viewBox %.1f %.1f %.1f %.1f  (%.2f:1)'
              % (nome, len(guardados), vx, vy, vw, vh, vw / vh))


ROTULO = {
    'elevacao': 'Elevacao da porta frontal: dois paineis de muxarabi 30 x 60 '
                'ladeando duas folhas de vidro, 4790 x 3116 mm',
    'planta':   'Planta da porta frontal: a profundidade dos paineis de '
                'muxarabi e o angulo das folhas, vistos de cima',
}

# A tinta vai assada no arquivo, e nao em currentColor: estes dois SVG
# entram por <img>, e um <img> e um documento a parte -- currentColor ali
# nao enxerga a cor da ficha, resolve em preto. Os desenhos da Decathlon,
# nos mesmos dois lugares, fazem igual.
TINTA = {
    'elevacao': '#edf2ed',   # --ficha-claro, sobre a banda verde
    'planta':   '#4b534b',   # --ficha-tinta, sobre o papel
}


def yield_svg(caminho, nome, defs, corpo, vx, vy, vw, vh):
    # Uma tinta so. O executivo chega com o hachurado em vermelho e o
    # contorno em preto; na ficha isso vira uma cor, que o CSS escolhe.
    corpo = re.sub(r'(stroke|fill)="#(?:ff0000|000000|00ffff)"',
                   lambda m: m.group(1) + '="' + TINTA[nome] + '"', corpo)
    # O traco de 2 do CAD, na escala do quadro, fecha o hachurado num borrao.
    corpo = corpo.replace('stroke-width="2"', 'stroke-width="%s"' % n(TRACO[nome]))
    corpo = re.sub(r'\s*inkscape:[a-zA-Z-]+="[^"]*"', '', corpo)

    svg = (
        '<?xml version="1.0" encoding="UTF-8"?>\n'
        '<!--\n'
        '  Gerado por tools/desenho-valeria.py a partir do executivo\n'
        '  "VALERIA - ALPHAVILLE - PORTA FRENTE (1).pdf" (10/10/2025).\n'
        '  Geometria intacta; so a tinta e o enquadramento mudaram.\n'
        '-->\n'
        '<svg xmlns="http://www.w3.org/2000/svg" '
        'xmlns:xlink="http://www.w3.org/1999/xlink" '
        'width="%s" height="%s" viewBox="%s %s %s %s" '
        'role="img" aria-label="%s">\n'
        '<defs>%s</defs>\n%s\n</svg>\n'
    ) % (n(vw * ESCALA_PNG), n(vh * ESCALA_PNG), n(vx), n(vy), n(vw), n(vh),
         ROTULO[nome], defs, corpo)

    with open(caminho, 'w', encoding='utf-8') as f:
        f.write(svg)


def n(v):
    return ('%.3f' % v).rstrip('0').rstrip('.')


if __name__ == '__main__':
    main(sys.argv[1], sys.argv[2])
