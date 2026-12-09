const NS = 'http://www.w3.org/2000/svg';
const $ = (id) => document.getElementById(id);
function el(parent, tag, attrs, text) {
  const e = document.createElementNS(NS, tag);
  for (const k in attrs) e.setAttribute(k, attrs[k]);
  if (text !== undefined) e.textContent = text;
  parent.appendChild(e);
  return e;
}
const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;

// PRNG com semente fixa (layout determinístico)
let semente = 7;
const rnd = () => (semente = (semente * 9301 + 49297) % 233280) / 233280;

/* ---------- base ---------- */
function base(x0, x1, y) {
  const g = el($('bases'), 'g', { filter: 'url(#sombra)' });
  el(g, 'polygon', { points: `${x0 + 55},${y} ${x1 - 55},${y} ${x1},${y + 70} ${x0},${y + 70}`, fill: 'url(#grama)' });
  el(g, 'rect', { x: x0, y: y + 70, width: x1 - x0, height: 64, fill: 'url(#isopor)' });
  const gr = el($('bases'), 'g', {});
  const n = Math.round((x1 - x0) * 1.8);
  for (let i = 0; i < n; i++) {
    const t = rnd(), yy = y + 4 + t * 64;
    const xx = x0 + 55 * (1 - t) + 4 + rnd() * (x1 - x0 - 110 * (1 - t) - 8);
    const h = 3 + rnd() * 4;
    el(gr, 'line', { x1: xx, y1: yy, x2: xx + (rnd() - 0.5) * 3, y2: yy - h, stroke: rnd() > 0.5 ? '#9cc85a' : '#3f7a22', 'stroke-width': 1.2 });
  }
}
base(4, 1496, 430);     // base única

/* ---------- torres ---------- */
function torre(g, cx, yBase, yTopo, largBase, largTopo, cor, esp) {
  const n = 8;
  const L = (y) => largTopo + (largBase - largTopo) * (y - yTopo) / (yBase - yTopo);
  el(g, 'line', { x1: cx - largBase / 2, y1: yBase, x2: cx - largTopo / 2, y2: yTopo, stroke: cor, 'stroke-width': esp + 1 });
  el(g, 'line', { x1: cx + largBase / 2, y1: yBase, x2: cx + largTopo / 2, y2: yTopo, stroke: cor, 'stroke-width': esp + 1 });
  for (let i = 0; i < n; i++) {
    const y1 = yTopo + (yBase - yTopo) * i / n, y2 = yTopo + (yBase - yTopo) * (i + 1) / n;
    const w1 = L(y1) / 2, w2 = L(y2) / 2;
    el(g, 'line', { x1: cx - w1, y1, x2: cx + w2, y2, stroke: cor, 'stroke-width': esp });
    el(g, 'line', { x1: cx + w1, y1, x2: cx - w2, y2, stroke: cor, 'stroke-width': esp });
    el(g, 'line', { x1: cx - w2, y1: y2, x2: cx + w2, y2, stroke: cor, 'stroke-width': esp });
  }
}
const obj = $('objetos');
const desenho = () => el(obj, 'g', {});

function arbusto(x, y, r) {
  el(obj, 'circle', { cx: x, cy: y, r, fill: '#3e7d2b' });
  el(obj, 'circle', { cx: x - r * 0.5, cy: y - r * 0.4, r: r * 0.7, fill: '#5c9b37' });
}
function pedra(x, y) { el(obj, 'ellipse', { cx: x, cy: y, rx: 6, ry: 4, fill: '#b9a68a', stroke: '#8f7d63' }); }

// decoração
arbusto(90, 462, 22); arbusto(118, 474, 15);
pedra(130, 480); pedra(146, 484); pedra(282, 486); pedra(296, 489);

// mini gerador: motor DC + hélice na torre
const TURB = { cx: 375, hubX: 357, hubY: 236, pa: 64 };
const gTurb = desenho();
el(gTurb, 'rect', { x: 340, y: 458, width: 70, height: 10, fill: '#f1f1ee', stroke: '#d4d4cc' });
torre(gTurb, TURB.cx, 460, 250, 54, 14, '#e2b64c', 3);
// motor DC (corpo prateado, eixo para a frente)
el(gTurb, 'rect', { x: 352, y: 222, width: 44, height: 28, rx: 9, fill: '#c9ced6', stroke: '#8d949c' });
el(gTurb, 'rect', { x: 352, y: 222, width: 44, height: 8, rx: 4, fill: '#e6e9ee' });
el(gTurb, 'rect', { x: 392, y: 226, width: 9, height: 20, rx: 3, fill: '#b8bec6', stroke: '#8d949c' });
el(gTurb, 'path', { d: 'M398 248 C 404 262, 396 280, 384 300', fill: 'none', stroke: '#c0392b', 'stroke-width': 2 });
el(gTurb, 'path', { d: 'M394 248 C 398 264, 390 282, 378 302', fill: 'none', stroke: '#1c1c1c', 'stroke-width': 2 });
const rotor = el(obj, 'g', {});
for (let i = 0; i < 3; i++) {
  const k = TURB.pa / 80;
  el(rotor, 'path', { d: `M${TURB.hubX - 7 * k} ${TURB.hubY - 6 * k} L${TURB.hubX - 12 * k} ${TURB.hubY - 80 * k} Q${TURB.hubX} ${TURB.hubY - 92 * k} ${TURB.hubX + 12 * k} ${TURB.hubY - 80 * k} L${TURB.hubX + 7 * k} ${TURB.hubY - 6 * k} Z`,
    fill: '#f4c20d', stroke: '#c99a00', 'stroke-width': 1.2, transform: `rotate(${i * 120} ${TURB.hubX} ${TURB.hubY})` });
}
el(obj, 'circle', { cx: TURB.hubX, cy: TURB.hubY, r: 8, fill: '#f4c20d', stroke: '#c99a00' });
el(obj, 'circle', { cx: TURB.hubX, cy: TURB.hubY, r: 3, fill: '#c99a00' });
// posição final do gerador
const DX_TURB = -145;
const gGerador = el(obj, 'g', { transform: `translate(${DX_TURB} 0)` });
[...obj.children].filter(n => n !== gGerador && (n === gTurb || n === rotor || n.tagName === 'circle' && n.getAttribute('cx') == TURB.hubX)).forEach(n => gGerador.appendChild(n));

/* ---------- controle ---------- */
// protoboard: LEDs de estado (verde, amarelo, vermelho)
const gProto = desenho();
el(gProto, 'polygon', { points: '655,440 795,440 805,457 645,457', fill: '#f7f7f5', stroke: '#d6d6d0' });
el(gProto, 'rect', { x: 645, y: 457, width: 160, height: 7, fill: '#e6e6e0' });
el(gProto, 'rect', { x: 665, y: 446, width: 120, height: 2, fill: '#cfcfc8' });
const CORES_LED = [['#2ecc71', '#14532d'], ['#f1c40f', '#5c4a06'], ['#ff3b30', '#5a1712']];
const ledsEstado = CORES_LED.map(([, apagado], i) => {
  const x = 668 + i * 16;
  el(gProto, 'rect', { x: x + 3, y: 439, width: 1.5, height: 5, fill: '#999' });
  el(gProto, 'rect', { x: x + 6, y: 439, width: 1.5, height: 5, fill: '#999' });
  return el(gProto, 'rect', { x, y: 421, width: 10, height: 20, rx: 5, fill: apagado });
});

// sensor INA219 (tensão e corrente, I²C)
const gPlaca = desenho();
el(gPlaca, 'polygon', { points: '808,474 862,474 870,494 800,494', fill: '#1e4fa0', stroke: '#163b78' });
el(gPlaca, 'rect', { x: 800, y: 494, width: 70, height: 5, fill: '#163b78' });
el(gPlaca, 'rect', { x: 820, y: 478, width: 14, height: 9, fill: '#1c1c1c' });
el(gPlaca, 'rect', { x: 838, y: 479, width: 14, height: 6, fill: '#2b2b2b' });
el(gPlaca, 'polygon', { points: '862,474 878,474 884,490 870,494', fill: '#2e9d5b', stroke: '#1f7a43' });
[812, 818, 824].forEach(x => el(gPlaca, 'circle', { cx: x, cy: 490, r: 1.6, fill: '#e8c547' }));

// ESP32-S3 (N16R8): placa preta, módulo prateado, LED RGB
const gEsp = desenho();
el(gEsp, 'ellipse', { cx: 904, cy: 452, rx: 62, ry: 6, fill: '#0b2a55', opacity: 0.25 });
el(gEsp, 'polygon', { points: '840,424 952,416 966,438 854,447', fill: '#1f2326', stroke: '#0f1113' });
el(gEsp, 'polygon', { points: '854,447 966,438 966,442 854,451', fill: '#111' });
for (let i = 0; i < 18; i++) {
  el(gEsp, 'circle', { cx: 846 + i * 6, cy: 426.5 - i * 0.43, r: 1, fill: '#e8c547' });
  el(gEsp, 'circle', { cx: 858 + i * 6, cy: 444 - i * 0.43, r: 1, fill: '#e8c547' });
}
el(gEsp, 'polygon', { points: '912,424 946,421.5 954,434 920,436.5', fill: '#c3c8cf', stroke: '#8d949c', 'stroke-width': 0.8 });
el(gEsp, 'polygon', { points: '838,427 846,426.5 849,431 841,431.5', fill: '#b8bec6' });
el(gEsp, 'polygon', { points: '843,434 851,433.5 854,438 846,438.5', fill: '#b8bec6' });
const ledRgb = el(gEsp, 'circle', { cx: 896, cy: 431, r: 3, fill: '#2ecc71' });
const brilhoRgb = el(gEsp, 'circle', { cx: 896, cy: 431, r: 7, fill: '#2ecc71', opacity: 0.35 });
el(gEsp, 'circle', { cx: 873, cy: 436, r: 1.4, fill: '#e74c3c' });

// módulo de cartão SD (registro de eventos)
const gSd = desenho();
el(gSd, 'polygon', { points: '898,456 946,452 954,470 906,474', fill: '#1e4fa0', stroke: '#163b78' });
el(gSd, 'polygon', { points: '914,456 942,454 948,467 920,469', fill: '#c3c8cf', stroke: '#8d949c', 'stroke-width': 0.8 });
el(gSd, 'polygon', { points: '906,474 954,470 954,473 906,477', fill: '#163b78' });

// supercapacitor 1 F / 5,5 V
const CAP = { C: 1.0, vMax: 5.5, x: 690, y: 452, w: 62, h: 40 };
const gCap = desenho();
el(gCap, 'rect', { x: CAP.x - 6, y: CAP.y + CAP.h + 2, width: CAP.w + 12, height: 5, rx: 2, fill: '#7f8c8d', stroke: '#4d5656' });
el(gCap, 'rect', { x: CAP.x + 14, y: CAP.y + CAP.h - 2, width: 3, height: 6, fill: '#b0b6bd' });
el(gCap, 'rect', { x: CAP.x + CAP.w - 17, y: CAP.y + CAP.h - 2, width: 3, height: 6, fill: '#b0b6bd' });
el(gCap, 'rect', { x: CAP.x, y: CAP.y + 4, width: CAP.w, height: CAP.h - 8, fill: '#2449a8' });
el(gCap, 'ellipse', { cx: CAP.x + CAP.w / 2, cy: CAP.y + CAP.h - 4, rx: CAP.w / 2, ry: 5, fill: '#1c3a86' });
el(gCap, 'ellipse', { cx: CAP.x + CAP.w / 2, cy: CAP.y + 4, rx: CAP.w / 2, ry: 5, fill: '#3a63c4', stroke: '#1c3a86' });
el(gCap, 'rect', { x: CAP.x + 4, y: CAP.y + 6, width: 9, height: CAP.h - 13, fill: '#eef1f5', opacity: 0.9 });
el(gCap, 'text', { x: CAP.x + CAP.w / 2 + 5, y: CAP.y + 21, 'text-anchor': 'middle', fill: '#fff', 'font-size': 8.5, 'font-weight': 'bold' }, '1.0F');
el(gCap, 'text', { x: CAP.x + CAP.w / 2 + 5, y: CAP.y + 31, 'text-anchor': 'middle', fill: '#fff', 'font-size': 8.5, 'font-weight': 'bold' }, '5.5V');
// medidor de carga sob o capacitor
el(gCap, 'rect', { x: CAP.x - 6, y: CAP.y + CAP.h + 9, width: CAP.w + 12, height: 5, rx: 2.5, fill: '#11151a' });
const nivelCap = el(gCap, 'rect', { x: CAP.x - 6, y: CAP.y + CAP.h + 9, width: 0, height: 5, rx: 2.5, fill: '#2ecc71' });
// fila: supercapacitor → INA219 → ESP32-S3 → SD → protoboard
[[gCap, -372, 0], [gPlaca, -372, 0], [gEsp, -294, 40], [gSd, -184, 18], [gProto, 173, 28]].forEach(([g, dx, dy]) => g.setAttribute('transform', `translate(${dx} ${dy})`));
// rótulo de SOC
const textoCarga = el(gCap, 'text', { x: CAP.x + CAP.w / 2, y: CAP.y - 8, 'text-anchor': 'middle',
  fill: '#ffffff', 'font-size': 14, 'font-weight': 'bold', 'paint-order': 'stroke', stroke: '#1e3f73', 'stroke-width': 4, 'stroke-linejoin': 'round' }, '');

