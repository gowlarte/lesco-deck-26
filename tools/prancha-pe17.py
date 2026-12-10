# Recorta a prancha executiva PE17-9 (porta principal da Valeria, Curitiba)
# nos quatro desenhos que viram slide: a elevacao, a planta e os dois
# detalhes em 1:5.
#
#   python -I tools/prancha-pe17.py <entrada.pdf> <pasta de saida>
#
# A diferenca para tools/desenho-valeria.py, que recorta a outra prancha da
# mesma obra: aqui a pagina NAO esta girada (1685 x 1474, rotation 0) e o
# corte e por retangulo, nao por faixa. A prancha poe quatro desenhos em
# quadrantes, entao uma faixa horizontal pegaria dois de uma vez.
#
# O que fica de fora, de proposito:
#   - o carimbo, com o nome dos proprietarios da casa, o endereco do lote e
#     os numeros de CAU e CREA dos profissionais. Nada disso vai para uma
#     live;
#   - as chamadas de texto do CAD (ROSETA, PUXADOR LINEAR...), que em 6 pt
#     reduzidas ao quadro do slide ficariam ilegiveis. O que elas dizem
#     esta no texto do slide, em corpo de leitura;
#   - a alca Zen Minimalist, que e produto de terceiro.
#
# A geometria nao e tocada. Muda a tinta e o enquadramento.

import re
import sys
import os

import pymupdf

# As tres faixas do papel, em x da pagina NAO girada (ver page.mediabox).
# Medidas das lacunas de conteudo: carimbo ate 101.7, planta 127.4 a 191.3,
# elevacao 214.4 a 564.0.

# Espessura final do traco, em pixels do palco de 1920. O CAD entrega 2 e
# o quadro reduz o desenho: sem reescalar o traco junto, a planta chega
# em meio pixel e some na projecao. O divisor e a reducao de cada quadro
# (largura do quadro / largura do viewBox), medida no slide.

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




# Os quatro recortes, em pontos da pagina: (x0, y0, x1, y1). Um elemento
# entra se a caixa dele couber INTEIRA no retangulo -- um traco que cruza a
# borda pertence a outro desenho, ou e uma linha de carimbo atravessando.
REGIOES = {
    'elevacao':  (195.0,    6.0, 1000.0,  530.0),
    'planta':    (230.0,  770.0, 1000.0,  900.0),
    # y0 em 905 e nao em 870: entre 847 e 890 passa o bloco de texto
    # "PLANTA P01 / ESCALA 1:20 / PORTA EM MUXARABI", que cai dentro de x
    # 230..520 e entrava por cima do detalhe como se fosse legenda dele.
    # y0 em 930: entre 905 e 930 passam os glifos de "PORTA EM MUXARABI",
    # a terceira linha do titulo da planta. A conta de caixa deste script
    # nao enxerga transform de <g> pai, entao esses glifos foram medidos
    # dentro da regiao e entravam por cima do detalhe como se fossem
    # legenda dele. O <clipPath> nao os pegava justamente porque, pela
    # conta, estavam dentro. O desenho em si so comeca em 996,9.
    'trama':     ( 55.0,  930.0,  390.0, 1310.0),
    'batente':   (480.0,  980.0,  980.0, 1310.0),
}

# Espessura final do traco, em pixels do palco de 1920, e a largura do
# quadro onde cada desenho cai. O CAD entrega 2; sem reescalar junto com a
# reducao do quadro o traco some na projecao. Ver a conta em
# tools/desenho-valeria.py.
QUADRO = {'elevacao': 800.0, 'planta': 800.0, 'trama': 390.0, 'batente': 390.0}
TRACO_NO_PALCO = {'elevacao': 2.1, 'planta': 2.1, 'trama': 2.1, 'batente': 2.1}

