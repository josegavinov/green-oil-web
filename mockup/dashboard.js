/*==================================================
            DASHBOARD GREENOIL
==================================================*/

const USER_KEY = "greenoil_user";

let usuario = JSON.parse(
    localStorage.getItem(USER_KEY)
) || {

    nombre:"Restaurante Demo",
    puntos:0,
    litros:0,
    nivel:"Bronce",
    historial:[]
};

/*==================================================
CARGAR DATOS
==================================================*/

function cargarDashboard(){

    const nombre =
    document.getElementById("userName");

    const puntos =
    document.getElementById("userPoints");

    const litros =
    document.getElementById("litros");

    const nivel =
    document.getElementById("nivel");

    if(nombre){

        nombre.textContent =
        usuario.nombre;

    }

    if(puntos){

        puntos.textContent =
        usuario.puntos;

    }

    if(litros){

        litros.textContent =
        usuario.litros;

    }

    if(nivel){

        nivel.textContent =
        usuario.nivel;

    }

}

/*==================================================
GUARDAR
==================================================*/

function guardarUsuario(){

    localStorage.setItem(

        USER_KEY,

        JSON.stringify(usuario)

    );

}
/*==================================================
REGISTRAR ACEITE
==================================================*/

const formAceite =
document.getElementById("formAceite");

if(formAceite){

    formAceite.addEventListener(

        "submit",

        registrarAceite

    );

}

function registrarAceite(e){

    e.preventDefault();

    const litrosInput = document.getElementById(
        "cantidadLitros"
    );

    const fechaInput = document.getElementById(
        "fechaAceite"
    );

    const litrosRegistrados =
    Number(litrosInput.value);

    if(
        !litrosRegistrados ||
        litrosRegistrados <= 0
    ){

        mostrarNotificacion(
            "Ingrese una cantidad válida",
            "warning"
        );

        return;

    }

    const puntosGanados =
    litrosRegistrados * 10;

    usuario.litros +=
    litrosRegistrados;

    usuario.puntos +=
    puntosGanados;

    usuario.historial.push({

        fecha:
        fechaInput.value ||

        new Date()
        .toLocaleDateString(),

        litros:
        litrosRegistrados,

        puntos:
        puntosGanados,

        estado:
        "Registrado"

    });

    actualizarNivel();

    guardarUsuario();

    cargarDashboard();

    actualizarImpacto();

    cargarHistorial();

    actualizarMeta();

    mostrarNotificacion(

        `+${puntosGanados} puntos obtenidos`,

        "success"

    );

    formAceite.reset();

}

/*==================================================
NIVELES
==================================================*/

function actualizarNivel(){

    const puntos =
    usuario.puntos;

    if(puntos >= 10000){

        usuario.nivel =
        "Platino";

    }

    else if(puntos >= 5000){

        usuario.nivel =
        "Oro";

    }

    else if(puntos >= 2000){

        usuario.nivel =
        "Plata";

    }

    else{

        usuario.nivel =
        "Bronce";

    }

}

/*==================================================
CO2 E IMPACTO
==================================================*/

function actualizarImpacto(){

    const co2 =
    usuario.litros * 2.5;

    const agua =
    usuario.litros * 1000;

    const arboles =
    Math.floor(
        usuario.litros / 20
    );

    const co2Element =
    document.getElementById("co2");

    const co2Total =
    document.getElementById("co2Total");

    const aguaTotal =
    document.getElementById("aguaProtegida");

    const arbolesTotal =
    document.getElementById("arboles");

    if(co2Element){

        co2Element.textContent =
        `${co2} kg`;

    }

    if(co2Total){

        co2Total.textContent =
        `${co2} kg`;

    }

    if(aguaTotal){

        aguaTotal.textContent =
        `${agua.toLocaleString()} L`;

    }

    if(arbolesTotal){

        arbolesTotal.textContent =
        arboles;

    }

}
/*==================================================
HISTORIAL
==================================================*/

function cargarHistorial(){

    const tabla =
    document.getElementById(
        "tablaHistorial"
    );

    if(!tabla) return;

    tabla.innerHTML = "";

    const historial =
    usuario.historial || [];

    historial
    .slice()
    .reverse()
    .forEach(item=>{

        const fila =
        document.createElement("tr");

        fila.innerHTML = `

            <td>${item.fecha}</td>

            <td>${item.litros} L</td>

            <td>${item.puntos}</td>

            <td>${item.estado}</td>

        `;

        tabla.appendChild(fila);

    });

}

/*==================================================
META MENSUAL
==================================================*/

