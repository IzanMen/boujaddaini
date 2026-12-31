"""Convierte la hoja maestra de arquitectura (entregables/arquitectura_web_obras_el_boujaddaini.xlsx)
en src/data/arquitectura.json, la fuente única de URLs, títulos, metas, H1, keywords y fases de la web.

Uso: python3 scripts/arquitectura-a-json.py   (requiere openpyxl)
"""
import json, pathlib
from openpyxl import load_workbook

ROOT = pathlib.Path(__file__).resolve().parent.parent
wb = load_workbook(ROOT / 'entregables' / 'arquitectura_web_obras_el_boujaddaini.xlsx', read_only=True)

def rows(name):
    it = wb[name].iter_rows(values_only=True)
    head = next(it)
    return [dict(zip(head, r)) for r in it if any(v is not None for v in r)]

LANG = {'Español': 'es', 'Inglés': 'en', 'Francés': 'fr'}
def clean(v):
    return None if v in (None, '—', '— (sin keyword propia)', '— (noindex)') else v

pages = []
for r in rows('Páginas'):
    url = r['URL']
    if url.startswith('404'):
        url = None
    pages.append({
        'id': r['ID'], 'lang': LANG[r['Idioma']], 'group': r['Grupo del menú'], 'type': r['Tipo de página'],
        'h1': r['Página (H1)'], 'path': url, 'breadcrumb': clean(r['Migas de pan']), 'phase': r['Fase'],
        'publication': r['Publicación'], 'indexable': r['Indexación'] == 'index',
        'keyword': clean(r['Keyword principal']), 'title': r['Title'], 'description': clean(r['Meta description']),
        'intent': clean(r['Intención de búsqueda']), 'schema': clean(r['Datos estructurados']),
        'alternates': {k: (None if (v in (None, '—') or str(v).startswith('404')) else v) for k, v in
                       (('es', r['Versión en español (hreflang es)']), ('en', r['Versión en inglés (hreflang en)']),
                        ('fr', r['Versión en francés (hreflang fr)']))},
        'notes': clean(r['Notas y condiciones']),
    })

by_id = {p['id']: p for p in pages}
for s in rows('Secciones'):
    p = by_id[s['ID página']]
    p.setdefault('sections', []).append({
        'n': s['Nº'], 'title': s['Sección (H2)'], 'kind': s['Tipo de sección'], 'stage': s['Etapa de decisión'],
        'keywords': clean(s['Keywords de la sección (búsquedas/mes)']), 'format': s['Formato'],
        'guidance': clean(s['Indicaciones']), 'ownerData': clean(s['Lo que tiene que aportar la empresa']),
        'v1': s['En la versión 1'],
    })

keywords = [{
    'keyword': k['Keyword'], 'lang': LANG[k['Idioma']], 'volume': k['Búsquedas/mes'], 'use': k['Uso'],
    'path': k['URL'], 'section': k['Nº sección'], 'placement': k['Dónde colocarla'],
} for k in rows('Keywords')]

out = {'source': 'entregables/arquitectura_web_obras_el_boujaddaini.xlsx', 'pages': pages, 'keywords': keywords}
(ROOT / 'src' / 'data' / 'arquitectura.json').write_text(json.dumps(out, ensure_ascii=False, indent=1), encoding='utf-8')
print(len(pages), 'páginas ·', sum(len(p.get('sections', [])) for p in pages), 'secciones ·', len(keywords), 'keywords')
