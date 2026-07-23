/*=========================================
        GREEN OIL APP
=========================================*/

document.addEventListener("DOMContentLoaded", () => {

    initNavbar();

    initAnimations();

    initCounters();

    initButtons();

    initProgress();

    initRewards();

});

/*=========================================
NAVBAR
=========================================*/

function initNavbar(){

    const nav = document.querySelector("nav");

    window.addEventListener("scroll",()=>{

        if(window.scrollY > 50){

            nav.style.background="#ffffff";
            nav.style.boxShadow="0 10px 30px rgba(0,0,0,.08)";

        }else{

            nav.style.background="#ffffff";
            nav.style.boxShadow="0 5px 20px rgba(0,0,0,.05)";

        }

    });

}

/*=========================================
SCROLL ANIMATION
=========================================*/

function initAnimations(){

    const elements = document.querySelectorAll(".benefit,.step,.rewardCards div");

    const observer = new IntersectionObserver(entries=>{

        entries.forEach(entry=>{

            if(entry.isIntersecting){

                entry.target.style.opacity="1";

                entry.target.style.transform="translateY(0px)";

            }

        });

    },{

        threshold:.2

    });

    elements.forEach(el=>{

        el.style.opacity="0";

        el.style.transform="translateY(60px)";

        el.style.transition=".8s";

        observer.observe(el);

    });

}

/*=========================================
CONTADORES
=========================================*/

function initCounters(){

    const numbers=document.querySelectorAll(".stats h2");

    numbers.forEach(counter=>{

        let value=0;

        const target=parseInt(counter.innerText);

        const interval=setInterval(()=>{

            value+=Math.ceil(target/50);

            if(value>=target){

                value=target;

                clearInterval(interval);

            }

            if(counter.innerText.includes("%")){

                counter.innerHTML=value+"%";

            }

            else if(counter.innerText.includes("K")){

                counter.innerHTML=value+"K";

            }

            else{

                counter.innerHTML=value+"+";

            }

        },35);

    });

}

/*=========================================
BOTONES
=========================================*/

function initButtons(){

    const primary=document.querySelector(".primary");

    const secondary=document.querySelector(".secondary");

    if(primary){

        primary.onclick=()=>{

            alert("Bienvenido a GreenOil 🌱");

        }

    }

    if(secondary){

        secondary.onclick=()=>{

            window.scrollTo({

                top:document.querySelector(".benefits").offsetTop-80,

                behavior:"smooth"

            });

        }

    }

}

/*=========================================
PROGRESO
=========================================*/

function initProgress(){

    const fill=document.querySelector(".fill");

    let porcentaje=68;

    fill.style.width=porcentaje+"%";

}

/*=========================================
RECOMPENSAS
=========================================*/

const rewards=[

{

nombre:"Sello Ambiental",

puntos:30,

icono:"🏅"

},

{

nombre:"Publicidad Municipal",

puntos:200,

icono:"📢"

},

{

nombre:"Bonificación",

puntos:1000,

icono:"💰"

},

{

nombre:"Premio Especial",

puntos:2000,

icono:"🎁"

}

];

function initRewards(){

    const cards=document.querySelectorAll(".rewardCards div");

    cards.forEach((card,index)=>{

        card.addEventListener("click",()=>{

            alert(

`${rewards[index].icono}

${rewards[index].nombre}

Necesitas ${rewards[index].puntos} puntos.`

            );

        });

    });

}
/*=========================================
        BASE DE DATOS LOCAL
=========================================*/

let usuario = JSON.parse(localStorage.getItem("greenoilUser")) || {

    nombre: "Restaurante Demo",

    puntos: 245,

    litros: 245,

    nivel: "Bronce",

    historial: []

};

/*=========================================
        LOGIN
=========================================*/

function login(){

    const nombre=document.getElementById("nombre");

    if(!nombre){

        return;

    }

    if(nombre.value.trim()==""){

        alert("Ingrese un nombre.");

        return;

    }

    usuario.nombre=nombre.value;

    localStorage.setItem("greenoilUser",JSON.stringify(usuario));

    alert("Bienvenido "+usuario.nombre);

}

/*=========================================
        REGISTRO
=========================================*/

function registrar(){

    const restaurante=document.getElementById("restaurante");

    if(!restaurante){

        return;

    }

    usuario.nombre=restaurante.value;

    usuario.puntos=0;

    usuario.litros=0;

    usuario.nivel="Bronce";

    usuario.historial=[];

    localStorage.setItem("greenoilUser",JSON.stringify(usuario));

    alert("Registro exitoso.");

}

/*=========================================
        DASHBOARD
=========================================*/

