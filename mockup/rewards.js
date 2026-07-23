const usuario = JSON.parse(

localStorage.getItem(
"greenoil_user"

));

if(!usuario.canjes){

usuario.canjes=[];

}

const puntosTexto =
document.getElementById(
"misPuntos"
);

if(puntosTexto){

puntosTexto.textContent =
usuario.puntos + " puntos";

}

function canjear(costo,nombre){

if(usuario.puntos < costo){

alert(
"No tienes suficientes puntos"
);

return;

}

usuario.puntos -= costo;

usuario.canjes.push({

fecha:new Date()
.toLocaleDateString(),

nombre:nombre,

puntos:costo

});

localStorage.setItem(

"greenoil_user",

JSON.stringify(usuario)

);

cargarCanjes();

location.reload();

}

function cargarCanjes(){

const tabla=
document.getElementById(
"tablaCanjes"
);

if(!tabla) return;

tabla.innerHTML="";

usuario.canjes
.slice()
.reverse()
.forEach(canje=>{

const fila=
document.createElement("tr");

fila.innerHTML=`

<td>${canje.fecha}</td>
<td>${canje.nombre}</td>
<td>${canje.puntos}</td>

`;

tabla.appendChild(fila);

});

}

cargarCanjes();
