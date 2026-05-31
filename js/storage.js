const Storage = {
  getIngresos()     { return Number(localStorage.getItem('ingresos')) || 0; },
  setIngresos(val)  { localStorage.setItem('ingresos', val); },

  getGastos()       { return Number(localStorage.getItem('gastos')) || 0; },
  setGastos(val)    { localStorage.setItem('gastos', val); },

  getCuentaAhorro()        { return Number(localStorage.getItem('cuentaAhorro'))   || 0; },
  setCuentaAhorro(val)     { localStorage.setItem('cuentaAhorro', val); },

  getCuentaColones()       { return Number(localStorage.getItem('cuentaColones'))  || 0; },
  setCuentaColones(val)    { localStorage.setItem('cuentaColones', val); },

  getBilletera()           { return Number(localStorage.getItem('billetera'))      || 0; },
  setBilletera(val)        { localStorage.setItem('billetera', val); },

  getHistorial()           { return JSON.parse(localStorage.getItem('historial')    || '[]'); },
  setHistorial(arr)        { localStorage.setItem('historial',    JSON.stringify(arr)); },

  getCorrecciones()        { return JSON.parse(localStorage.getItem('correcciones') || '[]'); },
  setCorrecciones(arr)     { localStorage.setItem('correcciones', JSON.stringify(arr)); },

  reset() {
    localStorage.setItem('ingresos',      0);
    localStorage.setItem('gastos',        0);
    localStorage.setItem('cuentaAhorro',  0);
    localStorage.setItem('cuentaColones', 0);
    localStorage.setItem('billetera',     0);
    localStorage.setItem('historial',     '[]');
    localStorage.setItem('correcciones',  '[]');
  }
};