/* ---------- cargas ---------- */
// cerca
for (let x = 1060; x <= 1400; x += 22) el(obj, 'rect', { x, y: 412, width: 4, height: 20, fill: '#a07a4a' });
el(obj, 'rect', { x: 1060, y: 416, width: 344, height: 3, fill: '#a07a4a' });
el(obj, 'rect', { x: 1060, y: 425, width: 344, height: 3, fill: '#a07a4a' });

// plantação
for (let i = 0; i < 4; i++) {
  const y = 470 + i * 9;
  el(obj, 'line', { x1: 1250 - i * 6, y1: y, x2: 1425 + i * 6, y2: y, stroke: '#2f6b1c', 'stroke-width': 5, 'stroke-linecap': 'round' });
  for (let x = 1256 - i * 6; x < 1420 + i * 6; x += 12) el(obj, 'circle', { cx: x, cy: y - 3, r: 3, fill: '#6fbf3a' });
}

// casa (carga essencial)
const gCasa = desenho();
el(gCasa, 'rect', { x: 1040, y: 412, width: 110, height: 62, fill: '#f2e6cf', stroke: '#c7b28a' });
el(gCasa, 'polygon', { points: '1030,414 1095,370 1160,414', fill: '#b5482f', stroke: '#8c3420' });
el(gCasa, 'rect', { x: 1085, y: 440, width: 20, height: 34, fill: '#7a4b2a' });
const janelasCasa = [
  el(gCasa, 'rect', { x: 1052, y: 428, width: 22, height: 18, fill: '#ffd95a', stroke: '#8c6a3c' }),
  el(gCasa, 'rect', { x: 1116, y: 428, width: 22, height: 18, fill: '#ffd95a', stroke: '#8c6a3c' })
];

// celeiro (carga essencial)
el(obj, 'rect', { x: 1168, y: 404, width: 82, height: 62, fill: '#c0392b', stroke: '#8e2a20' });
el(obj, 'polygon', { points: '1160,406 1209,370 1258,406', fill: '#7d2219' });
el(obj, 'rect', { x: 1192, y: 430, width: 34, height: 36, fill: '#f2f2f2' });
el(obj, 'line', { x1: 1192, y1: 430, x2: 1226, y2: 466, stroke: '#c0392b', 'stroke-width': 3 });
el(obj, 'line', { x1: 1226, y1: 430, x2: 1192, y2: 466, stroke: '#c0392b', 'stroke-width': 3 });
const janelaCeleiro = el(obj, 'circle', { cx: 1209, cy: 392, r: 7, fill: '#ffd95a', stroke: '#5e1a12' });

// caixa d'água + bomba (carga não essencial)
const gCaixa = desenho();
el(gCaixa, 'rect', { x: 1395, y: 392, width: 6, height: 52, fill: '#7f8c8d' });
el(gCaixa, 'rect', { x: 1427, y: 392, width: 6, height: 52, fill: '#7f8c8d' });
el(gCaixa, 'rect', { x: 1390, y: 362, width: 48, height: 34, rx: 6, fill: '#3b7fc4', stroke: '#2a5f94' });
el(gCaixa, 'rect', { x: 1404, y: 446, width: 26, height: 16, rx: 3, fill: '#5d6d7e' });
const luzBomba = el(gCaixa, 'circle', { cx: 1417, cy: 454, r: 3.5, fill: '#2ecc71' });
el(gCaixa, 'line', { x1: 1404, y1: 456, x2: 1300, y2: 466, stroke: '#2a5f94', 'stroke-width': 3 });

arbusto(1015, 468, 15); arbusto(1445, 476, 12);
pedra(1030, 485); pedra(1170, 486);

/* ---------- cabos ---------- */
const cab = $('cabos');
const CAMINHOS = {
  gerado: 'M262 462 C 285 470, 300 494, 332 494',                          // motor → supercapacitor
  bateria: 'M366 494 C 410 502, 560 499, 700 497 S 940 497, 1010 486 S 1080 476, 1095 474',  // supercapacitor → INA219 → casa
  celeiro: 'M1095 476 C 1140 478, 1180 470, 1209 466',                     // → celeiro
  bomba: 'M1209 468 C 1280 476, 1350 470, 1417 462'                       // → bomba
};
const caboRef = {};
for (const k in CAMINHOS) {
  caboRef[k] = [
    el(cab, 'path', { d: CAMINHOS[k], fill: 'none', stroke: '#1c1c1c', 'stroke-width': 6, 'stroke-linecap': 'round' }),
    el(cab, 'path', { d: CAMINHOS[k], fill: 'none', stroke: '#c0392b', 'stroke-width': 2.5, 'stroke-linecap': 'round', opacity: 0.85 })
  ];
}
// jumpers: I²C (INA219 → ESP32), SPI (SD → ESP32), LEDs → ESP32
el(cab, 'path', { d: 'M494 480 C 512 474, 530 474, 548 472', fill: 'none', stroke: '#fbc02d', 'stroke-width': 3 });
el(cab, 'path', { d: 'M668 476 C 686 474, 700 474, 716 476', fill: 'none', stroke: '#8e24aa', 'stroke-width': 3 });
el(cab, 'path', { d: 'M664 466 C 720 452, 780 452, 830 466', fill: 'none', stroke: '#43a047', 'stroke-width': 3 });

/* ---------- rótulos ---------- */
const rot = $('rotulos');
// rótulos ocultos; exibidos no hover/toque
const ITENS = [];
function rotulo(x1, y1, x2, y2, texto, anchor, area) {
  const g = el(rot, 'g', { class: 'rotulo-g' });
  el(g, 'line', { class: 'linha-rotulo', x1, y1, x2, y2 });
  el(g, 'text', { class: 'rotulo', x: x2, y: y2 > y1 ? y2 + 16 : y2 - 8, 'text-anchor': anchor || 'middle' }, texto);   // rótulo inferior
  ITENS.push({ g, texto, area });
}
// rotulo(âncora x,y, texto x,y, nome, alinhamento, área de hover [x,y,w,h])
rotulo(245, 300, 325, 300, 'Motor DC + hélice (gerador)', 'start', [155, 160, 120, 310]);
rotulo(349, 506, 349, 578, 'Supercapacitor 1 F / 5,5 V', undefined, [300, 430, 98, 84]);
rotulo(463, 499, 470, 578, 'Sensor INA219 (tensão e corrente)', 'start', [425, 470, 90, 32]);
rotulo(602, 460, 606, 410, 'ESP32-S3 (N16R8)', undefined, [540, 450, 136, 44]);
rotulo(746, 492, 760, 578, 'Módulo de cartão SD', 'start', [710, 468, 64, 30]);
rotulo(830, 485, 800, 410, 'Protoboard', 'end', [815, 464, 168, 32]);
rotulo(857, 447, 870, 395, 'LEDs de estado', undefined, [835, 442, 52, 34]);
rotulo(1095, 368, 1095, 330, 'Casa', undefined, [1026, 366, 138, 112]);
rotulo(1209, 368, 1209, 300, 'Celeiro', undefined, [1156, 366, 106, 104]);
rotulo(1414, 360, 1414, 300, "Caixa d'água", undefined, [1384, 358, 60, 90]);
rotulo(1324, 324, 1324, 292, 'Árvore de Natal', undefined, [1268, 320, 112, 152]);
rotulo(1290, 486, 1250, 578, 'Plantação', undefined, [1236, 460, 206, 42]);
rotulo(1425, 462, 1405, 578, 'Bomba de irrigação', undefined, [1398, 442, 40, 24]);

/* ---------- destaque no hover ---------- */
(function () {
  const cena = $('cena'), defs = cena.querySelector('defs');
  // máscara: véu escuro com recorte no item ativo
  const mask = el(defs, 'mask', { id: 'furo', maskUnits: 'userSpaceOnUse', x: 0, y: 0, width: 1500, height: 720 });
  el(mask, 'rect', { x: 0, y: 0, width: 1500, height: 720, fill: '#fff' });
  const furo = el(mask, 'rect', { x: 0, y: 0, width: 0, height: 0, rx: 12, fill: '#000' });
  const veu = el(cena, 'rect', { x: 0, y: 70, width: 1500, height: 540, fill: '#0b2a55', opacity: 0, mask: 'url(#furo)', 'pointer-events': 'none', class: 'veu' });
  const moldura = el(cena, 'rect', { x: 0, y: 0, width: 0, height: 0, rx: 12, fill: 'none', stroke: '#ffe066', 'stroke-width': 2, opacity: 0, 'pointer-events': 'none', filter: 'url(#brilho)' });
  cena.appendChild($('rotulos'));   // rótulos acima do véu
  const alvos = el(cena, 'g', {});
  let ativo = null;
  function mostra(item) {
    if (ativo === item) return;
    if (ativo) ativo.g.classList.remove('visivel');
    ativo = item;
    if (!item) { veu.setAttribute('opacity', 0); moldura.setAttribute('opacity', 0); return; }
    const [x, y, w, h] = item.area, m = 6;
    for (const r of [furo, moldura]) { r.setAttribute('x', x - m); r.setAttribute('y', y - m); r.setAttribute('width', w + 2 * m); r.setAttribute('height', h + 2 * m); }
    veu.setAttribute('opacity', 0.55); moldura.setAttribute('opacity', 0.9);
    item.g.classList.add('visivel');
  }
  // ordena por área (desc.): alvos menores ficam por cima
  [...ITENS].sort((a, b) => b.area[2] * b.area[3] - a.area[2] * a.area[3]).forEach(item => {
    const [x, y, w, h] = item.area;
    const r = el(alvos, 'rect', { x, y, width: w, height: h, fill: 'transparent', class: 'alvo', tabindex: 0, role: 'img', 'aria-label': item.texto });
    r.addEventListener('pointerenter', () => mostra(item));
    r.addEventListener('pointerleave', () => mostra(null));
    r.addEventListener('focus', () => mostra(item));
    r.addEventListener('blur', () => mostra(null));
    r.addEventListener('click', (e) => { e.stopPropagation(); mostra(ativo === item ? null : item); });   // toque (mobile)
  });
  document.addEventListener('click', () => mostra(null));
})();

const NATAL_W = 0.05;
let natalOn = false, enfeitesCortados = false;
const CORES_LUZ = ['#ff5252', '#ffd740', '#69f0ae', '#40c4ff', '#ff80ab'];
const luzes = [];
const cena = $('cena');
const noite = el(cena, 'g', { opacity: 0, class: 'noite', 'pointer-events': 'none' });
cena.insertBefore(noite, $('bases'));
const estrelas = [];
for (let i = 0; i < 40; i++) estrelas.push({ e: el(noite, 'circle', { cx: rnd() * 1500, cy: 80 + rnd() * 250, r: 0.6 + rnd() * 1.2, fill: '#fff' }), f: rnd() * 6.28 });
const gTreno = el(cena, 'g', { display: 'none', 'pointer-events': 'none' });
cena.insertBefore(gTreno, $('bases'));
const gNatal = el(obj, 'g', { display: 'none', 'pointer-events': 'none' });
const gLuzes = el(obj, 'g', { display: 'none', 'pointer-events': 'none' });
const gNeve = el(obj, 'g', { display: 'none', 'pointer-events': 'none' });