function actualizarDashboard(){

    const nombre=document.getElementById("userName");

    const puntos=document.getElementById("userPoints");

    const litros=document.getElementById("userLitros");

    const nivel=document.getElementById("userNivel");

    if(nombre) nombre.innerHTML=usuario.nombre;

    if(puntos) puntos.innerHTML=usuario.puntos;

    if(litros) litros.innerHTML=usuario.litros+" L";

    if(nivel) nivel.innerHTML=usuario.nivel;

}

/*=========================================
        RECOLECCIÓN
=========================================*/

function solicitarRecoleccion(){

    const litros=document.getElementById("litros");

    if(!litros){

        return;

    }

    let cantidad=parseInt(litros.value);

    if(isNaN(cantidad)){

        alert("Ingrese una cantidad.");

        return;

    }

    if(cantidad<20){

        alert("La recolección mínima es de 20 litros.");

        return;

    }

    usuario.litros+=cantidad;

    usuario.puntos+=cantidad;

    usuario.historial.push({

        fecha:new Date().toLocaleDateString(),

        litros:cantidad,

        puntos:cantidad

    });

    calcularNivel();

    localStorage.setItem("greenoilUser",JSON.stringify(usuario));

    actualizarDashboard();

    mostrarHistorial();

    actualizarBarra();

    alert("Solicitud enviada correctamente.");

}

/*=========================================
        NIVEL
=========================================*/

function calcularNivel(){

    if(usuario.puntos>=1000){

        usuario.nivel="Platino";

    }

    else if(usuario.puntos>=500){

        usuario.nivel="Oro";

    }

    else if(usuario.puntos>=200){

        usuario.nivel="Plata";

    }

    else{

        usuario.nivel="Bronce";

    }

}

/*=========================================
        HISTORIAL
=========================================*/

function mostrarHistorial(){

    const tabla=document.getElementById("history");

    if(!tabla){

        return;

    }

    tabla.innerHTML="";

    usuario.historial.forEach(item=>{

        tabla.innerHTML+=`

<tr>

<td>${item.fecha}</td>

<td>${item.litros} L</td>

<td>${item.puntos}</td>

</tr>

`;

    });

}
/*=========================================
        BARRA DE PROGRESO
=========================================*/

function actualizarBarra(){

    const barra=document.querySelector(".fill");

    if(!barra){

        return;

    }

    let porcentaje=(usuario.puntos/1000)*100;

    if(porcentaje>100){

        porcentaje=100;

    }

    barra.style.width=porcentaje+"%";

}

/*=========================================
        INSIGNIAS
=========================================*/

function obtenerInsignia(){

    if(usuario.puntos>=1000){

        return{

            icono:"👑",
            nombre:"Platino"

        };

    }

    if(usuario.puntos>=500){

        return{

            icono:"🥇",
            nombre:"Oro"

        };

    }

    if(usuario.puntos>=200){

        return{

            icono:"🥈",
            nombre:"Plata"

        };

    }

    return{

        icono:"🥉",
        nombre:"Bronce"

    };

}

/*=========================================
        MOSTRAR INSIGNIA
=========================================*/

function mostrarInsignia(){

    const badge=document.getElementById("badge");

    if(!badge){

        return;

    }

    const insignia=obtenerInsignia();

    badge.innerHTML=`

        <h3>${insignia.icono}</h3>

        <p>${insignia.nombre}</p>

    `;

}

/*=========================================
        RECOMPENSAS
=========================================*/

function verificarRecompensas(){

    if(usuario.puntos>=30){

        mostrarNotificacion(

            "🏅 Has desbloqueado el Sello Ambiental."

        );

    }

    if(usuario.puntos>=200){

        mostrarNotificacion(

            "📢 Has ganado Publicidad Municipal."

        );

    }

    if(usuario.puntos>=1000){

        mostrarNotificacion(

            "💰 Has obtenido una Bonificación."

        );

    }

}

/*=========================================
        NOTIFICACIONES
=========================================*/

function mostrarNotificacion(texto){

    let toast=document.createElement("div");

    toast.className="toast";

    toast.innerHTML=texto;

    document.body.appendChild(toast);

    setTimeout(()=>{

        toast.classList.add("show");

    },100);

    setTimeout(()=>{

        toast.classList.remove("show");

    },3500);

    setTimeout(()=>{

        toast.remove();

    },4200);

}

/*=========================================
        ESTADÍSTICAS
=========================================*/

function calcularEstadisticas(){

    let total=0;

    usuario.historial.forEach(item=>{

        total+=item.litros;

    });

    return{

        litros:total,

        entregas:usuario.historial.length,

        puntos:usuario.puntos

    };

}

