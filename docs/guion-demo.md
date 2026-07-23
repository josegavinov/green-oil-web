# Guion de demostración · GreenOil

Cómo mostrar el prototipo en vivo, y qué responder cuando pregunten
"¿esto de qué me sirve a mí?".

---

## 1. Antes de empezar

**Cinco minutos antes:**

1. `npm run dev` y deja el navegador abierto en `http://localhost:5173`
2. Entra al sidebar → **Reiniciar demo**. Esto borra cualquier cuenta que
   hayas creado en la demo anterior y deja las cifras limpias.
3. Cierra sesión y quédate en la landing. Ahí empieza el guion.
4. Ten a mano la contraseña: **`greenoil`** (aunque los botones de acceso
   rápido no la piden).
5. Pon el navegador en pantalla completa y con zoom al 100 %. Si proyectas,
   sube a 110–125 %.

**Regla de oro:** no muestres los seis módulos en orden de menú. Muestra un
**recorrido**: un restaurante que entrega aceite y recibe algo a cambio.
El menú se explica solo después.

---

## 2. Guion de 8 minutos (el estándar)

### Minuto 0–1 · El problema, no el software

Estás en la landing. **No hagas scroll todavía.**

> "Un litro de aceite de fritura tirado por el desagüe contamina mil litros
> de agua. Un restaurante mediano bota entre 20 y 60 litros al mes. Hoy eso
> no se recoge, y cuando se recoge, nadie sabe cuánto ni de quién.
>
> GreenOil resuelve las dos cosas: la logística de recogerlo, y el registro
> de quién entregó qué."

Ahora sí, scroll hasta **Impacto**.

> "Estas cifras no son inventadas para la presentación: salen de los
> restaurantes que están cargados en el sistema. Es el mismo dato que ve el
> municipio en su panel."

*(Es cierto: la landing calcula con `buildCityStats`, la misma función del
panel municipal. Si alguien registra litros durante la demo, estas cifras
suben.)*

### Minuto 1–2 · Entrar como restaurante

Clic en **Iniciar sesión** → botón **Restaurante** (acceso rápido).

> "Entro como El Buen Sabor, un restaurante que ya lleva unos meses en el
> programa."

**Detente en el dashboard 20 segundos sin hablar.** Deja que lo lean. Es el
momento en que se entiende la propuesta sin que digas nada.

Luego señala solo tres cosas:

- **Puntos** (arriba a la izquierda): "esto es lo que gana"
- **El gráfico**: "esto es su historial, mes a mes"
- **Meta mensual**: "esto es lo que le falta"

> "Todo lo demás es detalle. La pregunta del dueño del restaurante es
> siempre la misma: cuánto llevo, cuánto me falta, qué me llevo."

### Minuto 2–4 · El momento clave: solicitar una recolección

Este es **el** momento de la demo. Todo lo anterior lo prepara.

Ve a **Recolecciones** → panel derecho.

> "Supongamos que hoy junté 40 litros."

Clic en el chip **40 L**. **Detente antes de enviar** y señala el recuadro
verde:

> "Fíjense: antes de confirmar nada, ya le estoy diciendo cuántos puntos va
> a ganar. 400. No hay letra chica."

Clic en **Solicitar recolección**.

Suena el toast, sube el contador de puntos arriba, aparece la fila nueva en
el historial con estado **Pendiente**.

> "Listo. El municipio ya lo ve. Y él ya tiene sus 400 puntos."

### Minuto 4–5 · Canjear

Ve a **Recompensas**.

> "¿Y esos puntos para qué? Para esto."

Señala una recompensa **bloqueada** y su barra de progreso:

> "Esta todavía no la alcanza, pero ve exactamente cuánto le falta. Eso es
> lo que hace que vuelva a entregar el mes siguiente."

Canjea una que sí alcance. Muestra cómo baja el saldo y aparece en el
historial de canjes.

### Minuto 5–7 · Cambiar de sombrero: el municipio

Sidebar → **Cerrar sesión** → **Iniciar sesión** → botón **Municipio**.

> "Ahora soy el municipio. Y esto es otra aplicación distinta, con otro
> menú, aunque sea la misma plataforma."

Ve a **Recolecciones**. **Busca la solicitud que acabas de crear** — está
arriba, con el nombre del restaurante.

