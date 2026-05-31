const _etiquetasHistorial = {
  ingreso:    { prefijo: '+ ₡', color: '#0b6623', label: 'Depósito'   },
  retiro:     { prefijo: '↓ ₡', color: '#e65100', label: 'Retiro'     },
  devolucion: { prefijo: '↩ ₡', color: '#1565c0', label: 'Devolución' },
  gasto:      { prefijo: '- ₡', color: '#c62828', label: 'Gasto'      }
};

function _enRango(fecha, desde, hasta) {
  if (!fecha) return false;
  if (desde && fecha < desde) return false;
  if (hasta && fecha > hasta) return false;
  return true;
}

function _getRango() {
  const desde = (document.getElementById('filtroDesde') || {}).value || null;
  const hasta = (document.getElementById('filtroHasta') || {}).value || null;
  return { desde, hasta };
}

function _renderLista(listaId, registros, vaciMsg) {
  const lista = document.getElementById(listaId);
  if (!lista) return;
  lista.innerHTML = '';
  if (registros.length === 0) {
    lista.innerHTML = `<li class="movimiento-vacio">${vaciMsg}</li>`;
    return;
  }
  for (const item of registros) {
    const conf   = _etiquetasHistorial[item.tipo] || { prefijo: '₡', color: '#333', label: item.tipo };
    const partes = [conf.label, item.categoria || item.origen || item.destino, item.fecha].filter(Boolean);
    const li     = document.createElement('li');
    li.className = 'movimiento-item';
    li.innerHTML = `
      <div class="movimiento-info">
        <span class="movimiento-monto" style="color:${conf.color};">${conf.prefijo}${Number(item.monto).toLocaleString('es-CR')}</span>
        <span class="movimiento-detalle">${partes.join(' · ')}</span>
      </div>`;
    lista.appendChild(li);
  }
}

function _renderCorreccionesLista(listaId, correcciones, vaciMsg) {
  const lista = document.getElementById(listaId);
  if (!lista) return;
  lista.innerHTML = '';
  if (correcciones.length === 0) {
    lista.innerHTML = `<li class="movimiento-vacio">${vaciMsg}</li>`;
    return;
  }
  for (const item of correcciones) {
    const li = document.createElement('li');
    li.className = 'movimiento-item';
    const partes = [item.tipoLabel, item.fecha, item.motivo].filter(Boolean);
    li.innerHTML = `
      <div class="movimiento-info">
        <span class="movimiento-monto movimiento-monto-correccion">- ₡${Number(item.monto).toLocaleString('es-CR')}</span>
        <span class="movimiento-detalle">${partes.join(' · ')}</span>
      </div>`;
    lista.appendChild(li);
  }
}

function renderHistorial() {
  const { desde, hasta } = _getRango();
  const hayFiltro = desde || hasta;

  let registros = Storage.getHistorial()
    .filter(item => ['ingreso', 'retiro', 'devolucion'].includes(item.tipo));

  if (hayFiltro) {
    registros = registros.filter(item => _enRango(item.fecha, desde, hasta));
  }

  _renderLista('listaHistorialIngresos', registros, 'No hay movimientos de ingresos');
}

function renderHistorialGastos() {
  const { desde, hasta } = _getRango();
  const hayFiltro = desde || hasta;

  let registros = Storage.getHistorial()
    .filter(item => item.tipo === 'gasto');

  if (hayFiltro) {
    registros = registros.filter(item => _enRango(item.fecha, desde, hasta));
  }

  _renderLista('listaHistorialGastos', registros, 'No hay gastos registrados');
}

function renderCorreccionesIngresos() {
  const correcciones = Storage.getCorrecciones()
    .filter(item => item.tipoLabel && item.tipoLabel.startsWith('Depósito'));
  _renderCorreccionesLista('listaCorreccionesIngresos', correcciones, 'No hay correcciones de ingresos');
}

function renderCorreccionesGastos() {
  const correcciones = Storage.getCorrecciones()
    .filter(item => item.tipoLabel && item.tipoLabel.startsWith('Gasto'));
  _renderCorreccionesLista('listaCorreccionesGastos', correcciones, 'No hay correcciones de gastos');
}

function renderCorrecciones() {
  renderCorreccionesIngresos();
  renderCorreccionesGastos();
}

function aplicarFiltroHistorial() {
  renderHistorial();
  renderHistorialGastos();
  renderCorrecciones();
}

function limpiarFiltroHistorial() {
  const desde = document.getElementById('filtroDesde');
  const hasta = document.getElementById('filtroHasta');
  if (desde) desde.value = '';
  if (hasta) hasta.value = '';
  aplicarFiltroHistorial();
}