/*=========================================
        MOSTRAR ESTADÍSTICAS
=========================================*/

function actualizarEstadisticas(){

    const datos=calcularEstadisticas();

    const litros=document.getElementById("totalLitros");

    const entregas=document.getElementById("totalEntregas");

    const puntos=document.getElementById("totalPuntos");

    if(litros){

        litros.innerHTML=datos.litros;

    }

    if(entregas){

        entregas.innerHTML=datos.entregas;

    }

    if(puntos){

        puntos.innerHTML=datos.puntos;

    }

}

/*=========================================
        EXPORTAR HISTORIAL
=========================================*/

function exportarHistorial(){

    let contenido="";

    usuario.historial.forEach(item=>{

        contenido+=

`${item.fecha}

${item.litros} litros

${item.puntos} puntos

-----------------------

`;

    });

    const archivo=new Blob([contenido],{

        type:"text/plain"

    });

    const enlace=document.createElement("a");

    enlace.href=URL.createObjectURL(archivo);

    enlace.download="historial-greenoil.txt";

    enlace.click();

}
/*=========================================
        RUTA DE RECOLECCIÓN
=========================================*/

let rutaEstado = "Pendiente";

function actualizarRuta() {

    const estado = document.getElementById("estadoRuta");

    if (!estado) return;

    estado.innerHTML = rutaEstado;

}

function iniciarRuta() {

    rutaEstado = "En camino";

    actualizarRuta();

    mostrarNotificacion("🚚 El camión salió hacia tu restaurante.");

    setTimeout(() => {

        rutaEstado = "Recolectando";

        actualizarRuta();

        mostrarNotificacion("🛢️ Recolectando aceite...");

    }, 5000);

    setTimeout(() => {

        rutaEstado = "Finalizada";

        actualizarRuta();

        mostrarNotificacion("✅ Recolección completada.");

    }, 10000);

}

/*=========================================
        IMPACTO AMBIENTAL
=========================================*/

function calcularImpacto() {

    const agua = usuario.litros * 1000;

    const co2 = (usuario.litros * 2.4).toFixed(1);

    return {

        agua,

        co2

    };

}

function actualizarImpacto() {

    const impacto = calcularImpacto();

    const agua = document.getElementById("aguaProtegida");

    const co2 = document.getElementById("co2Reducido");

    if (agua) {

        agua.innerHTML = impacto.agua.toLocaleString() + " L";

    }

    if (co2) {

        co2.innerHTML = impacto.co2 + " kg";

    }

}

/*=========================================
        RANKING
=========================================*/

function actualizarRanking() {

    const ranking = document.getElementById("ranking");

    if (!ranking) return;

    ranking.innerHTML = `

        <li>🥇 Restaurante EcoFood - 1350 pts</li>

        <li>🥈 ${usuario.nombre} - ${usuario.puntos} pts</li>

        <li>🥉 Sabor Costeño - 210 pts</li>

    `;

}

/*=========================================
        CALENDARIO
=========================================*/

function proximaRecoleccion() {

    const fecha = new Date();

    fecha.setDate(fecha.getDate() + 7);

    const texto = fecha.toLocaleDateString();

    const elemento = document.getElementById("fechaRecoleccion");

    if (elemento) {

        elemento.innerHTML = texto;

    }

}

/*=========================================
        REINICIAR DATOS
=========================================*/

function reiniciarSistema() {

    if (!confirm("¿Desea borrar todos los datos?")) {

        return;

    }

    localStorage.removeItem("greenoilUser");

    location.reload();

}

/*=========================================
        INICIALIZAR TODO
=========================================*/

function iniciarAplicacion() {

    actualizarDashboard();

    mostrarHistorial();

    actualizarBarra();

    mostrarInsignia();

    actualizarEstadisticas();

    actualizarImpacto();

    actualizarRanking();

    proximaRecoleccion();

    actualizarRuta();

    verificarRecompensas();

}

window.onload = iniciarAplicacion;

/*=========================================
        PERFIL DEL RESTAURANTE
=========================================*/

function guardarPerfil(){

    const telefono=document.getElementById("telefono");
    const direccion=document.getElementById("direccion");
    const correo=document.getElementById("correo");

    if(!telefono) return;

    usuario.telefono=telefono.value;
    usuario.direccion=direccion.value;
    usuario.correo=correo.value;

    localStorage.setItem("greenoilUser",JSON.stringify(usuario));

    mostrarNotificacion("✅ Perfil actualizado.");

}

/*=========================================
        CARGAR PERFIL
=========================================*/

