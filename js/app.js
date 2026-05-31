function depositar() {
  const monto   = Number(document.getElementById('depositoMonto').value);
  const fecha   = document.getElementById('depositoFecha').value;
  const origen  = document.getElementById('depositoOrigen').value.trim();
  const destino = document.getElementById('depositoDestino').value;
  if (monto <= 0 || isNaN(monto)) return;

  if (destino === 'ahorro') {
    Storage.setCuentaAhorro(Storage.getCuentaAhorro() + monto);
  } else {
    Storage.setCuentaColones(Storage.getCuentaColones() + monto);
  }
  Storage.setIngresos(Storage.getIngresos() + monto);

  const historial = Storage.getHistorial();
  const label = destino === 'ahorro' ? 'Cuenta Ahorro' : 'Cuenta Colones';
  historial.push({ tipo: 'ingreso', monto, fecha, origen, destino: label });
  Storage.setHistorial(historial);

  document.getElementById('depositoMonto').value  = '';
  document.getElementById('depositoOrigen').value = '';
  actualizarVistaCuenta();
  renderMovimientos();
}

function retirarABilletera() {
  const monto  = Number(document.getElementById('retiroMonto').value);
  const fecha  = document.getElementById('retiroFecha').value;
  const origen = document.getElementById('retiroOrigen').value;
  const error  = document.getElementById('retiroError');
  if (monto <= 0 || isNaN(monto)) return;

  const saldo = origen === 'ahorro' ? Storage.getCuentaAhorro() : Storage.getCuentaColones();
  const label = origen === 'ahorro' ? 'Cuenta Ahorro' : 'Cuenta Colones';

  if (monto > saldo) {
    error.innerText = 'Saldo insuficiente en ' + label;
    return;
  }

  error.innerText = '';
  if (origen === 'ahorro') {
    Storage.setCuentaAhorro(Storage.getCuentaAhorro() - monto);
  } else {
    Storage.setCuentaColones(Storage.getCuentaColones() - monto);
  }
  Storage.setBilletera(Storage.getBilletera() + monto);

  const historial = Storage.getHistorial();
  historial.push({ tipo: 'retiro', monto, fecha, origen: label });
  Storage.setHistorial(historial);

  document.getElementById('retiroMonto').value = '';
  actualizarVistaCuenta();
}

function devolverACuenta() {
  const monto   = Number(document.getElementById('devolucionMonto').value);
  const fecha   = document.getElementById('devolucionFecha').value;
  const destino = document.getElementById('devolucionDestino').value;
  const error   = document.getElementById('devolucionError');
  if (monto <= 0 || isNaN(monto)) return;

  if (monto > Storage.getBilletera()) {
    error.innerText = 'Saldo insuficiente en Billetera';
    return;
  }

  error.innerText = '';
  Storage.setBilletera(Storage.getBilletera() - monto);
  const label = destino === 'ahorro' ? 'Cuenta Ahorro' : 'Cuenta Colones';
  if (destino === 'ahorro') {
    Storage.setCuentaAhorro(Storage.getCuentaAhorro() + monto);
  } else {
    Storage.setCuentaColones(Storage.getCuentaColones() + monto);
  }

  const historial = Storage.getHistorial();
  historial.push({ tipo: 'devolucion', monto, fecha, destino: label });
  Storage.setHistorial(historial);

  document.getElementById('devolucionMonto').value = '';
  actualizarVistaCuenta();
}

function actualizarVistaCuenta() {
  const elAhorro    = document.getElementById('cuentaAhorroTotal');
  const elColones   = document.getElementById('cuentaColonesTotal');
  const elBilletera = document.getElementById('billeteraTotal');

  if (elAhorro)    elAhorro.innerText    = '₡' + Storage.getCuentaAhorro().toLocaleString('es-CR');
  if (elColones)   elColones.innerText   = '₡' + Storage.getCuentaColones().toLocaleString('es-CR');
  if (elBilletera) elBilletera.innerText = '₡' + Storage.getBilletera().toLocaleString('es-CR');

  const hoy = new Date().toISOString().split('T')[0];
  ['depositoFecha', 'retiroFecha', 'devolucionFecha', 'gastoFecha'].forEach(id => {
    const el = document.getElementById(id);
    if (el && !el.value) el.value = hoy;
  });
}

function renderMovimientos() {
  const lista = document.getElementById('listaMovimientos');
  if (!lista) return;

  const historial = Storage.getHistorial();
  lista.innerHTML = '';

  const depositos = historial
    .map((item, index) => ({ ...item, _index: index }))
    .filter(item => item.tipo === 'ingreso');

  if (depositos.length === 0) {
    lista.innerHTML = '<li class="movimiento-vacio">No hay depósitos registrados</li>';
    return;
  }

  for (const item of depositos) {
    const li = document.createElement('li');
    li.className = 'movimiento-item';
    const detalle = [item.destino, item.origen, item.fecha].filter(Boolean).join(' · ');
    li.innerHTML = `
      <div class="movimiento-info">
        <span class="movimiento-monto">₡${Number(item.monto).toLocaleString('es-CR')}</span>
        <span class="movimiento-detalle">${detalle}</span>
      </div>
      <button class="btn-eliminar" onclick="eliminarDeposito(${item._index})">Eliminar</button>
    `;
    lista.appendChild(li);
  }
}

let _pendingDelete = null;

function abrirModalMotivo(tipo, index) {
  _pendingDelete = { tipo, index };
  document.getElementById('motivoTexto').value = '';
  document.getElementById('motivoError').innerText = '';
  document.getElementById('modal-motivo').style.display = 'flex';
}

