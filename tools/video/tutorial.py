# -*- coding: utf-8 -*-
"""
Arma la línea de tiempo y el audio de los tutoriales.
Uso:  KOKORO_DIR=... BUILD=... CAPTURAS=<carpeta de tutorial-capturas.js> python3 tools/video/tutorial.py familias|organizador
Genera BUILD/tutorial-<nombre>.json (para tutorial.html) y BUILD/tutorial-<nombre>-audio.wav
"""
import json, os, sys
import numpy as np
import soundfile as sf

sys.path.insert(0, os.path.dirname(__file__))
from tutorial_guion import FAMILIAS, ORGANIZADOR
import voces
import mezcla as M

BUILD = os.environ.get('BUILD', 'build')
CAPTURAS = os.path.abspath(os.environ.get('CAPTURAS', 'capturas'))
GAP = 0.45


def linea(nombre, escenas):
    carpeta = os.path.join(BUILD, 'tut-' + nombre)
    os.makedirs(carpeta, exist_ok=True)
    t = 0.0
    out = {'escenas': [], 'frases': [], 'capturas': json.load(open(os.path.join(CAPTURAS, 'capturas.json'))), 'dir': CAPTURAS}
    n = 0
    for esc in escenas:
        inicio = t
        t += 0.9 if esc.get('tipo') == 'portada' else 0.6
        locales = []
        for i, f in enumerate(esc['frases']):
            archivo = os.path.join(carpeta, f"{n:02d}-{esc['id']}-{f['voz']}.wav")
            if not os.path.exists(archivo) or os.environ.get('REHACER'):
                dur = voces.sintetiza(f['voz'], f['texto'], archivo)
            else:
                dur = sf.info(archivo).duration
            d = dict(f, escena=esc['id'], inicio=round(t, 3), fin=round(t + dur, 3), archivo=archivo)
            out['frases'].append(d)
            locales.append(round(t - inicio, 3))
            print(f"  {esc['id']:<11} {f['voz']} {dur:5.2f}s  {f['texto'][:60]}")
            t += dur + GAP
            n += 1
        t += 1.2 if esc.get('tipo') == 'portada' else 0.7
        e = {k: v for k, v in esc.items() if k != 'frases'}
        e.update(inicio=round(inicio, 3), fin=round(t, 3), frases=locales)
        out['escenas'].append(e)
    t += 1.5
    out['escenas'][-1]['fin'] = round(t, 3)
    out['duracion'] = round(t, 3)
    with open(os.path.join(BUILD, f'tutorial-{nombre}.json'), 'w', encoding='utf-8') as fh:
        json.dump(out, fh, ensure_ascii=False, indent=1)
    print(f'{nombre}: {t:.1f} s')
    return out


def audio(nombre, tl):
    SR = M.SR
    total = tl['duracion']
    N = int((total + .5) * SR)
    voz = np.zeros(N); fx = np.zeros(N)
    for fr in tl['frases']:
        x, sr = sf.read(fr['archivo'])
        M.pon(voz, fr['inicio'], M.remuestrea(x, sr))
        if fr.get('tap'):
            M.pon(fx, fr['inicio'] + .35, M.clic(.5))
        if fr['cap'] in ('pista-encontrada', 'reto-bien', 'digito', 'codigo-completo'):
            M.pon(fx, fr['inicio'] + .1, M.destello(.35))
    for e in tl['escenas']:
        if e.get('tipo') == 'portada':
            for i, n in enumerate(['C6', 'E6', 'G6']):
                M.pon(fx, e['inicio'] + .2 + i * .12, M.campana(M.hz(n), 1.5, .35))
        else:
            M.pon(fx, e['inicio'] + .1, M.pop(.35))
    mus = M.alegre(total + 1)[:N]
    mus = np.pad(mus, (0, N - len(mus)))
    env = np.zeros(N)
    for fr in tl['frases']:
        a = int((fr['inicio'] - .25) * SR); b = int((fr['fin'] + .3) * SR)
        env[max(0, a):b] = 1
    k = int(.25 * SR)
    env = np.convolve(env, np.ones(k) / k, mode='same')
    mus = mus / (np.abs(mus).max() + 1e-9)
    mezcla = voz * .95 + mus * (0.22 - 0.15 * env) + fx * .5
    f = int(2.0 * SR)
    mezcla[-f:] *= np.linspace(1, 0, f)
    rms = np.sqrt(np.mean(mezcla ** 2)) + 1e-9
    mezcla = mezcla * (10 ** (-18 / 20) / rms)
    mezcla = .93 * np.tanh(mezcla / .93)
    sal = os.path.join(BUILD, f'tutorial-{nombre}-audio.wav')
    sf.write(sal, np.stack([mezcla, mezcla], axis=1).astype(np.float32), SR, subtype='PCM_16')
    print('audio', sal)


if __name__ == '__main__':
    nombre = sys.argv[1]
    escenas = {'familias': FAMILIAS, 'organizador': ORGANIZADOR}[nombre]
    tl = linea(nombre, escenas)
    audio(nombre, tl)
