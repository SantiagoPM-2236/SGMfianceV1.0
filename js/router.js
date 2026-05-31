// Requiere un servidor local (ej: Live Server de VS Code) para que fetch funcione.
const Router = {
  async mostrar(seccion) {
    try {
      const res = await fetch('views/' + seccion + '.html');
      if (!res.ok) throw new Error('HTTP ' + res.status);
      document.getElementById('app').innerHTML = await res.text();
    } catch (e) {
      console.error('No se pudo cargar la vista:', seccion, e);
    }

    if (seccion === 'dashboard') actualizarBalance();
    if (seccion === 'historial') { renderHistorial(); renderHistorialGastos(); renderCorrecciones(); }
    if (seccion === 'ingresos')  { actualizarVistaCuenta(); renderMovimientos(); }
    if (seccion === 'gastos')    { actualizarVistaCuenta(); renderGastos(); }
  }
};

function mostrar(seccion) {
  Router.mostrar(seccion);
}