function cerrarModalMotivo() {
  _pendingDelete = null;
  document.getElementById('modal-motivo').style.display = 'none';
}

function confirmarEliminacion() {
  const motivo = document.getElementById('motivoTexto').value.trim();
  if (!motivo) {
    document.getElementById('motivoError').innerText = 'Debe ingresar un motivo';
    return;
  }
  if (!_pendingDelete) return;

  const { tipo, index } = _pendingDelete;
  cerrarModalMotivo();

  if (tipo === 'deposito') _ejecutarEliminarDeposito(index, motivo);
  if (tipo === 'gasto')    _ejecutarEliminarGasto(index, motivo);
}

function eliminarDeposito(index) {
  abrirModalMotivo('deposito', index);
}

function _ejecutarEliminarDeposito(index, motivo) {
  const historial = Storage.getHistorial();
  const item = historial[index];
  if (!item || item.tipo !== 'ingreso') return;

  const monto = Number(item.monto);
  if (item.destino === 'Cuenta Ahorro') {
    Storage.setCuentaAhorro(Math.max(0, Storage.getCuentaAhorro() - monto));
  } else {
    Storage.setCuentaColones(Math.max(0, Storage.getCuentaColones() - monto));
  }
  Storage.setIngresos(Math.max(0, Storage.getIngresos() - monto));

  historial.splice(index, 1);
  Storage.setHistorial(historial);

  const correcciones = Storage.getCorrecciones();
  correcciones.push({ monto, fecha: item.fecha, tipoLabel: 'Depósito eliminado', motivo });
  Storage.setCorrecciones(correcciones);

  actualizarVistaCuenta();
  renderMovimientos();
}

function agregarIngreso() {}

function toggleGastoOtros() {
  const tipo  = document.getElementById('gastoTipo').value;
  const group = document.getElementById('gastoOtrosGroup');
  if (group) group.style.display = tipo === 'otros' ? 'flex' : 'none';
}

function agregarGasto() {
  const monto = Number(document.getElementById('gastoMonto').value);
  const fecha = document.getElementById('gastoFecha').value;
  const tipo  = document.getElementById('gastoTipo').value;
  const error = document.getElementById('gastoError');

  const etiquetas = { supermercado: 'Supermercado', combustible: 'Combustible', servicios: 'Servicios', salud: 'Salud' };
  let categoria;
  if (tipo === 'otros') {
    const desc = document.getElementById('gastoOtrosDesc').value.trim();
    categoria = desc || 'Otros';
  } else {
    categoria = etiquetas[tipo];
  }

  if (monto <= 0 || isNaN(monto)) return;

  if (monto > Storage.getBilletera()) {
    error.innerText = 'Saldo insuficiente en Billetera';
    return;
  }

  error.innerText = '';
  Storage.setBilletera(Storage.getBilletera() - monto);
  Storage.setGastos(Storage.getGastos() + monto);

  const historial = Storage.getHistorial();
  historial.push({ tipo: 'gasto', monto, fecha, categoria });
  Storage.setHistorial(historial);

  document.getElementById('gastoMonto').value = '';
  if (tipo === 'otros') document.getElementById('gastoOtrosDesc').value = '';
  actualizarVistaCuenta();
  renderGastos();
}

function renderGastos() {
  const lista = document.getElementById('listaGastos');
  if (!lista) return;

  const historial = Storage.getHistorial();
  lista.innerHTML = '';

  const gastos = historial
    .map((item, index) => ({ ...item, _index: index }))
    .filter(item => item.tipo === 'gasto');

  if (gastos.length === 0) {
    lista.innerHTML = '<li class="movimiento-vacio">No hay gastos registrados</li>';
    return;
  }

  for (const item of gastos) {
    const li = document.createElement('li');
    li.className = 'movimiento-item';
    const detalle = [item.categoria, item.fecha].filter(Boolean).join(' · ');
    li.innerHTML = `
      <div class="movimiento-info">
        <span class="movimiento-monto movimiento-monto-gasto">₡${Number(item.monto).toLocaleString('es-CR')}</span>
        <span class="movimiento-detalle">${detalle}</span>
      </div>
      <button class="btn-eliminar" onclick="eliminarGasto(${item._index})">Eliminar</button>
    `;
    lista.appendChild(li);
  }
}

function eliminarGasto(index) {
  abrirModalMotivo('gasto', index);
}

function _ejecutarEliminarGasto(index, motivo) {
  const historial = Storage.getHistorial();
  const item = historial[index];
  if (!item || item.tipo !== 'gasto') return;

  const monto = Number(item.monto);
  Storage.setBilletera(Storage.getBilletera() + monto);
  Storage.setGastos(Math.max(0, Storage.getGastos() - monto));

  historial.splice(index, 1);
  Storage.setHistorial(historial);

  const correcciones = Storage.getCorrecciones();
  correcciones.push({ monto, fecha: item.fecha, tipoLabel: `Gasto eliminado (${item.categoria || 'Otros'})`, motivo });
  Storage.setCorrecciones(correcciones);

  actualizarVistaCuenta();
  renderGastos();
}

function resetear() {
  document.getElementById('modal-reset').style.display = 'flex';
}

function cerrarModal() {
  document.getElementById('modal-reset').style.display = 'none';
}

function confirmarReset() {
  Storage.reset();
  cerrarModal();
  Router.mostrar('dashboard');
}

window.addEventListener('DOMContentLoaded', () => {
  aplicarTema(localStorage.getItem('paleta') || 'normal', localStorage.getItem('modo') || 'claro');
  Router.mostrar('dashboard');
});
