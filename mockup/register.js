const form =
document.getElementById("registerForm");

if(form){

form.addEventListener(

"submit",

function(e){

e.preventDefault();

const usuario={

nombre:
document.getElementById("nombre").value,

email:
document.getElementById("email").value,

telefono:
document.getElementById("telefono").value,

direccion:
document.getElementById("direccion").value,

puntos:0,

litros:0,

nivel:"Bronce",

historial:[]
};

localStorage.setItem(

"greenoil_user",

JSON.stringify(usuario)

);

alert("Cuenta creada correctamente");

window.location.href="login.html";

}

);

}