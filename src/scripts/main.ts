/**
 * Único punto de entrada del JavaScript de la web: un solo archivo externo,
 * cacheable y compatible con la política CSP estricta (sin scripts en línea).
 * Cada comportamiento se activa solo si su elemento está en la página; el
 * formulario y el aviso de cookies se descargan aparte y solo si existen.
 */
import './analitica';
import { init as cabecera } from './modulos/cabecera';
import { init as menu } from './modulos/menu';
import { init as barra } from './modulos/barra';
import { init as horario } from './modulos/horario';
import { init as antesDespues } from './modulos/antes-despues';
import { init as cobertura } from './modulos/cobertura';
import { init as pausa } from './modulos/pausa';
import { init as scrollbar } from './modulos/scrollbar';

const run = (name: string, fn: () => void) => {
  try { fn(); } catch (e) { console.error(`[web] ${name}`, e); }
};

run('cabecera', cabecera);
run('menu', menu);
run('barra', barra);
run('horario', horario);
run('pausa', pausa);
run('scrollbar', scrollbar);
if (document.querySelector('[data-ba]')) run('antes-despues', antesDespues);
if (document.querySelector('[data-coverage]')) run('cobertura', cobertura);
if (document.querySelector('form[data-form]')) import('./modulos/formulario').then((m) => run('formulario', m.init));
if (document.querySelector('[data-consent]')) import('./modulos/consentimiento').then((m) => run('consentimiento', m.init));
