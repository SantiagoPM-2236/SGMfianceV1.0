const _COLORES_GASTOS = {
  Supermercado: '#16a34a',
  Combustible:  '#d97706',
  Servicios:    '#2563eb',
  Salud:        '#db2777',
  Otros:        '#7c3aed'
};
const _COLORES_EXTRA = ['#0891b2','#a16207','#be185d','#0d9488','#dc2626'];

/* ── Entrada principal (llamada por router) ── */
function actualizarBalance() {
  _dibujarPastelGastos();
  _dibujarPastelIngresos();
  _inicializarSelectoresMes();
  actualizarGraficoBalance();
}

/* ── Pie: Gastos por categoría ─────────────── */
function _dibujarPastelGastos() {
  const historial = Storage.getHistorial().filter(i => i.tipo === 'gasto');
  const totales = {};
  for (const item of historial) {
    const cat = item.categoria || 'Otros';
    totales[cat] = (totales[cat] || 0) + Number(item.monto);
  }
  const data = Object.entries(totales).map(([label, value], idx) => ({
    label, value,
    color: _COLORES_GASTOS[label] || _COLORES_EXTRA[idx % _COLORES_EXTRA.length]
  }));
  _dibujarPastel('chartGastos', data, 'leyendaGastos', 'Sin gastos registrados');
}

/* ── Pie: Ingresos por tipo ────────────────── */
function _dibujarPastelIngresos() {
  const historial = Storage.getHistorial().filter(i => i.tipo === 'ingreso');
  const totales = {};
  for (const item of historial) {
    const key = item.destino || 'Ingreso';
    totales[key] = (totales[key] || 0) + Number(item.monto);
  }
  const coloresIng = ['#15803d','#1d4ed8','#ea580c','#0891b2','#7c3aed'];
  const data = Object.entries(totales).map(([label, value], idx) => ({
    label, value, color: coloresIng[idx % coloresIng.length]
  }));
  _dibujarPastel('chartIngresos', data, 'leyendaIngresos', 'Sin ingresos registrados');
}

/* ── Dibujador de pastel en canvas ─────────── */
function _dibujarPastel(canvasId, data, leyendaId, vaciMsg) {
  const canvas = document.getElementById(canvasId);
  if (!canvas) return;
  const ctx  = canvas.getContext('2d');
  const W = canvas.width, H = canvas.height;
  const cx = W / 2, cy = H / 2;
  const r  = Math.min(cx, cy) - 12;

  ctx.clearRect(0, 0, W, H);
  const total = data.reduce((s, d) => s + d.value, 0);

  if (total === 0) {
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fillStyle = document.body.classList.contains('oscuro') ? '#333' : '#e8e8e8';
    ctx.fill();
    ctx.fillStyle = '#aaa';
    ctx.font = '12px Arial';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(vaciMsg, cx, cy);
    const ley = document.getElementById(leyendaId);
    if (ley) ley.innerHTML = '';
    return;
  }

  let angle = -Math.PI / 2;
  const slices = [];

  for (const item of data) {
    const sweep = (item.value / total) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, r, angle, angle + sweep);
    ctx.closePath();
    ctx.fillStyle = item.color;
    ctx.fill();
    ctx.strokeStyle = document.body.classList.contains('oscuro') ? '#1e1e1e' : 'white';
    ctx.lineWidth = 2;
    ctx.stroke();

    const pct = Math.round((item.value / total) * 100);
    if (pct >= 5) {
      const mid = angle + sweep / 2;
      ctx.fillStyle = 'white';
      ctx.font = 'bold 12px Arial';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(pct + '%', cx + r * 0.63 * Math.cos(mid), cy + r * 0.63 * Math.sin(mid));
    }
    slices.push({ ...item, pct });
    angle += sweep;
  }

  const ley = document.getElementById(leyendaId);
  if (ley) {
    ley.innerHTML = slices.map(s =>
      `<li>
        <span class="ley-dot" style="background:${s.color}"></span>
        <span class="ley-txt">${s.label}</span>
        <span class="ley-pct">${s.pct}%</span>
      </li>`
    ).join('');
  }
}