# A prancha chega do CAD com seis cores: preto de contorno, vermelho de
# cota, dois beges de madeira e dois cinzas de hachura. Tres viram uma.
#
#   - tudo o que e DESENHO -- contorno, hachura escura, os cinzas medios --
#     vira a tinta da ficha;
#   - a MADEIRA, que no original e bege, vira um cinza-verde claro: a massa
#     continua lendo como massa, sem trazer uma cor que nao e da marca;
#   - a COTA, que no original e vermelha, vira a terracota da identidade.
#     Essa e a unica cor do desenho, e ela existe porque a camada de cota
#     precisa se separar da camada de desenho -- e o mesmo papel que o
#     filete terracota faz na ficha. Em cinza, cota e contorno viram um
#     emaranhado so.
TINTA = '#4b534b'            # --ficha-tinta: o desenho
MADEIRA = '#d7dbd4'          # a massa das pecas, sem cor
COTA = '#ba7154'             # --terra: a camada de cota e os numeros

CORES = {
    '#952500': COTA,
    '#000000': TINTA,
    '#545454': TINTA,
    '#767676': TINTA,
    '#d8c4b0': MADEIRA,
    '#eee8e2': MADEIRA,
}

ROTULO = {
    'elevacao': 'Elevacao externa da porta principal: dois paineis fixos de '
                'muxarabi ladeando duas folhas de giro, 480 x 315 cm',
    'planta':   'Planta da porta principal: a espessura dos paineis e o arco '
                'das duas folhas de giro, vistos de cima',
    'trama':    'Detalhe 1:5 da trama do muxarabi: 3,5 mm de peca, 3 mm de '
                'vao, 3,5 mm de peca',
    'batente':  'Detalhe 1:5 do encontro entre o muxarabi vazado, o painel '
                'de ACM e o vidro',
}


def main(entrada, pasta):
    doc = pymupdf.open(entrada)
    pag = doc[0]

    bruto = pag.get_svg_image(text_as_path=True)
    defs = bruto.split('<defs>')[1].split('</defs>')[0] if '<defs>' in bruto else ''
    corpo = bruto.split('</defs>')[1] if '</defs>' in bruto else bruto
    corpo = corpo.rsplit('</svg>', 1)[0]

    elementos = [m.group(0) for m in CAMPO.finditer(corpo)]
    print('%d elementos na prancha inteira' % len(elementos))

    for nome, (rx0, ry0, rx1, ry1) in REGIOES.items():
        guardados, cx0, cy0, cx1, cy1 = [], None, None, None, None
        for el in elementos:
            cx = caixa(el)
            if not cx:
                continue
            if cx[0] < rx0 or cx[1] < ry0 or cx[2] > rx1 or cx[3] > ry1:
                continue
            guardados.append(el)
            cx0 = cx[0] if cx0 is None else min(cx0, cx[0])
            cy0 = cx[1] if cy0 is None else min(cy0, cx[1])
            cx1 = cx[2] if cx1 is None else max(cx1, cx[2])
            cy1 = cx[3] if cy1 is None else max(cy1, cx[3])

        if not guardados:
            print('%-9s  VAZIO -- a regiao nao pegou nada' % nome)
            continue

        vx = cx0 - MARGEM
        vy = cy0 - MARGEM
        vw = (cx1 - cx0) + MARGEM * 2
        vh = (cy1 - cy0) + MARGEM * 2

        # O viewBox nao passa da regiao: um elemento cuja caixa calculada
        # caiu dentro mas cujo desenho esta fora -- acontece com glifo
        # dentro de <g transform>, que esta conta nao enxerga -- seria
        # mostrado assim mesmo. O <clipPath> abaixo corta esses.
        vx = max(vx, rx0)
        vy = max(vy, ry0)
        vw = min(vx + vw, rx1) - vx
        vh = min(vy + vh, ry1) - vy

        traco = TRACO_NO_PALCO[nome] / (QUADRO[nome] / vw)
        escrever(os.path.join(pasta, nome + '.svg'), nome,
                 defs, '\n'.join(guardados), vx, vy, vw, vh, traco)
        print('%-9s  %4d elementos  viewBox %.1f %.1f %.1f %.1f  (%.2f:1)  traco %.2f'
              % (nome, len(guardados), vx, vy, vw, vh, vw / vh, traco))