function lampada(g, x, y, r = 2.4) {
  const c = CORES_LUZ[luzes.length % CORES_LUZ.length];
  luzes.push({ e: el(g, 'circle', { cx: x, cy: y, r, fill: c }), f: rnd() * 6.28, vel: 2 + rnd() * 3 });
}
function cordao(pts, passo, queda) {
  for (let i = 0; i < pts.length - 1; i++) {
    const [x1, y1] = pts[i], [x2, y2] = pts[i + 1];
    const cx = (x1 + x2) / 2, cy = (y1 + y2) / 2 + queda;
    el(gNatal, 'path', { d: `M${x1} ${y1} Q ${cx} ${cy} ${x2} ${y2}`, fill: 'none', stroke: '#1d3b1d', 'stroke-width': 1 });
    const n = Math.max(2, Math.round(Math.hypot(x2 - x1, y2 - y1) / passo));
    for (let k = (i ? 1 : 0); k <= n; k++) {
      const t = k / n, u = 1 - t;
      lampada(gLuzes, u * u * x1 + 2 * u * t * cx + t * t * x2, u * u * y1 + 2 * u * t * cy + t * t * y2 + 2);
    }
  }
}
function papaiNoel(g, x, y, s = 1) {
  const n = el(g, 'g', { transform: `translate(${x} ${y}) scale(${s})` });
  el(n, 'rect', { x: -7, y: -6, width: 5, height: 6, fill: '#1c1c1c' }); el(n, 'rect', { x: 2, y: -6, width: 5, height: 6, fill: '#1c1c1c' });
  el(n, 'ellipse', { cx: 0, cy: -16, rx: 11, ry: 12, fill: '#d32f2f' });
  el(n, 'rect', { x: -11, y: -15, width: 22, height: 3.5, fill: '#1c1c1c' });
  el(n, 'rect', { x: -2.5, y: -15.5, width: 5, height: 4.5, fill: '#f4c542' });
  el(n, 'path', { d: 'M10 -22 Q 18 -30 16 -38', stroke: '#d32f2f', 'stroke-width': 4, fill: 'none', 'stroke-linecap': 'round' });
  el(n, 'circle', { cx: 16, cy: -39, r: 2.6, fill: '#fff' });
  el(n, 'circle', { cx: 0, cy: -31, r: 7, fill: '#f6c9a8' });
  el(n, 'path', { d: 'M-7 -31 Q -8 -20 0 -18 Q 8 -20 7 -31 Q 0 -27 -7 -31 Z', fill: '#fff' });
  el(n, 'circle', { cx: -2.5, cy: -33, r: 0.9, fill: '#1c1c1c' }); el(n, 'circle', { cx: 2.5, cy: -33, r: 0.9, fill: '#1c1c1c' });
  el(n, 'path', { d: 'M-7.5 -36 Q 0 -50 9 -44 L 6 -37 Z', fill: '#d32f2f' });
  el(n, 'rect', { x: -8, y: -38, width: 16, height: 3.5, rx: 1.7, fill: '#fff' });
  el(n, 'circle', { cx: 9.5, cy: -44, r: 2.4, fill: '#fff' });
  return n;
}
const ARV = 1324;
(function () {
  const X = ARV;
  el(gNatal, 'rect', { x: X - 7, y: 452, width: 14, height: 16, fill: '#6d4423' });
  [[462, 108, 408], [436, 88, 386], [410, 66, 364], [386, 44, 342]].forEach(([yb, w, yt], i) =>
    el(gNatal, 'path', { d: `M${X} ${yt} L${X + w / 2} ${yb} Q ${X} ${yb + 8} ${X - w / 2} ${yb} Z`, fill: i % 2 ? '#1f7a3a' : '#17692f', stroke: '#0f4d22' }));
  [[451, 90], [425, 72], [400, 52], [377, 32]].forEach(([y, w]) =>
    el(gNatal, 'path', { d: `M${X - w / 2} ${y - 10} Q ${X} ${y + 6} ${X + w / 2} ${y - 14}`, fill: 'none', stroke: '#f4c542', 'stroke-width': 1.6, opacity: 0.9 }));
  [[-30, 452, '#e53935'], [30, 454, '#42a5f5'], [-14, 426, '#ffca28'], [16, 424, '#e53935'], [0, 442, '#cfd8dc'],
   [-20, 400, '#42a5f5'], [20, 398, '#ffca28'], [0, 414, '#e53935'], [-10, 376, '#cfd8dc'], [10, 374, '#42a5f5'], [0, 390, '#ffca28']]
    .forEach(([dx, y, c]) => { el(gNatal, 'circle', { cx: X + dx, cy: y, r: 4, fill: c, stroke: 'rgba(0,0,0,.25)' }); el(gNatal, 'circle', { cx: X + dx - 1.3, cy: y - 1.3, r: 1.2, fill: '#fff', opacity: 0.7 }); });
  [[-58, 456, 20, 13, '#c62828', '#ffd740'], [-38, 458, 15, 11, '#1565c0', '#fff'], [36, 455, 16, 14, '#f9a825', '#c62828']]
    .forEach(([dx, y, w, h, c, f]) => { const x = X + dx; el(gNatal, 'rect', { x, y, width: w, height: h, fill: c }); el(gNatal, 'rect', { x: x + w / 2 - 1.5, y, width: 3, height: h, fill: f }); el(gNatal, 'rect', { x, y: y + h / 2 - 1.5, width: w, height: 3, fill: f }); });
  [[454, 94], [428, 76], [403, 56], [379, 36], [357, 20]].forEach(([y, w]) => {
    for (let k = 0; k <= 6; k++) { const t = k / 6; lampada(gLuzes, X - w / 2 + t * w, y - 6 + 9 * Math.sin(Math.PI * t) - 4 * t); }
  });
  const pts = []; for (let i = 0; i < 10; i++) { const r = i % 2 ? 5 : 12, a = -Math.PI / 2 + i * Math.PI / 5; pts.push(`${X + r * Math.cos(a)},${336 + r * Math.sin(a)}`); }
  el(gLuzes, 'polygon', { points: pts.join(' '), fill: '#ffe066', stroke: '#f4b400' });
})();
el(gNatal, 'circle', { cx: 1095, cy: 449, r: 6, fill: 'none', stroke: '#1f7a3a', 'stroke-width': 3.5 });
el(gNatal, 'path', { d: 'M1091 455 L1095 452 L1099 455 L1095 457 Z', fill: '#d32f2f' });
el(gNatal, 'path', { transform: `translate(${DX_TURB} 0)`, d: `M${TURB.cx - 19} ${TURB.hubY - 9} Q ${TURB.cx} ${TURB.hubY - 40} ${TURB.cx + 26} ${TURB.hubY - 30} L ${TURB.cx + 17} ${TURB.hubY - 10} Z`, fill: '#d32f2f' });
el(gNatal, 'rect', { transform: `translate(${DX_TURB} 0)`, x: TURB.cx - 21, y: TURB.hubY - 13, width: 40, height: 6, rx: 3, fill: '#fff' });
el(gNatal, 'circle', { transform: `translate(${DX_TURB} 0)`, cx: TURB.cx + 27, cy: TURB.hubY - 30, r: 4, fill: '#fff' });
cordao([[1030, 414], [1095, 370], [1160, 414]], 9, 4);
cordao([[1160, 406], [1209, 370], [1258, 406]], 9, 4);
cordao([[1262, 414], [1310, 414], [1358, 414], [1404, 414]], 10, 6);
cordao([[1390, 364], [1438, 364]], 9, 5);
cordao([[225, 252], [205, 458]], 14, 0); cordao([[235, 252], [255, 458]], 14, 0);
cordao([[12, 500], [160, 500], [310, 500], [460, 500], [610, 500], [760, 500], [910, 500], [1060, 500], [1210, 500], [1360, 500], [1490, 500]], 16, 6);
(function () {
  for (let i = 0; i < 2; i++) {
    const x = 70 + i * 34;
    el(gTreno, 'ellipse', { cx: x, cy: 0, rx: 12, ry: 5, fill: '#8d5a3b' });
    el(gTreno, 'circle', { cx: x + 13, cy: -5, r: 4, fill: '#8d5a3b' });
    el(gTreno, 'path', { d: `M${x + 12} -9 l-3 -7 m2 4 l-4 -1 M${x + 15} -9 l2 -7 m-1 4 l4 -1`, stroke: '#5d3a22', 'stroke-width': 1.3, fill: 'none' });
    [-8, -3, 4, 9].forEach(dx => el(gTreno, 'line', { x1: x + dx, y1: 3, x2: x + dx + (dx % 2 ? 3 : -3), y2: 11, stroke: '#5d3a22', 'stroke-width': 1.5 }));
  }
  el(gTreno, 'circle', { cx: 120, cy: -5, r: 2.2, fill: '#ff3b30' });
  el(gTreno, 'path', { d: 'M0 -2 L 60 -2', stroke: '#c9a227', 'stroke-width': 1 });
  el(gTreno, 'path', { d: 'M-34 -10 L 2 -10 Q 4 6 -8 8 L -38 8 Z', fill: '#c62828' });
  el(gTreno, 'path', { d: 'M-42 12 L 4 12 Q 10 12 8 6', stroke: '#c9a227', 'stroke-width': 2, fill: 'none' });
  papaiNoel(gTreno, -20, 0, 0.55);
  el(gTreno, 'rect', { x: -36, y: -14, width: 10, height: 8, fill: '#43a047' });
})();
const flocos = [];
for (let i = 0; i < 45; i++) flocos.push({ e: el(gNeve, 'circle', { r: 0.8 + rnd() * 1.8, fill: '#fff', opacity: 0.85 }), x: rnd() * 1500, y: 70 + rnd() * 420, v: 12 + rnd() * 22, f: rnd() * 6.28 });

const varal = document.createElement('div'); varal.className = 'varal';
const varalSvg = el(varal, 'svg', { width: '100%', height: 44 });
const varalFim = document.createElement('div'); varalFim.className = 'varal-fim';
const fimSvg = el(varalFim, 'svg', { width: '100%', height: 70 });
const luzesVaral = [];
function montaVaral() {
  varalSvg.innerHTML = ''; fimSvg.innerHTML = ''; luzesVaral.length = 0;
  const W = window.innerWidth, vao = 90;
  let neve = `M0 70 L0 52`;
  for (let x = 0; x < W + 120; x += 120) neve += ` Q ${x + 30} ${40 + (x / 120 % 2) * 6} ${x + 60} 50 T ${x + 120} 52`;
  el(fimSvg, 'path', { d: neve + ` L${W + 120} 70 Z`, fill: '#ffffff', opacity: 0.92 });
  for (let x = 0; x < W; x += vao) {
    el(fimSvg, 'path', { d: `M${x} 14 Q ${x + vao / 2} 40 ${x + vao} 14`, fill: 'none', stroke: '#1d3b1d', 'stroke-width': 1.5 });
    el(fimSvg, 'circle', { cx: x, cy: 14, r: 3.5, fill: '#1f7a3a' });
    el(fimSvg, 'circle', { cx: x + 2, cy: 12, r: 1.6, fill: '#d32f2f' });
    for (let k = 1; k < 6; k++) {
      const t = k / 6, y = 14 + 2 * t * (1 - t) * 26;
      luzesVaral.push({ e: el(fimSvg, 'ellipse', { cx: x + t * vao, cy: y + 6, rx: 3, ry: 4.6, fill: '#fff' }), f: rnd() * 6.28, vel: 2 + rnd() * 3 });
    }
  }
  for (let x = 0; x < W; x += vao) {
    el(varalSvg, 'path', { d: `M${x} 4 Q ${x + vao / 2} 30 ${x + vao} 4`, fill: 'none', stroke: '#1d3b1d', 'stroke-width': 1.5 });
    for (let k = 1; k < 6; k++) {
      const t = k / 6, y = 4 + 2 * t * (1 - t) * 26;
      el(varalSvg, 'rect', { x: x + t * vao - 1.5, y: y - 1, width: 3, height: 4, fill: '#2b2b2b' });
      luzesVaral.push({ e: el(varalSvg, 'ellipse', { cx: x + t * vao, cy: y + 7, rx: 3.2, ry: 5, fill: '#fff' }), f: rnd() * 6.28, vel: 2 + rnd() * 3 });
    }
  }
}
const gorro = document.createElement('span'); gorro.className = 'gorro';
gorro.innerHTML = '<svg viewBox="0 0 60 48" width="54" height="43"><path d="M6 40 Q 14 8 40 6 Q 54 6 52 22 L 46 20 Q 46 14 38 16 Q 26 22 30 40 Z" fill="#d32f2f"/><rect x="2" y="36" width="34" height="9" rx="4.5" fill="#fff"/><circle cx="50" cy="24" r="6" fill="#fff"/></svg>';