/* ── Selectores de mes para rango ──────────── */
const _MESES = ['Enero','Febrero','Marzo','Abril','Mayo','Junio','Julio','Agosto','Septiembre','Octubre','Noviembre','Diciembre'];

function _inicializarSelectoresMes() {
  const mesActual = new Date().getMonth();
  [['balanceMesDesde', 0], ['balanceMesHasta', mesActual]].forEach(([id, seleccionado]) => {
    const sel = document.getElementById(id);
    if (!sel || sel.options.length > 0) return;
    _MESES.forEach((m, i) => {
      const opt = document.createElement('option');
      opt.value = i; opt.text = m;
      if (i === seleccionado) opt.selected = true;
      sel.appendChild(opt);
    });
  });
}

function cambiarModoBalance() {
  const modo  = (document.getElementById('balanceModo') || {}).value;
  const grupo = document.getElementById('balanceRangoGroup');
  if (grupo) grupo.style.display = modo === 'rango' ? 'flex' : 'none';
  actualizarGraficoBalance();
}

/* ── Gráfico de línea: Balance ─────────────── */
function actualizarGraficoBalance() {
  const modo = (document.getElementById('balanceModo') || {}).value || 'dias';
  const historial = Storage.getHistorial();
  const hoy = new Date();
  let labels = [], values = [];

  if (modo === 'dias') {
    for (let d = 29; d >= 0; d--) {
      const dia = new Date(hoy);
      dia.setDate(hoy.getDate() - d);
      const str = dia.toISOString().split('T')[0];
      labels.push(str.slice(5));
      let net = 0;
      for (const item of historial) {
        if (item.fecha !== str) continue;
        if (item.tipo === 'ingreso') net += Number(item.monto);
        if (item.tipo === 'gasto')   net -= Number(item.monto);
      }
      values.push(net);
    }

  } else if (modo === 'meses') {
    for (let m = 11; m >= 0; m--) {
      const fecha  = new Date(hoy.getFullYear(), hoy.getMonth() - m, 1);
      const prefix = `${fecha.getFullYear()}-${String(fecha.getMonth() + 1).padStart(2, '0')}`;
      labels.push(_MESES[fecha.getMonth()].slice(0, 3) + ' ' + String(fecha.getFullYear()).slice(2));
      let net = 0;
      for (const item of historial) {
        if (!item.fecha || !item.fecha.startsWith(prefix)) continue;
        if (item.tipo === 'ingreso') net += Number(item.monto);
        if (item.tipo === 'gasto')   net -= Number(item.monto);
      }
      values.push(net);

    }
  } else if (modo === 'rango') {
    const desde = Number((document.getElementById('balanceMesDesde') || {}).value ?? 0);
    const hasta = Number((document.getElementById('balanceMesHasta') || {}).value ?? 11);
    const año   = hoy.getFullYear();
    const start = Math.min(desde, hasta), end = Math.max(desde, hasta);
    for (let m = start; m <= end; m++) {
      const prefix = `${año}-${String(m + 1).padStart(2, '0')}`;
      labels.push(_MESES[m]);
      let net = 0;
      for (const item of historial) {
        if (!item.fecha || !item.fecha.startsWith(prefix)) continue;
        if (item.tipo === 'ingreso') net += Number(item.monto);
        if (item.tipo === 'gasto')   net -= Number(item.monto);
      }
      values.push(net);
    }
  }

  // Acumular balance
  for (let i = 1; i < values.length; i++) values[i] += values[i - 1];

  _dibujarLinea(labels, values);
}

