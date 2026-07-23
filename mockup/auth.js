
/*==================================================
            GREENOIL AUTH
===================================================*/

const STORAGE_KEY = "greenoil_user";

/*==================================================
            UTILIDADES
===================================================*/

function obtenerUsuario() {

    const data = localStorage.getItem(STORAGE_KEY);

    if (!data) return null;

    try {

        return JSON.parse(data);

    } catch {

        return null;

    }

}

function guardarUsuario(usuario) {

    localStorage.setItem(

        STORAGE_KEY,

        JSON.stringify(usuario)

    );

}

/*==================================================
            LOGIN
===================================================*/

const formulario = document.getElementById("loginForm");

if (formulario) {

    formulario.addEventListener("submit", iniciarSesion);

}

function iniciarSesion(e) {

    e.preventDefault();

    const email = document
        .getElementById("email")
        .value
        .trim();

    const password = document
        .getElementById("password")
        .value
        .trim();

    if (!validarEmail(email)) {

        alert("Ingrese un correo válido.");

        return;

    }

    if (password.length < 6) {

        alert("La contraseña debe tener al menos 6 caracteres.");

        return;

    }

    let usuario = obtenerUsuario();

    if (!usuario) {

        usuario = {

            nombre: "Restaurante Demo",

            email: email,

            telefono: "",

            direccion: "",

            puntos: 0,

            litros: 0,

            nivel: "Bronce",

            historial: []

        };

        guardarUsuario(usuario);

    }

    localStorage.setItem(
    "greenoil_logged",
    "true"
    );

    console.log(
    "GUARDADO:",
    localStorage.getItem("greenoil_logged")
    );

    mostrarMensaje(

        "Inicio de sesión exitoso",

        "success"

    );

    setTimeout(() => {

        window.location.href = "dashboard.html";

    }, 1200);

}
/*==================================================
            VALIDACIONES
===================================================*/

function validarEmail(email){

    const expresion =

    /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    return expresion.test(email);

}

function validarPassword(password){

    return password.length >= 6;

}

/*==================================================
            RECORDAR USUARIO
===================================================*/

const recordar = document.querySelector(

    '.remember input[type="checkbox"]'

);

if(recordar){

    recordar.addEventListener("change",()=>{

        localStorage.setItem(

            "greenoil_remember",

            recordar.checked

        );

    });

}

window.addEventListener("load",()=>{

    if(localStorage.getItem("greenoil_remember")=="true"){

        if(recordar){

            recordar.checked=true;

        }

        const usuario=obtenerUsuario();

        if(usuario){

            const email=document.getElementById("email");

            if(email){

                email.value=usuario.email;

            }

        }

    }

});

/*==================================================
            MOSTRAR MENSAJES
===================================================*/

function mostrarMensaje(texto,tipo){

    let mensaje=document.createElement("div");

    mensaje.className="mensaje "+tipo;

    mensaje.innerHTML=texto;

    document.body.appendChild(mensaje);

    setTimeout(()=>{

        mensaje.classList.add("visible");

    },100);

    setTimeout(()=>{

        mensaje.classList.remove("visible");

    },2500);

    setTimeout(()=>{

        mensaje.remove();

    },3000);

}

/*==================================================
            CERRAR SESIÓN
===================================================*/

function cerrarSesion(){

    localStorage.removeItem("greenoil_logged");

    window.location.href="login.html";

}

/*==================================================
            PROTEGER PÁGINAS
===================================================*/

function verificarSesion(){

    const login=

    localStorage.getItem("greenoil_logged");

    if(login!=="true"){

        window.location.href="login.html";

    }

}
/*==================================================
            MOSTRAR / OCULTAR CONTRASEÑA
===================================================*/

function crearBotonPassword(){

    const password=document.getElementById("password");

    if(!password) return;

    const grupo=password.parentElement;

    grupo.style.position="relative";

    const boton=document.createElement("span");

    boton.innerHTML="👁";

    boton.style.position="absolute";

    boton.style.right="18px";

    boton.style.top="50px";

    boton.style.cursor="pointer";

    boton.style.fontSize="18px";

    boton.style.userSelect="none";

    boton.onclick=()=>{

        if(password.type==="password"){

            password.type="text";

            boton.innerHTML="🙈";

        }else{

            password.type="password";

            boton.innerHTML="👁";

        }

    };

    grupo.appendChild(boton);

}

/*==================================================
            TEMPORIZADOR DE SESIÓN
===================================================*/

let tiempoInactividad=0;

function iniciarTemporizador(){

    setInterval(()=>{

        if(localStorage.getItem("greenoil_logged")!=="true") return;

        tiempoInactividad++;

        if(tiempoInactividad>=30){

            alert("La sesión expiró por inactividad.");

            cerrarSesion();

        }

    },60000);

}

function reiniciarTemporizador(){

    tiempoInactividad=0;

}

document.addEventListener("mousemove",reiniciarTemporizador);
document.addEventListener("keydown",reiniciarTemporizador);
document.addEventListener("click",reiniciarTemporizador);

/*==================================================
            ATAJOS
===================================================*/

document.addEventListener("keydown",(e)=>{

    if(e.key==="Enter"){

        const formulario=document.getElementById("loginForm");

        if(formulario){

            formulario.requestSubmit();

        }

    }

});

/*==================================================
            AUTOCOMPLETAR DEMO
===================================================*/

function cargarDemo(){

    const email=document.getElementById("email");

    const password=document.getElementById("password");

    if(!email || !password) return;

    email.value="demo@greenoil.ec";

    password.value="123456";

}

/*==================================================
            LIMPIAR FORMULARIO
===================================================*/

function limpiarFormulario(){

    const formulario=document.getElementById("loginForm");

    if(formulario){

        formulario.reset();

    }

}

/*==================================================
            INICIALIZACIÓN
===================================================*/

window.addEventListener("load",()=>{

    crearBotonPassword();

    iniciarTemporizador();

    console.log(
        "Sesion:",
        localStorage.getItem("greenoil_logged")
    );

});