> "Aquí está la solicitud que hice hace dos minutos, con nombre y apellido.
> El municipio no recibe un WhatsApp: recibe una bandeja."

Clic en **Avanzar** dos o tres veces. Ve cambiando el estado:
Pendiente → Programada → En ruta → Recolectada.

> "Y el restaurante ve ese cambio de estado en su propio panel. Nadie
> llama a preguntar 'oye, ¿ya pasaron?'."

Termina en **Panel general**:

> "Y arriba, esto es lo que un municipio necesita para rendir cuentas:
> cuántos establecimientos, cuántos litros, cuánto CO₂. Con esto se
> presenta un informe de gestión."

### Minuto 7–8 · Cerrar

Vuelve al **Mapa** del municipio.

> "Y esta es la foto completa: dónde están los restaurantes, por dónde van
> los camiones."

> "Esto que vieron es un prototipo funcional, no un boceto. Los datos se
> guardan en el navegador, no hay servidor todavía. El siguiente paso es
> definir con ustedes qué falta antes de conectarlo a una base de datos
> real."

**Cierra con una pregunta abierta**, no con "¿qué les pareció?":

> "¿Qué es lo primero que le faltaría a esto para que lo usaran mañana?"

---

## 3. Versión corta (3 minutos)

Cuando te dan poco tiempo o es una conversación de pasillo:

1. Landing → scroll a Impacto (20 s)
2. Acceso rápido **Restaurante** → dashboard, 15 s en silencio
3. Recolecciones → chip 40 L → señalar los puntos previstos → enviar
4. Recompensas → canjear una
5. Acceso rápido **Municipio** → Recolecciones → **Avanzar** la solicitud

Corta ahí. El resto solo si preguntan.

---

## 4. Banco de respuestas: "¿de qué me sirve este módulo?"

Regla: **nunca respondas describiendo la pantalla.** Responde con el
problema que le quita de encima a esa persona.

### Rol restaurante

**"¿Para qué quiero el mapa?"**

> "Para dos cosas concretas. La primera: saber si el camión ya viene o si
> todavía le queda una hora, y no tener que dejar los bidones en la vereda
> desde temprano. La segunda: ver que hay otros restaurantes de su zona
> adentro del programa. Nadie quiere ser el único raro que separa el
> aceite; cuando ve que la competencia de la esquina ya está, la
> conversación cambia."

**"¿Y el ranking? Yo no compito con nadie."**

> "Usted no, pero su vecino sí. Y el municipio también: cuando publica
> quiénes son los que más reciclan, ese primer puesto vale más que el
> voucher. Es publicidad gratis con la marca del municipio detrás. Si no le
> interesa, ignore la pantalla; no le quita nada."

**"¿Para qué el módulo de impacto ambiental, si lo que quiero son los
puntos?"**

> "Porque eso es lo que usted pone en la pared del local y en su Instagram.
> 'Este restaurante evitó que 30.000 litros de agua se contaminaran'. Los
> puntos se los gasta; el certificado se queda. Y cuando le pidan
> requisitos ambientales para un permiso, ya lo tiene documentado."

**"¿El perfil no es un trámite más?"**

> "Es el único formulario que llena en todo el programa, y es una sola vez.
> Sirve para que el camión sepa a qué dirección ir y a quién llamar si el
> local está cerrado. Nada más."

**"¿Qué gano con las recompensas si son puntos de mentira?"**

> "Los puntos son el marcador; lo que se lleva es el catálogo. Vouchers con
> proveedores, mantenimiento de freidoras, el sello del municipio.
> Justamente por eso el catálogo lo define el municipio con sus aliados, no
> nosotros. Si a ustedes lo que les sirve es otra cosa, se cambia el
> catálogo."

**"¿Y si un mes no junto nada?"**

> "No pasa nada. No hay penalización ni cuota. Los puntos no se vencen en
> esta versión — y si el municipio quisiera que vencieran, es una decisión
> de programa, no del software."

### Rol municipio

**"¿Por qué necesito un panel si ya tengo las hojas de ruta?"**

> "Porque la hoja de ruta le dice a dónde fue el camión, no cuánto trajo ni
> de quién. Acá cada litro tiene nombre, fecha y estado. Cuando le pidan un
> informe de gestión ambiental, hoy eso se arma a mano; aquí ya está."

**"¿Para qué el módulo de rutas si las rutas ya existen?"**