/* ── Canvas: línea de balance ──────────────── */
function _dibujarLinea(labels, values) {
  const canvas = document.getElementById('chartBalance');
  if (!canvas) return;
  canvas.width  = canvas.offsetWidth || 700;
  canvas.height = window.innerWidth < 778 ? 190 : 240;
  const ctx = canvas.getContext('2d');
  const W = canvas.width, H = canvas.height;

  ctx.clearRect(0, 0, W, H);

  const pad  = { top: 28, right: 24, bottom: 48, left: 76 };
  const cW   = W - pad.left - pad.right;
  const cH   = H - pad.top  - pad.bottom;
  const n    = values.length;

  if (n === 0) {
    ctx.fillStyle = '#aaa';
    ctx.font = '14px Arial';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('Sin datos en el período seleccionado', W / 2, H / 2);
    return;
  }

  const minV  = Math.min(...values, 0);
  const maxV  = Math.max(...values, 0);
  const range = maxV - minV || 1;
  const toX   = i => pad.left + (n === 1 ? cW / 2 : (i / (n - 1)) * cW);
  const toY   = v => pad.top  + cH - ((v - minV) / range) * cH;

  const body    = document.body;
  const isDark  = body.classList.contains('oscuro');
  let lineColor = '#0b6623';
  if (body.classList.contains('calido'))   lineColor = '#c2410c';
  if (body.classList.contains('invierno')) lineColor = '#1e3a8a';

  const gridCol  = isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.05)';
  const textCol  = isDark ? '#777' : '#999';
  const bgSep    = isDark ? '#1e1e1e' : '#fff';

  // Grid y etiquetas Y
  ctx.font = '11px Arial';
  ctx.textAlign = 'right';
  ctx.textBaseline = 'middle';
  const steps = 5;
  for (let i = 0; i <= steps; i++) {
    const v = minV + (range / steps) * i;
    const y = toY(v);
    ctx.strokeStyle = gridCol;
    ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(pad.left, y); ctx.lineTo(pad.left + cW, y); ctx.stroke();
    ctx.fillStyle = textCol;
    ctx.fillText('₡' + _fmtN(v), pad.left - 6, y);
  }

  // Línea cero si hay negativos
  if (minV < 0 && maxV > 0) {
    const zy = toY(0);
    ctx.strokeStyle = isDark ? 'rgba(255,255,255,0.2)' : 'rgba(0,0,0,0.15)';
    ctx.lineWidth = 1;
    ctx.setLineDash([5, 4]);
    ctx.beginPath(); ctx.moveTo(pad.left, zy); ctx.lineTo(pad.left + cW, zy); ctx.stroke();
    ctx.setLineDash([]);
  }

  // Área rellena bajo la línea
  ctx.beginPath();
  ctx.moveTo(toX(0), toY(0));
  for (let i = 0; i < n; i++) ctx.lineTo(toX(i), toY(values[i]));
  ctx.lineTo(toX(n - 1), toY(0));
  ctx.closePath();
  ctx.fillStyle = lineColor + '28';
  ctx.fill();

  // Línea principal
  ctx.beginPath();
  for (let i = 0; i < n; i++) {
    if (i === 0) ctx.moveTo(toX(i), toY(values[i]));
    else         ctx.lineTo(toX(i), toY(values[i]));
  }
  ctx.strokeStyle = lineColor;
  ctx.lineWidth   = 2.5;
  ctx.lineJoin    = 'round';
  ctx.lineCap     = 'round';
  ctx.stroke();

  // Puntos
  for (let i = 0; i < n; i++) {
    ctx.beginPath();
    ctx.arc(toX(i), toY(values[i]), 4, 0, Math.PI * 2);
    ctx.fillStyle   = lineColor;
    ctx.fill();
    ctx.strokeStyle = bgSep;
    ctx.lineWidth   = 2;
    ctx.stroke();
  }

  // Etiquetas X
  ctx.fillStyle     = textCol;
  ctx.textAlign     = 'center';
  ctx.textBaseline  = 'top';
  const maxL = Math.floor(cW / 52);
  const step = Math.max(1, Math.ceil(n / maxL));
  for (let i = 0; i < n; i += step) {
    ctx.fillText(labels[i], toX(i), pad.top + cH + 10);
  }
}

function _fmtN(v) {
  const a = Math.abs(Math.round(v));
  const s = v < 0 ? '-' : '';
  if (a >= 1000000) return s + (a / 1000000).toFixed(1) + 'M';
  if (a >= 1000)    return s + (a / 1000).toFixed(0)    + 'k';
  return s + a;
}

/* ── Redibujar al cambiar tamaño de ventana ── */
window.addEventListener('resize', () => {
  if (document.getElementById('chartBalance')) actualizarGraficoBalance();
});