let natalUlt = 0, trenoX = -200, luzUlt = 0;
const muda = (e, k, v) => { if (e['_' + k] !== v) { e['_' + k] = v; e.setAttribute(k, v); } };
function natalQuadro(agora) {
  if (!natalOn) return;
  const dt = Math.min(0.05, (agora - (natalUlt || agora)) / 1000); natalUlt = agora;
  const temEnergia = !enfeitesCortados && (vCap > 1.8 || potencia(freio ? 0 : ventoAtual) >= consumoW);
  const brilho = temEnergia ? Math.min(1, 0.35 + soc / 40) : 0;
  const s = agora / 1000;
  if (agora - luzUlt > 120) {
    luzUlt = agora;
    const acende = (l, i) => {
      const on = Math.sin(s * l.vel + l.f) > -0.3;
      muda(l.e, 'fill', temEnergia ? CORES_LUZ[(i + Math.floor(s * 1.5)) % CORES_LUZ.length] : '#3a3f45');
      muda(l.e, 'opacity', temEnergia ? (on ? brilho : brilho * 0.25).toFixed(2) : '0.6');
    };
    luzes.forEach(acende); luzesVaral.forEach(acende);
    estrelas.forEach(st => muda(st.e, 'opacity', (0.4 + 0.6 * Math.abs(Math.sin(s * 1.3 + st.f))).toFixed(2)));
    const txt = enfeitesCortados ? 'Árvore de Natal (cortada pelo BMS)' : temEnergia ? 'Árvore de Natal' : 'Árvore de Natal (sem energia)';
    if (rotuloArvore.textContent !== txt) rotuloArvore.textContent = txt;
  }
  flocos.forEach(fl => {
    fl.y += fl.v * dt; fl.x += Math.sin(s + fl.f) * 8 * dt;
    if (fl.y > 492) { fl.y = 72; fl.x = rnd() * 1500; }
    fl.e.setAttribute('transform', `translate(${fl.x.toFixed(1)} ${fl.y.toFixed(1)})`);
  });
  trenoX += 90 * dt; if (trenoX > 1750) trenoX = -400;
  gTreno.setAttribute('transform', `translate(${trenoX} ${150 + 18 * Math.sin(s * 0.9)})`);
  requestAnimationFrame(natalQuadro);
}
const itemArvore = ITENS.find(i => i.texto === 'Árvore de Natal');
const rotuloArvore = itemArvore.g.querySelector('text');
const alvoArvore = document.querySelector('rect.alvo[aria-label="Árvore de Natal"]');
alvoArvore.setAttribute('display', 'none');
function alternaNatal() {
  natalOn = !natalOn;
  for (const g of [gNatal, gLuzes, gNeve, gTreno]) g.setAttribute('display', natalOn ? 'inline' : 'none');
  document.body.classList.toggle('natal', natalOn);
  alvoArvore.setAttribute('display', natalOn ? 'inline' : 'none');
  if (natalOn) {
    montaVaral(); document.body.prepend(varal); document.body.appendChild(varalFim);
    document.querySelector('.local')?.appendChild(gorro);
    natalUlt = 0; requestAnimationFrame(natalQuadro);
  } else { varal.remove(); varalFim.remove(); gorro.remove(); }
  registra('info', natalOn ? 'Modo Natal ligado' : 'Modo Natal desligado',
    natalOn ? `enfeites ligados ao supercapacitor (carga não essencial, +${Math.round(NATAL_W * 1000)} mW)` : 'enfeites desligados');
}
const alvoCasa = document.querySelector('rect.alvo[aria-label="Casa"]');
alvoCasa.addEventListener('click', alternaNatal);
alvoCasa.addEventListener('keydown', (e) => { if (e.key === 'Enter') alternaNatal(); });

/* ---------- partículas de vento ---------- */
const RAJADAS = [];
for (let i = 0; i < 46; i++) {
  const comp = 40 + rnd() * 70, curva = 3 + rnd() * 6;
  const p = el($('ventoFx'), 'path', {
    d: `M0 0 Q ${comp * 0.5} ${-curva} ${comp} 0 T ${comp * 1.6} ${curva * 0.6}`,
    fill: 'none', stroke: '#ffffff', 'stroke-width': 1.6 + rnd() * 1.4, 'stroke-linecap': 'round', opacity: 0 });
  RAJADAS.push({ p, x: rnd() * 1600 - 100, y: 95 + rnd() * 330, vel: 0.7 + rnd() * 0.6, fase: rnd() * 6.28, ordem: rnd() });
}
function sopra(v, dt, agora) {
  // densidade, velocidade e opacidade ∝ v
  const quantos = Math.min(1, v / 10);
  RAJADAS.forEach(r => {
    r.x += (30 + v * 42) * r.vel * dt;
    if (r.x > 1560) { r.x = -180; r.y = 95 + Math.random() * 330; }
    const visivel = r.ordem < quantos && v > 0.8;
    const ondula = Math.sin(agora / 700 + r.fase) * (4 + v);
    r.p.setAttribute('transform', `translate(${r.x.toFixed(1)} ${(r.y + ondula).toFixed(1)})`);
    r.p.setAttribute('opacity', visivel ? (0.18 + 0.4 * Math.min(1, v / 9)).toFixed(2) : 0);
  });
}

/* ---------- vento no fundo da página (abaixo da maquete) ---------- */
const fundoVento = document.createElement('div'); fundoVento.className = 'vento-fundo';
const fundoSvg = el(fundoVento, 'svg', { width: '100%', height: '100%', preserveAspectRatio: 'none' });
document.body.prepend(fundoVento);
const RAJ_FUNDO = [];
for (let i = 0; i < 34; i++) {
  const comp = 50 + rnd() * 90, curva = 3 + rnd() * 6;
  const p = el(fundoSvg, 'path', { d: `M0 0 Q ${comp * 0.5} ${-curva} ${comp} 0 T ${comp * 1.6} ${curva * 0.6}`,
    fill: 'none', stroke: '#ffffff', 'stroke-width': 1.4 + rnd() * 1.2, 'stroke-linecap': 'round', opacity: 0 });
  RAJ_FUNDO.push({ p, x: rnd() * 1.1, y: rnd(), vel: 0.7 + rnd() * 0.6, fase: rnd() * 6.28, ordem: rnd() });
}
function sopraFundo(v, dt, agora) {
  // do fim da maquete até o fim do monitor (não mede a página, para não esticá-la)
  const topo = $('cena').getBoundingClientRect().bottom + scrollY;
  const fim = document.querySelector('.bms-remoto.final').getBoundingClientRect().bottom + scrollY;
  fundoVento.style.top = topo + 'px'; fundoVento.style.height = Math.max(0, fim - topo) + 'px';
  const W = fundoVento.clientWidth || innerWidth, H = fundoVento.clientHeight || 1;
  const quantos = Math.min(1, v / 10);
  RAJ_FUNDO.forEach(r => {
    r.x += (30 + v * 42) * r.vel * dt / W;
    if (r.x > 1.08) { r.x = -0.12; r.y = Math.random(); }
    const visivel = r.ordem < quantos && v > 0.8;
    const ond = Math.sin(agora / 700 + r.fase) * (4 + v);
    r.p.setAttribute('transform', `translate(${(r.x * W).toFixed(1)} ${(r.y * (H - 20) + 10 + ond).toFixed(1)})`);
    r.p.setAttribute('opacity', visivel ? (0.15 + 0.35 * Math.min(1, v / 9)).toFixed(2) : 0);
  });
}

/* ---------- vento ---------- */
// vento real (Open-Meteo); fallback: perfil simulado
let ventoAuto = true, ventoManual = 7;
function ventoNaMao(valor) { ventoAuto = false; ventoManual = Math.max(0, Math.min(12, valor)); }
let ventoAtual = 7, ventoSuave = 7;

/* ---------- perfil de vento (fallback) ---------- */
// ciclo de 40 s: vento → calmaria → vento
function ventoEm(t) {
  const c = t % 40;
  let base;
  if (c < 12) base = 7;
  else if (c < 15) base = 7 - (c - 12) * 1.8;   // rampa de descida
  else if (c < 27) base = 1.6;                   // calmaria
  else if (c < 30) base = 1.6 + (c - 27) * 1.8;  // rampa de subida
  else base = 7;
  return Math.max(0, base + 0.6 * Math.sin(t * 2.1) + 0.4 * Math.sin(t * 5.3));
}
/* ---------- supercapacitor 1 F / 5,5 V (tempo real) ---------- */
// E = ½·C·V²; SOC = E/E_máx = (V/5,5)²
const E_MAX = 0.5 * CAP.C * CAP.vMax ** 2;          // 15,1 J
const EF_CARGA = 0.95;
const CARGAS = { casa: 0.06, celeiro: 0.04, bomba: 0.10 };   // W (LEDs de bancada)
const CONSUMO = CARGAS.casa + CARGAS.celeiro + CARGAS.bomba;
// motor DC como gerador: P(v) = 0,0016·(v − 1,2)³ W; cut-in 1,2 m/s; P_máx 0,6 W
const potencia = (v) => Math.min(0.6, 0.0016 * Math.pow(Math.max(0, v - 1.2), 3));
let energiaJ = 0, vCap = 0, soc = 0;
const SOC_INICIAL = 80;                              // começa com 80 % (≈ 4,9 V)
const V_CARGA_MIN = 1.8;                             // abaixo disso as cargas (LEDs) apagam
let consumoW = CONSUMO;
let saldoW = 0;
const ajustaEnergia = (s) => { soc = Math.max(0, Math.min(100, s)); energiaJ = E_MAX * soc / 100; vCap = Math.sqrt(2 * energiaJ / CAP.C); };
ajustaEnergia(SOC_INICIAL);
function atualizaBateria(v, dt, integra = true) {
  const pGer = potencia(v), pCons = vCap > V_CARGA_MIN ? consumoW : 0;
  const saldo = saldoW = pGer - pCons;                // W: > 0 carga, < 0 descarga
  if (integra) {
    energiaJ = Math.max(0, Math.min(E_MAX, energiaJ + (saldo > 0 ? saldo * EF_CARGA : saldo) * dt));   // limitador em 5,5 V
    vCap = Math.sqrt(2 * energiaJ / CAP.C);
    soc = 100 * energiaJ / E_MAX;
  }
  const cor = soc > 60 ? '#2ecc71' : soc > 30 ? '#f1c40f' : '#e74c3c';
  nivelCap.setAttribute('width', (CAP.w + 12) * soc / 100); nivelCap.setAttribute('fill', cor);
  textoCarga.textContent = `${vCap.toFixed(2).replace('.', ',')} V ${saldo > 0.002 && soc < 100 ? '▲' : saldo < -0.002 && soc > 0 ? '▼' : ''}`;
  const nota = $('notaBateria');
  if (nota && !nota.dataset.ok) { nota.textContent = 'supercapacitor 1 F / 5,5 V · E = ½·C·V² (15 J) · tempo real'; nota.dataset.ok = 1; }
}

/* ================= BMS ================= */
// telemetria: INA219 (V, I, P) + estimativas (energia, SOC, C, ESR)
const telemetria = { vCap: 0, iGerada: 0, iCarga: 0, pGerada: 0, energiaJ: 0, soc: 0, capF: 1.0, esr: 32, ventoAtual: 0, inaOk: true };
const RUIDO = (a) => (Math.random() - 0.5) * 2 * a;

// cenários de falha da bancada
const CENARIOS = [
  { nome: 'Operação normal', curto: 'Normal', emoji: '✅', soc: 60 },
  { nome: 'Subtensão', curto: 'Subtensão', emoji: '🪫', soc: 12, vento: 0.8 },
  { nome: 'Sobretensão', curto: 'Sobretensão', emoji: '⚡', soc: 100, vento: 10.5, val: { vCap: 5.82 } },
  { nome: 'Falha no sensor INA219', curto: 'Falha no sensor', emoji: '🔌', val: { inaOk: false } },
  { nome: 'Degradação do supercapacitor', curto: 'Degradação', emoji: '🧪', soc: 60, val: { capF: 0.62, esr: 95 } },
  { nome: 'Falha na geração', curto: 'Falha na geração', emoji: '⚙️', vento: 8.2, val: { iGerada: 0, pGerada: 0 } }
];
let modoSimulacao = 0;

// leitura ao vivo
function lerSensores(v) {
  const T = telemetria, vRef = Math.max(vCap, 0.5);
  T.inaOk = true;
  T.pGerada = potencia(v);
  T.iGerada = Math.min(0.3, T.pGerada / vRef);
  T.iCarga = vCap > V_CARGA_MIN ? consumoW / vRef : 0;
  T.esr = 32 + RUIDO(0.4);
  T.vCap = Math.max(0, vCap + (T.iGerada - T.iCarga) * T.esr / 1000 + RUIDO(0.004));
  T.capF = 1.0 + RUIDO(0.005);
  T.energiaJ = energiaJ;
}
// valores do cenário + ruído
function injetaCenario(c, v) {
  const T = telemetria, x = c.val || {};
  lerSensores(v);
  for (const k in x) T[k] = typeof x[k] === 'number' ? x[k] + (x[k] ? RUIDO(Math.abs(x[k]) * 0.004) : 0) : x[k];
}

