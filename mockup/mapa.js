const map = L.map("map")
.setView(

[-2.1894,-79.8891],

12

);

L.tileLayer(

"https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",

{
maxZoom:19
}

).addTo(map);

const camion = L.marker(

[-2.1894,-79.8891]

).addTo(map);

camion.bindPopup(

"🚚 Camión GreenOil"

);

const restaurantes=[

{
nombre:"Restaurante Norte",
lat:-2.15,
lng:-79.88
},

{
nombre:"Restaurante Centro",
lat:-2.19,
lng:-79.90
},

{
nombre:"Restaurante Sur",
lat:-2.25,
lng:-79.92
}

];

restaurantes.forEach(r=>{

L.marker(

[r.lat,r.lng]

)

.addTo(map)

.bindPopup(r.nombre);

});

let posicion=0;

const ruta=[

[-2.1894,-79.8891],

[-2.1800,-79.8850],

[-2.1700,-79.8800],

[-2.1600,-79.8750]

];

setInterval(()=>{

posicion++;

if(posicion>=ruta.length){

posicion=0;

}

camion.setLatLng(

ruta[posicion]

);

},5000);