function cargarPerfil(){

    const telefono=document.getElementById("telefono");
    const direccion=document.getElementById("direccion");
    const correo=document.getElementById("correo");

    if(!telefono) return;

    telefono.value=usuario.telefono || "";
    direccion.value=usuario.direccion || "";
    correo.value=usuario.correo || "";

}

/*=========================================
        CANJEAR RECOMPENSAS
=========================================*/

function canjearRecompensa(costo,nombre){

    if(usuario.puntos<costo){

        mostrarNotificacion("❌ No tienes suficientes puntos.");

        return;

    }

    usuario.puntos-=costo;

    localStorage.setItem("greenoilUser",JSON.stringify(usuario));

    actualizarDashboard();
    actualizarBarra();

    mostrarNotificacion("🎉 Has canjeado: "+nombre);

}

/*=========================================
        SUBIR FOTO
=========================================*/

function subirFoto(input){

    if(!input.files.length) return;

    const reader=new FileReader();

    reader.onload=function(e){

        const img=document.getElementById("preview");

        if(img){

            img.src=e.target.result;

        }

    }

    reader.readAsDataURL(input.files[0]);

}

/*=========================================
        MODO OSCURO
=========================================*/

function cambiarTema(){

    document.body.classList.toggle("dark");

    if(document.body.classList.contains("dark")){

        localStorage.setItem("theme","dark");

    }else{

        localStorage.setItem("theme","light");

    }

}

function cargarTema(){

    if(localStorage.getItem("theme")=="dark"){

        document.body.classList.add("dark");

    }

}

/*=========================================
        BUSCADOR
=========================================*/

function buscarHistorial(){

    const texto=document.getElementById("buscar");

    const tabla=document.querySelectorAll("#history tr");

    if(!texto) return;

    tabla.forEach(fila=>{

        if(fila.innerText.toLowerCase().includes(texto.value.toLowerCase())){

            fila.style.display="";

        }else{

            fila.style.display="none";

        }

    });

}

/*=========================================
        FILTRAR POR FECHA
=========================================*/

function filtrarFecha(){

    const fecha=document.getElementById("fechaFiltro");

    if(!fecha) return;

    const filas=document.querySelectorAll("#history tr");

    filas.forEach(fila=>{

        if(fila.innerHTML.includes(fecha.value)){

            fila.style.display="";

        }else{

            fila.style.display="none";

        }

    });

}
/*=========================================
        LOGROS
=========================================*/

const logros = [

    {
        puntos:30,
        titulo:"Sello GreenOil",
        icono:"🏅"
    },

    {
        puntos:200,
        titulo:"Publicidad Municipal",
        icono:"📢"
    },

    {
        puntos:500,
        titulo:"Restaurante Destacado",
        icono:"🌟"
    },

    {
        puntos:1000,
        titulo:"Bonificación Especial",
        icono:"💰"
    }

];

function revisarLogros(){

    logros.forEach(logro=>{

        const clave="logro_"+logro.puntos;

        if(usuario.puntos>=logro.puntos &&
           !localStorage.getItem(clave)){

            mostrarNotificacion(

                logro.icono+
                " Nuevo logro: "+
                logro.titulo

            );

            localStorage.setItem(clave,true);

        }

    });

}

/*=========================================
        CAMIÓN
=========================================*/

let camion=document.getElementById("camion");

let posicion=0;

function moverCamion(){

    if(!camion) return;

    posicion=0;

    camion.style.left="0px";

    const recorrido=setInterval(()=>{

        posicion+=4;

        camion.style.left=posicion+"px";

        if(posicion>=420){

            clearInterval(recorrido);

            mostrarNotificacion(
                "🚚 El camión llegó al restaurante."
            );

        }

    },40);

}

/*=========================================
        ÁRBOLES SALVADOS
=========================================*/

function actualizarArboles(){

    const arboles=Math.floor(usuario.litros/40);

    const elemento=document.getElementById("arboles");

    if(elemento){

        elemento.innerHTML=arboles;

    }

}

/*=========================================
        AGUA PROTEGIDA
=========================================*/

function actualizarAgua(){

    const agua=usuario.litros*1000;

    const txt=document.getElementById("agua");

    if(txt){

        txt.innerHTML=agua.toLocaleString()+" litros";

    }

}

/*=========================================
        EMISIONES REDUCIDAS
=========================================*/

function actualizarCO2(){

    const co2=(usuario.litros*2.4).toFixed(1);

    const dato=document.getElementById("co2");

    if(dato){

        dato.innerHTML=co2+" kg";

    }

}

/*=========================================
        GRÁFICO SIMPLE
=========================================*/