> "Para ver la carga por zona. Si la Ruta Norte tiene doce paradas y la Sur
> catorce pero la mitad de los litros, eso le dice dónde poner el próximo
> camión o dónde hace falta más difusión. Es una decisión de presupuesto,
> no de logística."

**"¿Y el mapa?"**

> "Para ver los huecos. Cada punto es un restaurante adherido; donde no hay
> puntos, hay un barrio al que la campaña no llegó. Es la herramienta para
> decidir dónde hacer la próxima socialización."

**"¿Los puntos no son un pasivo para el municipio?"**

> "Sí, y por eso el panel muestra 'puntos emitidos' como indicador propio.
> Es un compromiso en beneficios y hay que verlo. Lo que hace el sistema es
> que ese pasivo sea visible y medible, en vez de una promesa suelta."

---

## 5. Preguntas incómodas (y respuestas honestas)

Estas van a salir. Contéstalas de frente: intentar taparlas destruye la
credibilidad de todo lo anterior.

**"¿Esto ya funciona o es una maqueta?"**

> "Funciona de verdad: lo que acaban de ver se ejecutó, no es un video. Lo
> que todavía no tiene es servidor. Los datos se guardan en este navegador,
> así que si abro esto en otra computadora, empieza de cero. Ese es
> exactamente el siguiente paso."

**"¿Es seguro? ¿Los datos están protegidos?"**

> "Hoy no, y a propósito. Es un prototipo para validar los flujos, no para
> manejar datos reales de nadie. Meterle autenticación seria ahora sería
> gastar en algo que quizás cambie cuando ustedes me digan qué falta.
> Cuando pasemos a producción, eso es lo primero."

**"¿Cuánto falta para tenerlo en producción?"**

No inventes una fecha. Devuelve la pregunta:

> "Depende de qué decidan ustedes que entra. Lo que vieron es el esqueleto
> completo de la experiencia. Lo que falta es servidor, autenticación y
> conectar el catálogo real de recompensas. Si me dicen hoy qué es
> indispensable y qué puede esperar, les doy un plazo con fundamento."

**"¿Quién paga esto?"**

> "El modelo que estamos proponiendo es que el aceite recolectado tiene
> valor: se vende para biodiesel. Esa es la fuente que financia tanto la
> logística como las recompensas. Pero eso es una conversación de números
> que vale la pena tener aparte."

*(Ajusta esta respuesta a tu modelo real — es el punto donde más te van a
apretar.)*

**"¿Y si me equivoco al registrar los litros?"**

> "Mientras esté en Pendiente, el restaurante la cancela él mismo y los
> puntos se revierten." *(Muéstralo: es real, botón Cancelar en el
> historial.)* "Una vez que el camión la marcó como recolectada, ya no,
> porque ahí hay un pesaje físico de por medio."

---

## 6. Errores que arruinan la demo

- **Empezar por el menú.** "Acá tenemos seis módulos…" pierde a la sala en
  quince segundos. Empieza por el problema.
- **Mostrar el panel municipal a un restaurante.** No le interesa y le
  transmite "esto es para el municipio, no para mí".
- **Hablar de React, Vite o localStorage** sin que te pregunten. A nadie de
  la sala le importa, y suena a que no tienes nada mejor que mostrar.
- **No reiniciar la demo antes de empezar.** Si arrancas con las cuentas de
  prueba de ayer y cifras raras, se nota.
- **Pedir permiso todo el tiempo** ("¿les muestro esto?"). Conduce tú.
- **Cerrar con "¿preguntas?"**. Cierra con una pregunta concreta tuya.

---

## 7. Chuleta

| Necesito… | Dónde |
|---|---|
| Entrar como restaurante | Login → botón **Restaurante** |
| Entrar como municipio | Login → botón **Municipio** |
| Dejar todo limpio | Sidebar → **Reiniciar demo** |
| Contraseña (si la piden) | `greenoil` |
| Crear una recolección rápido | Recolecciones → chip **40 L** → Solicitar |
| Mover una solicitud de estado | Municipio → Recolecciones → **Avanzar** |
| Mostrar el tema oscuro | Botón de luna, arriba a la derecha |

**Correos de las cuentas**, por si alguien quiere que escribas el login a
mano: `demo@greenoil.ec` (restaurante) y `municipio@greenoil.ec`
(municipio).
