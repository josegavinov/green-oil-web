const usuarioMunicipio = JSON.parse(

localStorage.getItem(
"greenoil_user"
)

);

function cargarMunicipio(){

if(!usuarioMunicipio) return;

document.getElementById(
"totalLitros"
).textContent =

usuarioMunicipio.litros;

document.getElementById(
"totalPuntos"
).textContent =

usuarioMunicipio.puntos;

document.getElementById(
"totalCO2"
).textContent =

(usuarioMunicipio.litros * 2.5)
.toFixed(1) + " kg";

const tabla = document.getElementById(
"tablaRestaurantes"
);

tabla.innerHTML = `

<tr>

<td>${usuarioMunicipio.nombre}</td>

<td>${usuarioMunicipio.litros}</td>

<td>${usuarioMunicipio.puntos}</td>

<td>${usuarioMunicipio.nivel}</td>

</tr>

`;

}

function crearGraficoMunicipio(){

const canvas =
document.getElementById(
"graficoMunicipio"
);

if(!canvas) return;

new Chart(canvas,{

type:"line",

data:{

labels:[
"Ene",
"Feb",
"Mar",
"Abr",
"May",
"Jun",
"Jul"
],

datasets:[{

label:"Litros recolectados",

data:[
20,
35,
45,
60,
80,
95,
usuarioMunicipio.litros
],

fill:false,

tension:0.4

}]

},

options:{

responsive:true,

maintainAspectRatio:false

}

});

}

window.addEventListener(

"load",

()=>{

cargarMunicipio();

crearGraficoMunicipio();

}

);