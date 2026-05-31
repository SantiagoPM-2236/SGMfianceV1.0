let ingresos = 0;
let gastos = 0;
let historial = [];

window.onload = function(){

  ingresos = Number(localStorage.getItem("ingresos")) || 0;
  gastos = Number(localStorage.getItem("gastos")) || 0;

  const temaGuardado = localStorage.getItem("tema") || "claro";
  aplicarTema(temaGuardado);

  document.getElementById("vista-dashboard").style.display = "block";

  actualizarBalance();
};

function resetear(){

  ingresos = 0;
  gastos = 0;

  localStorage.setItem("ingresos", 0);
  localStorage.setItem("gastos",0);

  actualizarBalance();
}

function mostrar(section){

  document.getElementById("vista-dashboard").style.display = "none";
  document.getElementById("vista-ingresos").style.display = "none";
  document.getElementById("vista-gastos").style.display = "none";
  document.getElementById("vista-info").style.display = "none";
  document.getElementById("vista-historial").style.display = "none";

  if(section === "dashboard"){
    document.getElementById("vista-dashboard").style.display = "block";
  }

  if(section === "ingresos"){
    document.getElementById("vista-ingresos").style.display = "block";
  }

  if(section === "gastos"){
    document.getElementById("vista-gastos").style.display = "block";
  }

  if(section === "info"){
    document.getElementById("vista-info").style.display = "block";
  }
  if(section === "historial"){
    document.getElementById("vista-historial").style.display = "block";
  }
}

function agregarIngreso(){
  let input = document.getElementById("ingresoInput");

  let valor = Number(input.value);
    
  historial.push({tipo:"ingreso",monto:valor});

  if(valor <= 0 || isNaN(valor)) return;

  ingresos += valor;

  localStorage.setItem("ingresos", ingresos);

  input.value = "";

  actualizarBalance();
  actualizarHistorial();
}

function agregarGasto(){
  
  let input = document.getElementById("gastoInput");

  let valor = Number(input.value);

  historial.push({tipo: "gasto", monto : valor});

  if(valor <= 0 || isNaN(valor)) return;

  gastos += valor;

  localStorage.setItem("gastos", gastos);

  input.value = "";

  actualizarBalance();
  actualizarHistorial();
}

function actualizarBalance(){

  let balance = ingresos - gastos;

  document.getElementById("balance").innerText = "$" + balance;

  document.getElementById("totalIngresos").innerText = "$" + ingresos;

  document.getElementById("totalGastos").innerText = "$" + gastos;

  let total = ingresos + gastos;

  document.getElementById("barraIngresos").style.width =
    (total === 0 ? 0 : (ingresos / total) * 100) + "%";

  document.getElementById("barraGastos").style.width =
    (total === 0 ? 0 : (gastos / total) * 100) + "%";
}

function aplicarTema(modo){
  document.body.className = modo;
  localStorage.setItem("tema", modo);

  const moon = document.getElementById("icon-moon");
  const sun  = document.getElementById("icon-sun");

  if(modo === "oscuro"){
    moon.style.display = "none";
    sun.style.display  = "block";
  } else {
    moon.style.display = "block";
    sun.style.display  = "none";
  }
}

function toggleTema(){
  const esOscuro = document.body.classList.contains("oscuro");
  aplicarTema(esOscuro ? "claro" : "oscuro");
}

function cambiarTema(modo){ aplicarTema(modo); }
 function actualizarHistorial(){
    let lista = document.getElementById("listaHistorial");
    lista.innerHTML = "";
    for(let item of historial){
      let li = document.createElement("li");
      if(item.tipo === "ingreso"){
        li.innerText = "+ $" + item.monto;
        li.style.color ="green";
      }
      if(item.tipo === "gasto"){
        li.innerText = "- $" + item.monto;
        li.style.color = "red";
      }
      lista.appendChild(li);
    }
  }