// classificação por limiares (referência do modelo TinyML)
let lvd = false;                                    // corte por subtensão com histerese (2,5 V / 3,0 V)
function avaliarDiagnostico(T) {
  if (!T.inaOk)
    return { id: 3, nivel: 'falha', tit: 'Falha no sensor INA219', acao: 'Modo seguro: carga não essencial desligada e LED amarelo piscante até o sensor voltar a responder.',
      base: 'INA219 sem resposta no barramento I²C (endereço 0x40)' };
  if (T.ventoAtual > 4 && T.iGerada < 0.002)
    return { id: 5, nivel: 'falha', tit: 'Falha na geração', acao: 'Geração isolada, LED vermelho piscante. Verificar hélice, eixo e cabos do motor.',
      base: `vento ${T.ventoAtual.toFixed(1)} m/s com I_gerada ${(T.iGerada * 1000).toFixed(0)} mA (< 2 mA)` };
  if (T.vCap > 5.55)
    return { id: 2, nivel: 'falha', tit: 'Sobretensão no supercapacitor', acao: 'Motor desconectado do supercapacitor, LED vermelho piscante.',
      base: `V_cap ${T.vCap.toFixed(2)} V (> 5,5 V nominal)` };
  if (T.vCap < 2.0 || (T.vCap < 2.5 && saldoW < 0)) lvd = true;
  else if (T.vCap > 3.0) lvd = false;
  if (lvd)
    return { id: 1, nivel: 'aviso', tit: 'Subtensão (supercapacitor descarregado)', acao: `Corte da carga não essencial: bomba desligada, consumo ${Math.round(CONSUMO * 1000)} → ${Math.round((CONSUMO - CARGAS.bomba) * 1000)} mW.`,
      base: `V_cap ${T.vCap.toFixed(2)} V · SOC ${Math.round(T.soc)} % (< 2,5 V em descarga)` };
  if (T.capF < 0.8 || T.esr > 60)
    return { id: 4, nivel: 'aviso', tit: 'Degradação do supercapacitor', acao: 'Manutenção preditiva: programar a troca do supercapacitor.',
      base: `C ${T.capF.toFixed(2)} F (< 0,80 F) · ESR ${Math.round(T.esr)} Ω (> 60 Ω)` };
  return { id: 0, nivel: 'ok', tit: 'Operação normal', acao: 'Sem ação: todos os parâmetros na faixa nominal.',
    base: `V_cap ${T.vCap.toFixed(2)} V · SOC ${Math.round(T.soc)} % · ${(T.iGerada * 1000).toFixed(0)} mA gerados` };
}

let freio = false, fatorRotor = 1, diagAtual = { id: 0 };
function aplicaAcoes(d, agora) {
  const pisca = Math.floor(agora / 300) % 2 === 0;
  const bombaOff = d.id === 1 || d.id === 3;
  consumoW = bombaOff ? CONSUMO - CARGAS.bomba : CONSUMO + (natalOn ? NATAL_W : 0);
  enfeitesCortados = bombaOff;
  freio = d.id === 2;
  const semEnergia = vCap <= V_CARGA_MIN;
  luzBomba.setAttribute('fill', bombaOff || semEnergia ? '#e74c3c' : '#2ecc71');
  caboRef.bomba[1].setAttribute('stroke', bombaOff ? '#7f8c8d' : '#c0392b');
  caboRef.bomba[1].setAttribute('stroke-dasharray', bombaOff ? '5 5' : 'none');
  caboRef.gerado[1].setAttribute('opacity', d.id === 5 || d.id === 2 ? 0.25 : 0.85);
  caboRef.gerado[1].setAttribute('stroke-dasharray', d.id === 5 || d.id === 2 ? '3 6' : 'none');
  janelasCasa.forEach(j => j.setAttribute('fill', semEnergia ? '#6b6b6b' : '#ffd95a'));
  janelaCeleiro.setAttribute('fill', semEnergia ? '#6b6b6b' : '#ffd95a');
  // LEDs: verde normal, amarelo aviso, vermelho falha (pisca)
  const aceso = d.id === 3 ? (pisca ? 1 : -1) : d.nivel === 'falha' ? (pisca ? 2 : -1) : d.nivel === 'aviso' ? 1 : 0;
  ledsEstado.forEach((l, i) => l.setAttribute('fill', i === aceso ? CORES_LED[i][0] : CORES_LED[i][1]));
  const corRgb = aceso < 0 ? '#3a1210' : CORES_LED[aceso][0];
  ledRgb.setAttribute('fill', corRgb); brilhoRgb.setAttribute('fill', corRgb); brilhoRgb.setAttribute('opacity', aceso < 0 ? 0 : 0.35);
}

// display (~5 Hz)
const fx = (n, c) => n.toFixed(c).replace('.', ',');
const nivelFaixa = (x, min, max, folga) => x < min - folga || x > max + folga ? 'falha' : x < min || x > max ? 'aviso' : '';
const semLeitura = (T, f) => T.inaOk ? f() : '<span class="falha">— sem leitura</span>';
const CARDS = [
  ['Tensão do supercapacitor', T => semLeitura(T, () => `<span class="${T.vCap > 5.55 ? 'falha' : nivelFaixa(T.vCap, 2.5, 5.5, 0.5)}">${fx(T.vCap, 2)} <small>V</small></span>`), '2,5–5,5 V'],
  ['Corrente gerada · carga', T => semLeitura(T, () => `<span class="${T.ventoAtual > 4 && T.iGerada < 0.002 ? 'falha' : ''}">${Math.round(T.iGerada * 1000)}</span><span class="sep">·</span>${Math.round(T.iCarga * 1000)} <small>mA</small>`), '0–300 mA · 0–120 mA'],
  ['Potência gerada · consumida', T => semLeitura(T, () => `${Math.round(T.pGerada * 1000)}<span class="sep">·</span>${Math.round((vCap > V_CARGA_MIN ? consumoW : 0) * 1000)} <small>mW</small>`), '0–600 mW · 0–200 mW'],
  ['Energia · SOC', T => `${fx(T.energiaJ, 1)} <small>J</small><span class="sep">·</span><span class="${T.soc < 21 ? 'aviso' : ''}">${Math.round(T.soc)} <small>%</small></span>`, '0–15,1 J · SOC = (V/5,5)²'],
  ['Capacitância · ESR', T => `<span class="${T.capF < 0.8 ? 'aviso' : ''}">${fx(T.capF, 2)} <small>F</small></span><span class="sep">·</span><span class="${T.esr > 60 ? 'aviso' : ''}">${Math.round(T.esr)} <small>Ω</small></span>`, '≥ 0,80 F · ≤ 60 Ω'],
  ['Vento (Open-Meteo)', T => `${fx(T.ventoAtual, 1)} <small>m/s</small>`, 'partida do motor: 1,2 m/s']
];
const celulas = CARDS.map(([rot, , faixa]) => {
  const d = document.createElement('div'); d.className = 'tel';
  d.innerHTML = `<div class="rot">${rot}</div><div class="val">--</div><div class="faixa">${faixa}</div>`;
  $('telemetria').appendChild(d); return d.querySelector('.val');
});
let proxDisplay = 0;
function atualizaDisplay(d, agora) {
  if (agora < proxDisplay) return; proxDisplay = agora + 200;
  CARDS.forEach(([, f], i) => { celulas[i].innerHTML = f(telemetria); });
}

// menu de cenários
const botoesModo = CENARIOS.map((c, i) => {
  const b = document.createElement('button'); b.type = 'button'; b.textContent = c.curto; b.dataset.emoji = c.emoji;
  b.setAttribute('aria-pressed', i === 0);
  b.addEventListener('click', () => selecionaModo(i));
  $('menuFalhas').appendChild(b); return b;
});
function selecionaModo(i) {
  if (CENARIOS[i].soc != null) ajustaEnergia(CENARIOS[i].soc);
  modoSimulacao = i; lvd = false; toastPendente = true;
  botoesModo.forEach((b, k) => b.setAttribute('aria-pressed', k === i));
}

/* ---------- camada remota ---------- */
const TOPICO = 'utfpr/bms/telemetria', INTERVALO_ENVIO = 2000;   // ms
const hhmmss = () => new Date().toLocaleTimeString('pt-BR');
const registroEventos = [];
function registra(nivel, titulo, detalhe) {
  registroEventos.unshift({ nivel, titulo, detalhe, hora: hhmmss() });
  registroEventos.length = Math.min(registroEventos.length, 60);
  if (pastaMail === 'registro') renderMail();
}

/* ---------- notificação temporária ---------- */
const COR_NIVEL = { ok: '#5a9a6e', aviso: '#e8913a', falha: '#d9603b', info: '#7a8a9e' };
const ROTULO_NIVEL = { ok: 'Normal', aviso: 'Aviso', falha: 'Falha', info: 'Info' };
function mostraToast(d) {
  const box = $('toasts'), el_ = document.createElement('div');
  el_.className = 'toast'; el_.style.borderLeftColor = COR_NIVEL[d.nivel];
  const emoji = ['✅', '🪫', '⚡', '🔌', '🧪', '⚙️'][d.id] || '';
  el_.innerHTML = `<div class="toast-tit"></div><div class="toast-txt"></div>`;
  el_.querySelector('.toast-tit').textContent = `${emoji} ${d.tit}`.trim();
  el_.querySelector('.toast-txt').textContent = d.acao;
  box.appendChild(el_);
  while (box.children.length > 3) box.firstChild.remove();
  setTimeout(() => { el_.classList.add('sai'); setTimeout(() => el_.remove(), 400); }, 4500);
}

