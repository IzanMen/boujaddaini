/**
 * Alzado de una pared seca menorquina, generado en el build: tres hiladas de
 * piedras irregulares que comparten juntas y una coronación de piedras de
 * canto. El aleatorio lleva semilla fija, así que el dibujo es siempre el mismo
 * y el HTML no cambia entre builds.
 *
 * Cada piedra devuelve su orden de construcción: `s` recorre las hiladas de
 * abajo arriba y de izquierda a derecha en todo el ancho; `m` hace lo mismo
 * dentro de los primeros `anchoMovil` píxeles, que es lo que se ve en un móvil.
 */
export interface Piedra {
  d: string;
  s: number;
  m: number;
}

type Punto = [number, number];

export function paredSeca({ seed = 7, ancho = 1600, alto = 170, hiladas = 3, anchoMovil = 700 } = {}) {
  let estado = seed;
  const rnd = () => ((estado = (estado * 16807) % 2147483647) - 1) / 2147483646;
  const j = (v: number) => (rnd() - 0.5) * v;

  // Junta horizontal: polilínea compartida por la hilada de abajo y la de arriba
  const junta = (y0: number, amp: number): Punto[] => {
    const pts: Punto[] = [];
    for (let x = -80; x <= ancho + 80; x += 18 + rnd() * 22) pts.push([x, y0 + j(amp)]);
    return pts;
  };
  const yEn = (linea: Punto[], x: number) => {
    for (let i = 1; i < linea.length; i++) {
      const [x0, y0] = linea[i - 1]!;
      const [x1, y1] = linea[i]!;
      if (x <= x1) return y0 + ((x - x0) / (x1 - x0)) * (y1 - y0);
    }
    return linea.at(-1)![1];
  };
  const entre = (linea: Punto[], a: number, b: number) =>
    linea.filter(([x]) => x > Math.min(a, b) + 8 && x < Math.max(a, b) - 8);

  // Deja la junta: encoge el polígono hacia el centro de su caja
  const encoger = (pts: Punto[], gx: number, gy: number): Punto[] => {
    const xs = pts.map((p) => p[0]);
    const ys = pts.map((p) => p[1]);
    const cx = (Math.min(...xs) + Math.max(...xs)) / 2;
    const cy = (Math.min(...ys) + Math.max(...ys)) / 2;
    const kx = Math.max(0.4, 1 - gx / ((Math.max(...xs) - Math.min(...xs)) / 2));
    const ky = Math.max(0.4, 1 - gy / ((Math.max(...ys) - Math.min(...ys)) / 2));
    return pts.map(([x, y]) => [cx + (x - cx) * kx, cy + (y - cy) * ky]);
  };

  // Contorno con las esquinas gastadas, en coordenadas relativas enteras
  const contorno = (pts: Punto[], r: number) => {
    const n = pts.length;
    const tramos = pts.map((v, i) => {
      const p = pts[(i - 1 + n) % n]!;
      const q = pts[(i + 1) % n]!;
      const tp = Math.min(r / (Math.hypot(p[0] - v[0], p[1] - v[1]) || 1), 0.48);
      const tq = Math.min(r / (Math.hypot(q[0] - v[0], q[1] - v[1]) || 1), 0.48);
      const a: Punto = [v[0] + (p[0] - v[0]) * tp, v[1] + (p[1] - v[1]) * tp];
      const b: Punto = [v[0] + (q[0] - v[0]) * tq, v[1] + (q[1] - v[1]) * tq];
      return [a, v, b] as const;
    });
    let cx = Math.round(tramos[0]![0][0]);
    let cy = Math.round(tramos[0]![0][1]);
    let d = `M${cx} ${cy}`;
    const nums = (vals: number[]) => vals.map((v, i) => (i && v >= 0 ? ' ' : '') + v).join('');
    const rel = ([x, y]: Punto) => [Math.round(x) - cx, Math.round(y) - cy] as const;
    tramos.forEach(([a, v, b], i) => {
      if (i) {
        const [dx, dy] = rel(a);
        if (dx || dy) d += 'l' + nums([dx, dy]);
        cx += dx;
        cy += dy;
      }
      const [vx, vy] = rel(v);
      const [bx, by] = rel(b);
      d += 'q' + nums([vx, vy, bx, by]);
      cx += bx;
      cy += by;
    });
    return d + 'z';
  };

  const total = hiladas + 1;
  const orden = (fila: number, x: number) => ({
    s: (fila + Math.max(0, x) / ancho) / total,
    m: (fila + Math.min(1, Math.max(0, x) / anchoMovil)) / total,
  });

  const base = alto - 2;
  const arriba = 54; // por encima, la coronación
  const juntas = [junta(base, 1)];
  for (let r = 1; r <= hiladas; r++) {
    juntas.push(junta(base - ((base - arriba) * r) / hiladas + j(3), r === hiladas ? 5 : 13));
  }

  const piedras: Piedra[] = [];
  for (let r = 0; r < hiladas; r++) {
    const abajo = juntas[r]!;
    const encima = juntas[r + 1]!;
    let x = -rnd() * 60;
    let inclinacion = j(16);
    while (x < ancho + 30) {
      const w = rnd() < 0.16 ? 22 + rnd() * 14 : (r === 0 ? 58 : 38) + rnd() * (r === 0 ? 100 : 96);
      const x0b = x;
      const x1b = x + w;
      const siguiente = j(18);
      const x0t = x0b + inclinacion;
      const x1t = x1b + siguiente;
      const yt0 = yEn(encima, x0t);
      const yt1 = yEn(encima, x1t);
      const yb0 = yEn(abajo, x0b);
      const yb1 = yEn(abajo, x1b);
      const poligono: Punto[] = [
        [x0t, yt0],
        ...entre(encima, x0t, x1t).map(([px]): Punto => [px, yEn(encima, px) + j(3)]),
        [x1t, yt1],
        [(x1t + x1b) / 2 + j(6), (yt1 + yb1) / 2 + j(8)],
        [x1b, yb1],
        ...entre(abajo, x0b, x1b).reverse().map(([px]): Punto => [px, yEn(abajo, px) + j(3)]),
        [x0b, yb0],
        [(x0t + x0b) / 2 + j(6), (yt0 + yb0) / 2 + j(8)],
      ];
      const gx = 2 + rnd() * 2.2;
      const gy = 1.8 + rnd() * 2.4;
      piedras.push({ d: contorno(encoger(poligono, gx, gy), 6 + rnd() * 9), ...orden(r, x0b) });
      x += w;
      inclinacion = siguiente;
    }
  }

  // Coronación: piedras de canto, inclinadas como si se apoyaran unas en otras
  const cima = juntas[hiladas]!;
  let cx = -rnd() * 16;
  let inclinacion = j(8);
  while (cx < ancho + 12) {
    const w = 13 + rnd() * 17;
    const h = 28 + rnd() * 22;
    inclinacion = rnd() < 0.12 ? j(14) + (rnd() < 0.5 ? 9 : -9) : inclinacion * 0.6 + j(7);
    const y0 = yEn(cima, cx);
    const y1 = yEn(cima, cx + w);
    const poligono: Punto[] = [
      [cx, y0 - 1],
      [cx + inclinacion + j(3), y0 - h * (0.9 + rnd() * 0.12)],
      [cx + inclinacion + w * (0.55 + rnd() * 0.3), y0 - h + j(5)],
      [cx + w, y1 - 1],
      [cx + w * 0.5 + j(4), (y0 + y1) / 2 + 1],
    ];
    piedras.push({ d: contorno(encoger(poligono, 1.4, 1.2), 4 + rnd() * 6), ...orden(hiladas, cx) });
    cx += w;
  }

  return { viewBox: `0 0 ${ancho} ${alto}`, piedras };
}