def escrever(caminho, nome, defs, corpo, vx, vy, vw, vh, traco):
    corpo = re.sub(
        r'(stroke|fill)="(#[0-9a-fA-F]{6})"',
        lambda m: m.group(1) + '="' + CORES.get(m.group(2).lower(), m.group(2)) + '"',
        corpo)
    corpo = corpo.replace('stroke-width="2"', 'stroke-width="%s"' % n(traco))
    corpo = re.sub(r'\s*inkscape:[a-zA-Z-]+="[^"]*"', '', corpo)
    corpo = agrupar(corpo)

    svg = (
        '<?xml version="1.0" encoding="UTF-8"?>\n'
        '<!--\n'
        '  Gerado por tools/prancha-pe17.py a partir de\n'
        '  "VALERIA_ARQ_PE17-9_P01-R17.pdf" (novembro de 2024, Arquitetare).\n'
        '  Geometria intacta; so a tinta e o enquadramento mudaram.\n'
        '-->\n'
        '<svg xmlns="http://www.w3.org/2000/svg" '
        'xmlns:xlink="http://www.w3.org/1999/xlink" '
        'width="%s" height="%s" viewBox="%s %s %s %s" '
        'role="img" aria-label="%s">\n'
        '<defs>%s<clipPath id="corte">'
        '<rect x="%s" y="%s" width="%s" height="%s"/></clipPath></defs>\n'
        '<g clip-path="url(#corte)">%s</g>\n</svg>\n'
    ) % (n(vw * ESCALA_PNG), n(vh * ESCALA_PNG), n(vx), n(vy), n(vw), n(vh),
         ROTULO[nome], defs, n(vx), n(vy), n(vw), n(vh), corpo)

    with open(caminho, 'w', encoding='utf-8') as f:
        f.write(svg)


# Atributos de pintura que se repetem elemento a elemento. A trama do
# muxarabi tem 21 mil pecas e cada uma carregava os seis: dois tercos do
# arquivo eram essa repeticao.
PINTURA = ('stroke', 'fill', 'stroke-width', 'stroke-linecap',
           'stroke-linejoin', 'stroke-miterlimit', 'fill-rule')

ATRIBUTO = re.compile(r'\s(' + '|'.join(PINTURA) + r')="([^"]*)"')


def agrupar(corpo):
    """Junta elementos VIZINHOS de mesma pintura sob um <g>.

    Vizinhos, e nao todos os de mesma pintura: num desenho com
    preenchimento a ordem de pintura importa -- o fundo do painel vem
    antes da trama. Reordenar encheria a trama de massa. O CAD ja entrega
    em ordem de camada, entao as corridas sao longas e o ganho e o mesmo."""
    linhas = corpo.split('\n')
    saida = []
    corrida = []           # pares (linha original, linha sem a pintura)
    assinatura = None

    def fechar():
        if not corrida:
            return
        # Corrida curta demais não paga o <g>, e aí vale a linha ORIGINAL,
        # com a pintura onde estava. Mandar a versão sem pintura para fora
        # de um <g> deixa o elemento no padrão do SVG, que é preenchimento
        # preto: foi assim que a primeira versão pintou os dois slides de
        # preto inteiro.
        if assinatura and len(corrida) > 3:
            attrs = ' '.join('%s="%s"' % (k, v) for k, v in assinatura)
            saida.append('<g ' + attrs + '>')
            saida.extend(limpa for _, limpa in corrida)
            saida.append('</g>')
        else:
            saida.extend(bruta for bruta, _ in corrida)
        del corrida[:]

    for linha in linhas:
        achados = tuple(sorted(ATRIBUTO.findall(linha)))
        if achados != assinatura:
            fechar()
            assinatura = achados
        corrida.append((linha, ATRIBUTO.sub('', linha) if achados else linha))
    fechar()
    return '\n'.join(saida)


def n(v):
    return ('%.3f' % v).rstrip('0').rstrip('.')


if __name__ == '__main__':
    main(sys.argv[1], sys.argv[2])