/* ---------- cliente de e-mail no monitor ---------- */
const caixaMail = [];                                // { d, T, hora, data, lido }
let pastaMail = 'entrada', mailAberto = null;
const esc = (x) => String(x).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
function chegaEmail(d, T) {
  caixaMail.unshift({ d, T: { ...T }, hora: new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }), data: new Date().toLocaleString('pt-BR'), lido: false });
  caixaMail.length = Math.min(caixaMail.length, 30);
  renderMail();
}
function corpoEmail(m) {
  const { d, T } = m, r = resumoAlerta(d, T);
  const corValor = { falha: '#ffa59b', aviso: '#f3d88a', ok: '#a8e6b8' }[d.nivel] || '#fff';
  const emoji = ['✅', '🪫', '⚡', '🔌', '🧪', '⚙️'][d.id] || '⚠️';
  return `<button type="button" class="mail-voltar">← Entrada</button>
    <article class="mail-azul">
      <div class="ma-topo"><div class="ma-rot">BMS · alerta</div><div class="ma-cidade">${esc($('cidade').textContent)}</div><div class="ma-data">${esc(m.data)}</div></div>
      <div class="ma-card">
        <div class="ma-cab">${emoji} ${ROTULO_NIVEL[d.nivel]}</div>
        <div class="ma-tit">${esc(r.titulo)}</div>
        <div class="ma-valor" style="color:${corValor}">${esc(r.valor)}</div>
      </div>
      <div class="ma-duplo">
        <div class="ma-card"><div class="ma-cab">O que foi feito</div><div class="ma-txt">${esc(r.feito)}</div></div>
        <div class="ma-card"><div class="ma-cab">O que fazer</div><div class="ma-txt">${esc(r.fazer)}</div></div>
      </div>
      <div class="ma-rod"><img src="utfpr_logo_branco.png" alt="UTFPR"><div>Monitoramento da mini turbina eólica · Sistemas Embarcados</div></div>
    </article>`;
}
function renderMail() {
  const box = $('mailConteudo'); if (!box) return;
  const nl = caixaMail.filter(m => !m.lido).length;
  $('naoLidos').textContent = nl || '';
  document.querySelectorAll('.mail-lado button').forEach(b => b.classList.toggle('ativo', b.dataset.pasta === pastaMail));
  if (pastaMail === 'registro') {
    box.innerHTML = registroEventos.length ? `<ol class="mail-registro">${registroEventos.map(r =>
      `<li class="${r.nivel}"><span class="hora">${r.hora}</span><span><b>${esc(r.titulo)}</b><span class="det">${esc(r.detalhe)}</span></span></li>`).join('')}</ol>`
      : '<div class="mail-vazio">Nenhum evento registrado.</div>';
    return;
  }
  if (mailAberto) { box.innerHTML = corpoEmail(mailAberto); box.querySelector('.mail-voltar').onclick = () => { mailAberto = null; renderMail(); }; return; }
  if (!caixaMail.length) { box.innerHTML = '<div class="mail-vazio">Nenhum e-mail. Sistema em operação normal.</div>'; return; }
  box.innerHTML = `<ul class="mail-lista">${caixaMail.map((m, i) => `
    <li class="${m.lido ? '' : 'novo'}" data-i="${i}" tabindex="0">
      <i class="mail-ponto" style="background:${COR_NIVEL[m.d.nivel]}"></i>
      <span class="mail-rem">BMS</span>
      <span class="mail-ass"><b>${esc(resumoAlerta(m.d, m.T).titulo)}</b> <span>– ${esc(resumoAlerta(m.d, m.T).fazer)}</span></span>
      <span class="mail-hora">${m.hora}</span>
    </li>`).join('')}</ul>`;
  box.querySelectorAll('.mail-lista li').forEach(li => {
    const abre = () => { const m = caixaMail[+li.dataset.i]; m.lido = true; mailAberto = m; renderMail(); };
    li.onclick = abre; li.onkeydown = (e) => { if (e.key === 'Enter') abre(); };
  });
}
document.querySelectorAll('.mail-lado button').forEach(b => b.addEventListener('click', () => { pastaMail = b.dataset.pasta; mailAberto = null; renderMail(); }));
const v2 = (n) => n.toFixed(2).replace('.', ','), v1 = (n) => n.toFixed(1).replace('.', ',');
// texto do alerta por classe
function textoAlerta(d, T) {
  switch (d.id) {
    case 1: return `<b>Gravidade média.</b> Supercapacitor descarregado: V<sub>cap</sub> ${v2(T.vCap)} V, SOC ${Math.round(T.soc)} %. A bomba de irrigação foi desligada para poupar energia. Verificar geração e previsão de vento.`;
    case 2: return `<b>Gravidade alta.</b> Sobretensão: V<sub>cap</sub> ${v2(T.vCap)} V, acima do limite de 5,5 V. Motor desconectado. Verificar o diodo Zener/limitador de tensão antes de religar.`;
    case 3: return `<b>Gravidade alta.</b> O sensor INA219 não responde no barramento I²C. Sistema em modo seguro, sem leitura de tensão e corrente. Verificar alimentação e fios SDA/SCL.`;
    case 4: return `<b>Gravidade baixa.</b> Degradação do supercapacitor: capacitância ${v2(T.capF)} F e ESR ${Math.round(T.esr)} Ω. Programar a troca do componente.`;
    case 5: return `<b>Gravidade alta.</b> Falha na geração: vento de ${v1(T.ventoAtual)} m/s, mas I<sub>gerada</sub> ${Math.round(T.iGerada * 1000)} mA. Inspecionar hélice, eixo do motor e cabos.`;
    default: return 'Nenhum alerta. Sistema em operação normal.';
  }
}
// resumo do alerta: o que aconteceu, valor-chave, o que foi feito, o que fazer
function resumoAlerta(d, T) {
  switch (d.id) {
    case 1: return { titulo: 'Supercapacitor descarregado', valor: `${v2(T.vCap)} V · ${Math.round(T.soc)} %`, feito: 'Bomba desligada para poupar energia.', fazer: 'Verificar a geração e a previsão de vento.' };
    case 2: return { titulo: 'Sobretensão no supercapacitor', valor: `${v2(T.vCap)} V (limite 5,5 V)`, feito: 'Motor desconectado do supercapacitor.', fazer: 'Verificar o diodo Zener/limitador antes de religar.' };
    case 3: return { titulo: 'Sensor INA219 sem resposta', valor: 'sem leitura no I²C', feito: 'Modo seguro: bomba desligada.', fazer: 'Verificar alimentação e fios SDA/SCL do sensor.' };
    case 4: return { titulo: 'Supercapacitor desgastado', valor: `${v2(T.capF)} F · ESR ${Math.round(T.esr)} Ω`, feito: 'Nenhuma ação automática.', fazer: 'Programar a troca do supercapacitor.' };
    case 5: return { titulo: 'Motor não está gerando', valor: `vento ${v1(T.ventoAtual)} m/s · ${Math.round(T.iGerada * 1000)} mA`, feito: 'Geração isolada, LED vermelho.', fazer: 'Inspecionar hélice, eixo e cabos do motor.' };
    default: return { titulo: 'Operação normal', valor: `${v2(T.vCap)} V · ${Math.round(T.soc)} %`, feito: 'Nenhuma ação.', fazer: '—' };
  }
}
// e-mail via Google Apps Script; vazio = desativado
const URL_ALERTA_EMAIL = 'https://script.google.com/macros/s/AKfycbzAUw-ivi78gnlyl-l0WnNugkg79B49ymtRwhBy0WK2DHBrIdFR-sBA4mUTVLcnZbAmRQ/exec';   // Apps Script: Projeto 3 - Alertas Embarcados
const TOKEN_ALERTA = 'utfpr-embarcados-2026';              // validado no script
const INTERVALO_EMAIL_MS = 5 * 60 * 1000;          // 1 e-mail por classe a cada 5 min
let ultimoEmail = {};                               // persistido em localStorage
try { ultimoEmail = JSON.parse(localStorage.getItem('p3_ultimoEmail')) || {}; } catch (e) {}
function enviaEmail(d, T) {
  if (!URL_ALERTA_EMAIL) { registra('info', 'E-mail não enviado', 'URL do Apps Script não configurada'); return; }
  const agoraMs = Date.now();
  if (ultimoEmail[d.id] && agoraMs - ultimoEmail[d.id] < INTERVALO_EMAIL_MS) return;
  ultimoEmail[d.id] = agoraMs;
  try { localStorage.setItem('p3_ultimoEmail', JSON.stringify(ultimoEmail)); } catch (e) {}
  const corpo = {
    token: TOKEN_ALERTA, classe: d.id, falha: d.tit, nivel: d.nivel, acao: d.acao, ...resumoAlerta(d, T),
    base: d.base, mensagem: textoAlerta(d, T).replace(/<[^>]+>/g, ''), local: $('cidade').textContent,
    telemetria: T.inaOk ? { v_cap: +T.vCap.toFixed(2), i_ger_ma: Math.round(T.iGerada * 1000), i_carga_ma: Math.round(T.iCarga * 1000), energia_j: +T.energiaJ.toFixed(1), soc: Math.round(T.soc), cap_f: +T.capF.toFixed(2), esr_ohm: Math.round(T.esr), vento: +T.ventoAtual.toFixed(1) } : { ina219: 'sem resposta' }
  };
  // text/plain + no-cors: sem preflight CORS
  fetch(URL_ALERTA_EMAIL, { method: 'POST', mode: 'no-cors', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(corpo) })
    .then(() => registra('info', 'E-mail enviado ao técnico', d.tit))
    .catch(() => registra('falha', 'Falha no envio do e-mail', 'sem conexão com o Apps Script'));
}
let idAnterior = null, toastPendente = false;
renderMail();
function camadaRemota(d, agora) {
  // registra só mudanças de estado
  if (d.id !== idAnterior) {
    if (d.id === 0) { if (idAnterior !== null) registra('ok', 'Normalizado', d.base.replace(/(\d)\.(\d)/g, '$1,$2')); }
    else {
      registra(d.nivel, `${d.tit} detectada`, d.base.replace(/(\d)\.(\d)/g, '$1,$2'));
      registra(d.nivel, 'Ação executada', d.acao);
      registra('info', 'Alerta remoto enviado', TOPICO.replace('telemetria', 'alerta'));
    }
    idAnterior = d.id;
    mostraToast(d); toastPendente = false;
    if (d.id !== 0) { chegaEmail(d, telemetria); enviaEmail(d, telemetria); }
  } else if (toastPendente) { mostraToast(d); toastPendente = false; }
}

/* ---------- animação ---------- */
let t = 0, angRotor = 0, ultimo = performance.now();

function quadro(agora) {
  const dt = Math.min(0.05, (agora - ultimo) / 1000); ultimo = agora;
  if (!calmo) t += dt;
  // v: real (com rajadas) ou fallback
  const alvo = ventoAuto ? ventoEm(t)
    : ventoRealAtivo && climaAtual ? ventoRealEm(t)
    : Math.max(0, ventoManual + (ventoManual > 0 ? 0.3 * Math.sin(t * 2.1) + 0.2 * Math.sin(t * 5.3) : 0));
  const cen = CENARIOS[modoSimulacao];
  ventoSuave += ((cen.vento ?? alvo) - ventoSuave) * Math.min(1, dt * 2.5);
  const v = ventoSuave;
  ventoAtual = v;
  sopra(v, calmo ? 0 : dt, agora);
  sopraFundo(v, calmo ? 0 : dt, agora);
  // rotor freado = sem geração
  atualizaBateria(freio ? 0 : v, calmo ? 0 : dt, modoSimulacao === 0);

  // leitura → diagnóstico → atuação
  if (modoSimulacao === 0) lerSensores(freio ? 0 : v); else injetaCenario(cen, v);
  telemetria.soc = soc; telemetria.ventoAtual = v;
  diagAtual = avaliarDiagnostico(telemetria);
  aplicaAcoes(diagAtual, agora);
  atualizaDisplay(diagAtual, agora);
  camadaRemota(diagAtual, agora);

  // rotação ∝ v; freio → 0
  fatorRotor += ((freio ? 0 : 1) - fatorRotor) * Math.min(1, dt * 1.5);
  angRotor += v * 60 * dt * fatorRotor;
  rotor.setAttribute('transform', `rotate(${angRotor % 360} ${TURB.hubX} ${TURB.hubY})`);
  requestAnimationFrame(quadro);
}

/* ================= clima real (Open-Meteo) ================= */
// fallback sem geolocalização: Ponta Grossa
const PADRAO = { lat: -25.095, lon: -50.162, nome: 'Ponta Grossa' };
const CODIGOS = [
  [[0], ['Ensolarado', 'Céu limpo'], '☀️', '🌙'], [[1], ['Predominantemente ensolarado', 'Poucas nuvens'], '🌤️', '🌙'],
  [[2], 'Parcialmente nublado', '⛅', '☁️'], [[103], 'Predominantemente nublado', '🌥️', '☁️'],
  [[3], 'Nublado', '☁️', '☁️'], [[45, 48], 'Nevoeiro', '🌫️', '🌫️'], [[51, 53, 55, 56, 57], 'Garoa', '🌦️', '🌧️'],
  [[61, 63, 65, 66, 67], 'Chuva', '🌧️', '🌧️'], [[71, 73, 75, 77, 85, 86], 'Neve', '🌨️', '🌨️'],
  [[80, 81, 82], 'Pancadas de chuva', '🌦️', '🌧️'], [[95], 'Trovoada', '⛈️', '⛈️'], [[96, 99], 'Trovoada com granizo', '⛈️', '⛈️']
];
function codigo(c, dia = true) {
  const k = CODIGOS.find(([lista]) => lista.includes(c)) || [[], '—', '🌡️', '🌡️'];
  const nome = Array.isArray(k[1]) ? (dia ? k[1][0] : k[1][1]) : k[1];
  return { nome, icone: dia ? k[2] : k[3] };
}
const PONTOS = ['N', 'NNE', 'NE', 'ENE', 'L', 'ESE', 'SE', 'SSE', 'S', 'SSO', 'SO', 'OSO', 'O', 'ONO', 'NO', 'NNO'];
const direcao = (graus) => PONTOS[Math.round(graus / 22.5) % 16];
const kmh = (x) => Math.round(x) + ' km/h';
let climaAtual = null, ventoRealAtivo = false;
// v(t) = média + componente de rajada
function ventoRealEm(t) {
  const { ms, rajMs } = climaAtual, extra = Math.max(0, rajMs - ms);
  return Math.max(0, ms * (1 + 0.12 * Math.sin(t * 2.1) + 0.06 * Math.sin(t * 5.3)) + extra * 0.8 * Math.pow(Math.max(0, Math.sin(t * 0.7)), 3));
}