function dibujarGrafico(){

    const barras=document.querySelectorAll(".bar");

    if(!barras.length) return;

    barras.forEach((barra,index)=>{

        let valor=Math.random()*100;

        barra.style.height=valor+"%";

        barra.innerHTML=Math.floor(valor);

    });

}

/*=========================================
        SONIDO
=========================================*/

function sonido(){

    const audio=new Audio(

"https://actions.google.com/sounds/v1/cartoon/pop.ogg"

    );

    audio.volume=.2;

    audio.play();

}

/*=========================================
        CELEBRACIÓN
=========================================*/

function celebrar(){

    sonido();

    mostrarNotificacion(

        "🎉 ¡Excelente trabajo reciclando aceite!"

    );

}

/*=========================================
        ACTUALIZAR TODO
=========================================*/

function refrescarTodo(){

    actualizarDashboard();

    actualizarBarra();

    actualizarEstadisticas();

    actualizarImpacto();

    actualizarAgua();

    actualizarCO2();

    actualizarArboles();

    revisarLogros();

    dibujarGrafico();

}

setInterval(()=>{

    refrescarTodo();

},8000);
/*=========================================
        PANEL MUNICIPAL
=========================================*/

let municipio = {

    restaurantes: 352,

    litrosRecolectados: 12840,

    emisionesReducidas: 5240,

    rutasHoy: 12,

    camiones: 4

};

function actualizarMunicipio(){

    const r=document.getElementById("m-restaurantes");
    const l=document.getElementById("m-litros");
    const e=document.getElementById("m-emisiones");
    const ru=document.getElementById("m-rutas");
    const c=document.getElementById("m-camiones");

    if(r) r.innerHTML=municipio.restaurantes;
    if(l) l.innerHTML=municipio.litrosRecolectados.toLocaleString()+" L";
    if(e) e.innerHTML=municipio.emisionesReducidas+" Kg";
    if(ru) ru.innerHTML=municipio.rutasHoy;
    if(c) c.innerHTML=municipio.camiones;

}

/*=========================================
        MAPA SIMULADO
=========================================*/

const puntosMapa=[

    {
        x:20,
        y:40,
        nombre:"Restaurante Costa"
    },

    {
        x:50,
        y:25,
        nombre:"Pizza Green"
    },

    {
        x:70,
        y:60,
        nombre:"Sabor Manaba"
    },

    {
        x:35,
        y:70,
        nombre:"El Buen Sazón"
    }

];

function crearMapa(){

    const mapa=document.getElementById("mapa");

    if(!mapa) return;

    mapa.innerHTML="";

    puntosMapa.forEach(local=>{

        const punto=document.createElement("div");

        punto.className="marker";

        punto.style.left=local.x+"%";

        punto.style.top=local.y+"%";

        punto.title=local.nombre;

        punto.onclick=()=>{

            mostrarNotificacion(

                "📍 "+local.nombre

            );

        };

        mapa.appendChild(punto);

    });

}

/*=========================================
        CALENDARIO
=========================================*/

function generarCalendario(){

    const calendario=document.getElementById("calendario");

    if(!calendario) return;

    calendario.innerHTML="";

    for(let i=1;i<=30;i++){

        const dia=document.createElement("div");

        dia.className="dia";

        dia.innerHTML=i;

        if(i%7==0){

            dia.classList.add("recoleccion");

        }

        calendario.appendChild(dia);

    }

}

/*=========================================
        TABLA DE BENEFICIOS
=========================================*/

const beneficios=[

    {

        nombre:"Sello Ambiental",

        puntos:30

    },

    {

        nombre:"Publicidad",

        puntos:200

    },

    {

        nombre:"Bonificación",

        puntos:1000

    },

    {

        nombre:"Premio Premium",

        puntos:2000

    }

];

function cargarBeneficios(){

    const tabla=document.getElementById("beneficiosTabla");

    if(!tabla) return;

    tabla.innerHTML="";

    beneficios.forEach(item=>{

        tabla.innerHTML+=`

        <tr>

            <td>${item.nombre}</td>

            <td>${item.puntos}</td>

        </tr>

        `;

    });

}

/*=========================================
        TIEMPO REAL
=========================================*/

function tiempoReal(){

    municipio.litrosRecolectados+=Math.floor(Math.random()*4);

    actualizarMunicipio();

}

setInterval(()=>{

    tiempoReal();

},4000);

/*=========================================
        INICIALIZAR
=========================================*/

window.addEventListener("load",()=>{

    actualizarMunicipio();

    crearMapa();

    generarCalendario();

    cargarBeneficios();

});
