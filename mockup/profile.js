const usuarioPerfil = JSON.parse(

localStorage.getItem(
"greenoil_user"

));

const nombreInput =
document.getElementById(
"perfilNombre"
);

const emailInput =
document.getElementById(
"perfilEmail"
);

const telefonoInput =
document.getElementById(
"perfilTelefono"
);

const direccionInput =
document.getElementById(
"perfilDireccion"
);

if(usuarioPerfil){

nombreInput.value =
usuarioPerfil.nombre || "";

emailInput.value =
usuarioPerfil.email || "";

telefonoInput.value =
usuarioPerfil.telefono || "";

direccionInput.value =
usuarioPerfil.direccion || "";

}

document
.getElementById("perfilForm")
.addEventListener(

"submit",

function(e){

e.preventDefault();

usuarioPerfil.nombre =
nombreInput.value;

usuarioPerfil.email =
emailInput.value;

usuarioPerfil.telefono =
telefonoInput.value;

usuarioPerfil.direccion =
direccionInput.value;

localStorage.setItem(

"greenoil_user",

JSON.stringify(
usuarioPerfil
)

);

alert(
"Perfil actualizado correctamente"
);

}

);