function pegaLocal() {
  return new Promise((ok) => {
    if (!navigator.geolocation) return ok(null);
    navigator.geolocation.getCurrentPosition(
      (p) => ok({ lat: p.coords.latitude, lon: p.coords.longitude }),
      () => ok(null), { timeout: 8000, maximumAge: 10 * 60 * 1000 });
  });
}
async function nomeDaCidade(lat, lon) {
  try {
    const r = await fetch(`https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${lat}&longitude=${lon}&localityLanguage=pt`);
    const j = await r.json();
    return j.city || j.locality || j.principalSubdivision || null;
  } catch (e) { return null; }
}
// ensemble: média Météo-France + ICON; fallback: best_match
const MODELOS = ['meteofrance_seamless', 'icon_seamless'];
const VARS_C = 'temperature_2m,weather_code,is_day,wind_speed_10m,wind_direction_10m,wind_gusts_10m';
const VARS_H = 'temperature_2m,weather_code,is_day,wind_speed_10m,wind_direction_10m,wind_gusts_10m,precipitation_probability,cloud_cover,precipitation';
const media = (vals) => { const v = vals.filter(x => x != null); return v.length ? v.reduce((a, b) => a + b, 0) / v.length : null; };
function mediaDirecao(dirs, pesos) {            // média circular (soma vetorial)
  let x = 0, y = 0;
  dirs.forEach((d, i) => { if (d == null) return; const w = pesos[i] ?? 1; x += w * Math.sin(d * Math.PI / 180); y += w * Math.cos(d * Math.PI / 180); });
  return (Math.atan2(x, y) * 180 / Math.PI + 360) % 360;
}
function combina(j) {
  const pega = (bloco, nome) => MODELOS.map(m => j[bloco][nome + '_' + m]);
  const primeiro = (lista) => lista.find(x => x != null);
  const n = j.hourly.time.length, h = { time: j.hourly.time };
  const serie = (nome, fn) => { const cols = pega('hourly', nome); return Array.from({ length: n }, (_, i) => fn(cols.map(col => col ? col[i] : null))); };
  h.temperature_2m = serie('temperature_2m', media);
  // céu por cobertura média; chuva se ≥ 0,1 mm/h
  const nuvens = serie('cloud_cover', media), chuva = serie('precipitation', media);
  const codMod = serie('weather_code', (v) => v);
  const ceu = (n) => n == null ? null : n < 15 ? 0 : n < 40 ? 1 : n < 65 ? 2 : n < 88 ? 103 : 3;
  h.weather_code = codMod.map((cods, i) => {
    const chove = (chuva[i] ?? 0) >= 0.1, cs = cods.filter(c => c != null);
    if (chove) { const comChuva = cs.filter(c => c >= 51); if (comChuva.length) return Math.max(...comChuva); }
    if (cs.some(c => c === 45 || c === 48) && cs.every(c => c >= 3)) return 45;   // nevoeiro: ambos os modelos
    return ceu(nuvens[i]) ?? primeiro(cs);
  });
  h.is_day = serie('is_day', primeiro);
  h.wind_speed_10m = serie('wind_speed_10m', media);
  h.wind_gusts_10m = serie('wind_gusts_10m', media);
  h.precipitation_probability = serie('precipitation_probability', (v) => { const m = media(v); return m == null ? 0 : Math.round(m); });
  // current: interpolação da série horária média
  const cj = j.current, chave = cj.time.slice(0, 13) + ':00';
  let i0 = h.time.indexOf(chave); if (i0 < 0) i0 = 24 + new Date().getHours();
  const i1 = Math.min(n - 1, i0 + 1), fr = (parseInt(cj.time.slice(14, 16), 10) || 0) / 60;
  const interp = (arr) => arr[i0] + (arr[i1] - arr[i0]) * fr;
  const dirH = serie('wind_direction_10m', (v) => mediaDirecao(v, []));
  const c = {
    time: cj.time,
    temperature_2m: interp(h.temperature_2m),
    weather_code: fr < 0.5 ? h.weather_code[i0] : h.weather_code[i1],
    is_day: cj.is_day ?? h.is_day[i0],
    wind_speed_10m: interp(h.wind_speed_10m),
    wind_gusts_10m: interp(h.wind_gusts_10m),
    wind_direction_10m: mediaDirecao([dirH[i0], dirH[i1]], [1 - fr, fr])
  };
  // extremos diários: por modelo, depois média
  const doDia = (nome, k, fn) => media(pega('hourly', nome).map(col => {
    const v = col ? col.slice(k * 24, k * 24 + 24).filter(x => x != null) : [];
    return v.length ? fn(...v) : null;
  }));
  if (h.wind_speed_10m.some(x => x == null) || c.wind_speed_10m == null) throw new Error('dados incompletos');
  return { current: c, hourly: h, daily: {
    wind_gusts_10m_max: [doDia('wind_gusts_10m', 0, Math.max), doDia('wind_gusts_10m', 1, Math.max)],
    vel_min_hoje: doDia('wind_speed_10m', 1, Math.min), vel_max_hoje: doDia('wind_speed_10m', 1, Math.max)
  } };
}
async function buscaClima(lat, lon) {
  const base = 'https://api.open-meteo.com/v1/forecast?latitude=' + lat + '&longitude=' + lon +
    '&current=' + VARS_C + '&hourly=' + VARS_H + '&past_days=1&forecast_days=2&timezone=auto';
  let dados;
  try {
    const r = await fetch(base + '&models=' + MODELOS.join(','));
    if (!r.ok) throw new Error('Open-Meteo ' + r.status);
    dados = combina(await r.json());
  } catch (e) {
    const r = await fetch(base + '&daily=wind_gusts_10m_max');   // fallback: best_match
    if (!r.ok) throw new Error('Open-Meteo ' + r.status);
    dados = await r.json();
  }
  guardaClima(lat, lon, dados);
  return dados;
}
// último clima bom de cada lugar: usado quando o Open-Meteo está fora do ar
const chaveClima = (lat, lon) => 'p3_clima_' + (+lat).toFixed(2) + '_' + (+lon).toFixed(2);
function guardaClima(lat, lon, dados) {
  try { localStorage.setItem(chaveClima(lat, lon), JSON.stringify({ em: Date.now(), dados })); } catch (e) {}
}
function climaGuardado(lat, lon) {
  try {
    const g = JSON.parse(localStorage.getItem(chaveClima(lat, lon)));
    return g && Date.now() - g.em < 24 * 3600 * 1000 ? g : null;     // vale por 24 h
  } catch (e) { return null; }
}

function desenhaBussola(graus, vel) {
  const b = $('bussola'); b.innerHTML = '';
  const c = 65;
  el(b, 'circle', { cx: c, cy: c, r: 56, fill: 'rgba(0,0,0,0.12)', stroke: 'rgba(255,255,255,0.35)' });
  for (let i = 0; i < 72; i++) {
    const a = i * 5 * Math.PI / 180, r1 = i % 6 === 0 ? 46 : 50;
    el(b, 'line', { x1: c + r1 * Math.sin(a), y1: c - r1 * Math.cos(a), x2: c + 54 * Math.sin(a), y2: c - 54 * Math.cos(a),
      stroke: 'rgba(255,255,255,' + (i % 6 === 0 ? 0.8 : 0.35) + ')', 'stroke-width': 1 });
  }
  [['N', 0], ['L', 90], ['S', 180], ['O', 270]].forEach(([t, g]) => {
    const a = g * Math.PI / 180;
    el(b, 'text', { x: c + 37 * Math.sin(a), y: c - 37 * Math.cos(a) + 4, 'text-anchor': 'middle', fill: '#fff', 'font-size': 11, 'font-weight': 700 }, t);
  });
  // seta: origem + 180°
  const g = el(b, 'g', { transform: `rotate(${graus + 180} ${c} ${c})` });
  el(g, 'line', { x1: c, y1: c + 50, x2: c, y2: c - 44, stroke: '#fff', 'stroke-width': 2.5, 'stroke-linecap': 'round' });
  el(g, 'polygon', { points: `${c},${c - 54} ${c - 6},${c - 42} ${c + 6},${c - 42}`, fill: '#fff' });
  el(g, 'circle', { cx: c, cy: c + 50, r: 4, fill: 'none', stroke: '#fff', 'stroke-width': 2 });
  el(b, 'circle', { cx: c, cy: c, r: 22, fill: '#2b63ad' });
  el(b, 'text', { x: c, y: c + 2, 'text-anchor': 'middle', fill: '#fff', 'font-size': 17, 'font-weight': 700 }, Math.round(vel));
  el(b, 'text', { x: c, y: c + 14, 'text-anchor': 'middle', fill: '#fff', 'font-size': 8 }, 'km/h');
}

function desenhaGrafico(vel, raj, idxAgora) {
  const g = $('graficoVento'); g.innerHTML = '';
  const W = 260, H = 90, base = 76, max = Math.max(10, ...raj) * 1.1;
  const X = (i) => 4 + i * (W - 8) / 23, Y = (v) => base - v / max * (base - 6);
  for (const h of [0, 6, 12, 18]) {
    el(g, 'line', { x1: X(h), y1: 4, x2: X(h), y2: base, stroke: 'rgba(255,255,255,0.18)', 'stroke-dasharray': '2 3' });
    el(g, 'text', { x: X(h), y: H - 2, 'text-anchor': h === 0 ? 'start' : 'middle', fill: 'rgba(255,255,255,0.7)', 'font-size': 9 }, String(h).padStart(2, '0') + 'h');
  }
  const area = vel.map((v, i) => `${X(i)},${Y(v)}`).join(' ');
  el(g, 'polygon', { points: `${X(0)},${base} ${area} ${X(23)},${base}`, fill: 'rgba(77,208,225,0.45)' });
  el(g, 'polyline', { points: area, fill: 'none', stroke: '#4dd0e1', 'stroke-width': 2 });
  el(g, 'polyline', { points: raj.map((v, i) => `${X(i)},${Y(v)}`).join(' '), fill: 'none', stroke: '#ffffff', 'stroke-width': 1.3, 'stroke-dasharray': '3 2', opacity: 0.85 });
  if (idxAgora >= 0 && idxAgora < 24) {
    el(g, 'line', { x1: X(idxAgora), y1: 4, x2: X(idxAgora), y2: base, stroke: '#ffe066', 'stroke-width': 1.5 });
    el(g, 'circle', { cx: X(idxAgora), cy: Y(vel[idxAgora]), r: 3.5, fill: '#ffe066' });
  }
}