function actualizarMeta(){

    const meta = 100;

    const progreso =

    Math.min(

        (usuario.litros / meta) * 100,

        100

    );

    const porcentaje =
    document.getElementById(
        "porcentajeMeta"
    );

    const metaLitros =
    document.getElementById(
        "metaLitros"
    );

    if(porcentaje){

        porcentaje.textContent =

        `${Math.round(progreso)}%`;

    }

    if(metaLitros){

        metaLitros.textContent =

        `${usuario.litros} / ${meta} L`;

    }

    const circulo =
    document.querySelector(
        ".circle-progress"
    );

    if(circulo){

        const grados =

        progreso * 3.6;

        circulo.style.background =

        `conic-gradient(
            #22c55e ${grados}deg,
            #e2e8f0 ${grados}deg
        )`;

    }

}

/*==================================================
RANKING
==================================================*/

function actualizarRanking(){

    const nombre =
    document.getElementById(
        "rankingUsuario"
    );

    const puntos =
    document.getElementById(
        "rankingPuntos"
    );

    if(nombre){

        nombre.textContent =
        usuario.nombre;

    }

    if(puntos){

        puntos.textContent =

        `${usuario.puntos} puntos`;

    }

}

/*==================================================
NOTIFICACIONES
==================================================*/

function mostrarNotificacion(

    mensaje,

    tipo="info"

){

    const contenedor =

    document.getElementById(
        "notifications"
    );

    if(!contenedor) return;

    const div =
    document.createElement("div");

    div.className =

    `notification ${tipo}`;

    div.innerHTML = `

        <i class="fa-solid fa-bell"></i>

        <span>${mensaje}</span>

    `;

    contenedor.prepend(div);

    setTimeout(()=>{

        div.remove();

    },5000);

}
/*==================================================
CHART.JS
==================================================*/

function crearGrafico(){

    const canvas =

    document.getElementById(
        "graficoAceite"
    );

    if(!canvas) return;

    new Chart(canvas,{

        type:"bar",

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

                label:"Litros reciclados",

                data:[

                    20,
                    35,
                    28,
                    40,
                    55,
                    65,
                    usuario.litros

                ],

                borderRadius:10

            }]

        },

        options:{

            responsive:true,

            maintainAspectRatio:false,

            plugins:{

                legend:{

                    display:true

                }

            }

        }

    });

}

/*==================================================
MODO OSCURO
==================================================*/

const darkButton =
document.getElementById(
    "darkMode"
);

if(darkButton){

    darkButton.addEventListener(

        "click",

        ()=>{

            document.body
            .classList
            .toggle("dark");

            localStorage.setItem(

                "greenoil_dark",

                document.body
                .classList
                .contains("dark")

            );

        }

    );

}

function cargarModoOscuro(){

    const dark =

    localStorage.getItem(
        "greenoil_dark"
    );

    if(dark==="true"){

        document.body
        .classList
        .add("dark");

    }

}

/*==================================================
SIMULACIÓN CAMIÓN
==================================================*/

function iniciarRuta(){

    const ubicacion =

    document.getElementById(
        "ubicacionCamion"
    );

    const tiempo =

    document.getElementById(
        "tiempoLlegada"
    );

    const estado =

    document.getElementById(
        "estadoRuta"
    );

    if(
        !ubicacion ||
        !tiempo ||
        !estado
    ) return;

    const estados = [

        {
            lugar:"Centro Norte",
            tiempo:"25 min",
            estado:"En ruta"
        },

        {
            lugar:"Av. Principal",
            tiempo:"15 min",
            estado:"Cercano"
        },

        {
            lugar:"Zona Comercial",
            tiempo:"8 min",
            estado:"Próximo"
        },

        {
            lugar:"Destino",
            tiempo:"0 min",
            estado:"Llegó"
        }

    ];

    let indice = 0;

    setInterval(()=>{

        indice++;

        if(indice >= estados.length){

            indice = 0;

        }

        ubicacion.textContent =

        estados[indice].lugar;

        tiempo.textContent =

        estados[indice].tiempo;

        estado.textContent =

        estados[indice].estado;

    },8000);

}

/*==================================================
PRÓXIMA RECOLECCIÓN
==================================================*/

function calcularRecoleccion(){

    const fechaElemento =

    document.getElementById(
        "fechaRecoleccion"
    );

    if(!fechaElemento) return;

    const hoy =
    new Date();

    hoy.setDate(
        hoy.getDate()+7
    );

    fechaElemento.textContent =

    hoy.toLocaleDateString(
        "es-ES",
        {
            day:"numeric",
            month:"long",
            year:"numeric"
        }
    );

}

/*==================================================
INICIALIZACIÓN
==================================================*/

window.addEventListener(

    "load",

    ()=>{

        cargarDashboard();

        actualizarImpacto();

        cargarHistorial();

        actualizarMeta();

        actualizarRanking();

        crearGrafico();

        cargarModoOscuro();

        iniciarRuta();

        calcularRecoleccion();

    }

);