function mostraClima(d, cidade, aviso) {
  const c = d.current, h = d.hourly;
  const agora = codigo(c.weather_code, c.is_day === 1);
  $('cidade').textContent = cidade;
  $('agoraClima').textContent = `${Math.round(c.temperature_2m)}° | ${agora.nome}`;
  $('avisoLocal').textContent = aviso || '';

  // índice da hora atual (série inicia ontem 00h)
  const chave = c.time.slice(0, 13) + ':00';
  let iAgora = h.time.indexOf(chave);
  if (iAgora < 0) iAgora = 24 + new Date().getHours();
  const hoje0 = 24;   // past_days=1 → hoje = índice 24

  // previsão horária: agora + 5 h
  const box = $('horas'); box.innerHTML = '';
  for (let k = 0; k < 6; k++) {
    const i = iAgora + k; if (i >= h.time.length) break;
    const cod = codigo(h.weather_code[i], h.is_day[i] === 1);
    const d2 = document.createElement('div');
    d2.innerHTML = `<div>${k === 0 ? 'Agora' : h.time[i].slice(11, 13) + 'h'}</div><div class="ic">${cod.icone}</div>` +
      `<div class="t">${Math.round(h.temperature_2m[i])}°</div><div class="v">💨 ${Math.round(h.wind_speed_10m[i])}</div>`;
    box.appendChild(d2);
  }
  const prox = h.weather_code.slice(iAgora, iAgora + 6).map(x => codigo(x).nome);
  $('horasCab').textContent = '🕒 ' + (prox.some(n => /Chuva|Garoa|Pancadas|Trovoada/.test(n))
    ? 'Chuva prevista nas próximas horas' : 'Previsão por hora · vento em km/h');

  // vento agora
  desenhaBussola(c.wind_direction_10m, c.wind_speed_10m);
  $('rajadaTxt').innerHTML = `vem do <b>${direcao(c.wind_direction_10m)}</b><br>rajadas de ${kmh(c.wind_gusts_10m)}<br>` +
    `<span style="opacity:.75">${(c.wind_speed_10m / 3.6).toFixed(1).replace('.', ',')} m/s na turbina</span>`;

  // gráfico de vento do dia
  const vel = h.wind_speed_10m.slice(hoje0, hoje0 + 24), raj = h.wind_gusts_10m.slice(hoje0, hoje0 + 24);
  $('ventoHojeTit').textContent = `${kmh(c.wind_speed_10m)} ${direcao(c.wind_direction_10m)}`;
  $('ventoHojeSub').textContent = `Rajadas de vento: ${kmh(c.wind_gusts_10m)}`;
  desenhaGrafico(vel, raj, iAgora - hoje0);
  $('resumoDia').innerHTML = `<b>Resumo diário</b><br>O vento vem do ${direcao(c.wind_direction_10m)} a ${kmh(c.wind_speed_10m)}. ` +
    `Hoje a velocidade vai de ${Math.round(d.daily.vel_min_hoje ?? Math.min(...vel))} a ${kmh(d.daily.vel_max_hoje ?? Math.max(...vel))}, com rajadas de até ${kmh(d.daily.wind_gusts_10m_max[1] ?? Math.max(...raj))}.`;

  // rajada máxima: hoje vs. ontem
  const [ontem, hoje] = d.daily.wind_gusts_10m_max;
  const m = Math.max(ontem, hoje, 1);
  $('barHoje').style.width = (hoje / m * 100) + '%'; $('barOntem').style.width = (ontem / m * 100) + '%';
  $('valHoje').textContent = kmh(hoje); $('valOntem').textContent = kmh(ontem);
  $('compTexto').textContent = `A rajada máxima de hoje está ${Math.abs(hoje - ontem) < 2 ? 'parecida com a' : hoje > ontem ? 'mais alta que a' : 'mais baixa que a'} de ontem.`;

  // alertas derivados da previsão (24 h)
  const fim = Math.min(h.time.length, iAgora + 24), alertas = [];
  let iMax = iAgora;
  for (let i = iAgora; i < fim; i++) if (h.wind_gusts_10m[i] > h.wind_gusts_10m[iMax]) iMax = i;
  const iTrov = h.weather_code.slice(iAgora, fim).findIndex(x => x >= 95);
  const chuvaMax = Math.max(...h.precipitation_probability.slice(iAgora, fim).map(x => x || 0));
  if (iTrov >= 0) alertas.push(['Tempestade', `Trovoada prevista por volta das ${h.time[iAgora + iTrov].slice(11, 13)}h. Rajadas fortes podem exigir frear o rotor da turbina.`]);
  if (h.wind_gusts_10m[iMax] >= 50) alertas.push(['Rajadas fortes', `Rajadas de até ${kmh(h.wind_gusts_10m[iMax])} por volta das ${h.time[iMax].slice(11, 13)}h.`]);
  if (chuvaMax >= 70) alertas.push(['Chuva provável', `Chance de chuva de até ${chuvaMax}% nas próximas 24 h.`]);
  const vMed = vel.reduce((a, b) => a + b, 0) / vel.length;
  if (vMed / 3.6 < 2) alertas.push(['Pouco vento hoje', `Média de ${(vMed / 3.6).toFixed(1).replace('.', ',')} m/s: a turbina vai gerar pouco e o banco de baterias deve ser poupado.`]);
  const card = $('cardAlerta');
  if (alertas.length) {
    card.classList.remove('ok');
    $('alertaTitulo').textContent = alertas[0][0];
    $('alertaTexto').textContent = alertas[0][1];
    $('alertaRodape').textContent = `mostrando 1 de ${alertas.length} alerta${alertas.length > 1 ? 's' : ''} · calculado da previsão das próximas 24 h`;
  } else {
    card.classList.add('ok');
    $('alertaTitulo').textContent = 'Sem alertas';
    $('alertaTexto').textContent = 'Nenhuma condição severa prevista nas próximas 24 h.';
    $('alertaRodape').textContent = 'calculado a partir da previsão das próximas 24 h';
  }

  climaAtual = { ms: c.wind_speed_10m / 3.6, rajMs: c.wind_gusts_10m / 3.6 };
  aplicaVentoReal();   // aplica vento real à simulação
}

function semClima(lugar) {
  // mantém o nome do lugar; o problema é o serviço de clima, não o lugar escolhido
  $('cidade').textContent = lugar ? lugar.nome : 'Sem conexão';
  $('agoraClima').textContent = navigator.onLine === false ? 'sem internet' : 'clima indisponível no momento';
  $('avisoLocal').textContent = 'tentando de novo em 1 min';
  $('alertaTitulo').textContent = '—';
}

// aplica vento real à simulação
function aplicaVentoReal() {
  if (!climaAtual) return;
  ventoNaMao(climaAtual.ms);
  ventoRealAtivo = true;
}

/* ---------- céu pela posição do sol ---------- */
// elevação solar (aprox. NOAA, erro < 1°) para lat/lon do local
function elevacaoSol(lat, lon, data = new Date()) {
  const r = Math.PI / 180, d = data.getTime() / 864e5 - 10957.5;      // dias desde J2000
  const g = (357.529 + 0.98560028 * d) * r, q = 280.459 + 0.98564736 * d;
  const L = (q + 1.915 * Math.sin(g) + 0.020 * Math.sin(2 * g)) * r, e = (23.439 - 0.00000036 * d) * r;
  const ra = Math.atan2(Math.cos(e) * Math.sin(L), Math.cos(L)), dec = Math.asin(Math.sin(e) * Math.sin(L));
  const gmst = (280.46061837 + 360.98564736629 * d) * r;
  const H = gmst + lon * r - ra;
  return Math.asin(Math.sin(lat * r) * Math.sin(dec) + Math.cos(lat * r) * Math.cos(dec) * Math.cos(H)) / r;
}
const CEU_DIA = [0x1e, 0x5a, 0xa8], CEU_NOITE = [0x0b, 0x1f, 0x45];
let claridade = 1;                                    // 0 noite (sol < −6°) … 1 dia (sol > 10°)
function atualizaCeu() {
  const l = localSalvo || PADRAO;
  claridade = Math.max(0, Math.min(1, (elevacaoSol(l.lat, l.lon) + 6) / 16));
  const c = CEU_NOITE.map((n, i) => Math.round(n + (CEU_DIA[i] - n) * claridade));
  const cor = `rgb(${c.join(',')})`;
  document.documentElement.style.backgroundColor = cor; document.body.style.backgroundColor = cor;
  noite.setAttribute('opacity', (1 - claridade).toFixed(2));
}
setInterval(atualizaCeu, 60 * 1000);

let localSalvo = null;
try { localSalvo = JSON.parse(localStorage.getItem('p3_local')) || null; } catch (e) { localSalvo = null; }
async function atualizaClima() {
  try {
    $('rotLocal').textContent = localSalvo && localSalvo.escolhido ? 'Local escolhido' : 'Minha localização';
    if (!localSalvo) {
      const p = await pegaLocal();
      if (p) localSalvo = { ...p, nome: (await nomeDaCidade(p.lat, p.lon)) || 'Sua localização', aviso: '' };
      else localSalvo = { ...PADRAO, aviso: 'localização não permitida · mostrando Ponta Grossa' };
    }
    atualizaCeu();
    mostraClima(await buscaClima(localSalvo.lat, localSalvo.lon), localSalvo.nome, localSalvo.aviso);
    clearTimeout(novaTentativa);
  } catch (e) {
    // Open-Meteo fora do ar ou sobrecarregado: usa o último clima guardado e tenta de novo em 1 min
    const g = localSalvo && climaGuardado(localSalvo.lat, localSalvo.lon);
    if (g) {
      try {
        mostraClima(g.dados, localSalvo.nome, 'dados das ' + new Date(g.em).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }) + ' · atualizando…');
      } catch (er) { semClima(localSalvo); }
    } else semClima(localSalvo);
    clearTimeout(novaTentativa);
    novaTentativa = setTimeout(atualizaClima, 60 * 1000);
  }
}
let novaTentativa = null;
atualizaClima();
setInterval(atualizaClima, 10 * 60 * 1000);   // polling: 10 min
atualizaCeu();


/* ---------- seleção de local (geocoding Open-Meteo) ---------- */
const cartao = $('cartaoLocal'), busca = $('busca'), campo = $('buscaCidade'), lista = $('resultados');
function abreBusca(abrir) {
  busca.hidden = !abrir; cartao.setAttribute('aria-expanded', abrir);
  if (abrir) { campo.value = ''; mostraRecentes(); campo.focus(); }
}
// histórico: 6 últimos locais (localStorage)
const MAX_RECENTES = 6;
function lerRecentes() { try { return JSON.parse(localStorage.getItem('p3_recentes')) || []; } catch (e) { return []; } }
function salvaRecente(l) {
  const lista = lerRecentes().filter(r => !(Math.abs(r.lat - l.lat) < 1e-3 && Math.abs(r.lon - l.lon) < 1e-3));
  lista.unshift({ lat: l.lat, lon: l.lon, nome: l.nome, sub: l.sub || '' });
  try { localStorage.setItem('p3_recentes', JSON.stringify(lista.slice(0, MAX_RECENTES))); } catch (e) {}
}
function itemLugar(nome, sub, aoClicar) {
  const li = document.createElement('li'), bt = document.createElement('button');
  bt.type = 'button'; bt.textContent = nome;
  if (sub) { const sm = document.createElement('small'); sm.textContent = sub; bt.appendChild(sm); }
  bt.addEventListener('click', aoClicar); li.appendChild(bt); return li;
}
function mostraRecentes() {
  lista.innerHTML = '';
  const rec = lerRecentes(); if (!rec.length) return;
  const cab = document.createElement('li'); cab.className = 'vazio';
  cab.innerHTML = 'Recentes · <a href="#" id="limpaRecentes" style="color:inherit">limpar</a>';
  lista.appendChild(cab);
  cab.querySelector('#limpaRecentes').addEventListener('click', (e) => {
    e.preventDefault(); e.stopPropagation();
    try { localStorage.removeItem('p3_recentes'); } catch (er) {}
    lista.innerHTML = ''; campo.focus();
  });
  rec.forEach(r => lista.appendChild(itemLugar(r.nome, r.sub, () => escolheLugar({ ...r, aviso: '', escolhido: true }))));
}
cartao.addEventListener('click', (e) => { if (!busca.contains(e.target)) abreBusca(busca.hidden); });
cartao.addEventListener('keydown', (e) => {
  if ((e.key === 'Enter' || e.key === ' ') && e.target === cartao) { e.preventDefault(); abreBusca(busca.hidden); }
  if (e.key === 'Escape') { abreBusca(false); cartao.focus(); }
});
document.addEventListener('click', (e) => { if (!cartao.contains(e.target)) abreBusca(false); });
function escolheLugar(lugar) {
  localSalvo = lugar;
  if (lugar) salvaRecente(lugar);
  try { lugar ? localStorage.setItem('p3_local', JSON.stringify(lugar)) : localStorage.removeItem('p3_local'); } catch (e) {}
  abreBusca(false);
  $('cidade').textContent = lugar ? lugar.nome : 'Localizando…';
  atualizaClima();
}
$('usarMeuLocal').addEventListener('click', () => escolheLugar(null));
let esperaBusca = null;
campo.addEventListener('input', () => {
  clearTimeout(esperaBusca);
  const termo = campo.value.trim();
  if (termo.length < 2) { mostraRecentes(); return; }
  esperaBusca = setTimeout(async () => {
    try {
      const r = await fetch('https://geocoding-api.open-meteo.com/v1/search?count=6&language=pt&format=json&name=' + encodeURIComponent(termo));
      const j = await r.json();
      lista.innerHTML = '';
      if (!j.results || !j.results.length) { lista.innerHTML = '<li class="vazio">Nenhuma cidade encontrada</li>'; return; }
      j.results.forEach(res => {
        const li = document.createElement('li'), bt = document.createElement('button');
        bt.type = 'button';
        bt.textContent = res.name;
        const sub = document.createElement('small');
        sub.textContent = [res.admin1, res.country].filter(Boolean).join(', ');
        bt.appendChild(sub);
        bt.addEventListener('click', () => escolheLugar({ lat: res.latitude, lon: res.longitude, nome: res.name, sub: [res.admin1, res.country].filter(Boolean).join(', '), aviso: '', escolhido: true }));
        li.appendChild(bt); lista.appendChild(li);
      });
    } catch (e) { lista.innerHTML = '<li class="vazio">Sem conexão para buscar</li>'; }
  }, 350);
});

requestAnimationFrame(quadro);

// menu do topo: um painel aberto por vez
document.querySelectorAll('.menu-topo button').forEach(b => b.addEventListener('click', () => {
  const abrir = b.getAttribute('aria-expanded') !== 'true';
  document.querySelectorAll('.menu-topo button').forEach(o => {
    const on = abrir && o === b;
    o.setAttribute('aria-expanded', on);
    $(o.dataset.painel).hidden = !on;
  });
}));
