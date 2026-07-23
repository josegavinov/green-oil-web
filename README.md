# GreenOil

Prototipo de la plataforma que conecta restaurantes con el municipio para
recolectar aceite vegetal usado y convertirlo en un sistema de puntos y
recompensas.

> **Es una demo.** No hay backend ni seguridad real: todo vive en el
> `localStorage` del navegador. Las contraseñas se guardan en claro a
> propósito, para que crear una cuenta y volver a entrar sea instantáneo
> durante una demostración.

## Requisitos

- Node.js 20 o superior
- npm 10 o superior

## Puesta en marcha

```bash
npm install
npm run dev        # http://localhost:5173
```

Otros comandos:

```bash
npm run build      # compila TypeScript y genera dist/
npm run preview    # sirve dist/ localmente
npm run typecheck  # sólo verificación de tipos
```

## Cuentas de demostración

Todas usan la contraseña `greenoil`. En la pantalla de login hay botones de
**acceso rápido** que entran sin escribir nada.

| Rol | Correo | Qué muestra |
| --- | --- | --- |
| Restaurante | `demo@greenoil.ec` | El Buen Sabor (Guayaquil), con historial y solicitudes abiertas |
| Municipio | `municipio@greenoil.ec` | Panel de Guayaquil, con trabajo pendiente |

También existen los municipios de `quito@greenoil.ec` y `cuenca@greenoil.ec`,
y los demás restaurantes del padrón (`parrilla@greenoil.ec`,
`greenburger@greenoil.ec`, `lamariscal@greenoil.ec`, …).

El botón **Reiniciar demo** de la barra lateral restaura los datos sembrados
y cierra la sesión: útil entre una demostración y otra.

## Multi-ciudad

El programa opera en **Guayaquil, Quito y Cuenca** (`src/data/cities.ts`).
Cada cuenta pertenece a una ciudad, y esa pertenencia segmenta todo:

- El municipio ve sólo los restaurantes, recolecciones, canjes y rutas de
  su ciudad.
- El ranking de un restaurante lo compara con los de su propia ciudad.
- La landing pública es la única vista que agrega las tres.

## Cómo se ganan los puntos

Éste es el flujo que sostiene el resto de la aplicación:

1. El restaurante **solicita** una recolección declarando litros. No gana
   puntos todavía; la solicitud queda `pendiente`.
2. El municipio la avanza a `programada` y luego a `en ruta`.
3. El municipio **confirma** la recolección ingresando los **litros
   realmente pesados**, que casi nunca coinciden con lo declarado.
4. Recién ahí se acreditan los puntos, suben los litros del restaurante y,
   si cruzó un umbral, se emite el certificado del nuevo nivel.

El restaurante puede cancelar mientras esté `pendiente` o `programada`.
Desde `en ruta` ya no, porque el camión salió.

## Niveles y certificados

El nivel se calcula sobre **`lifetimePoints`** (puntos ganados
históricamente), no sobre el saldo. Canjear gasta saldo pero nunca baja de
nivel: si el nivel dependiera del saldo, canjear te quitaría el acceso que
acabas de ganar.

Cada nivel alcanzado hace dos cosas:

- Emite un **certificado imprimible** con los datos del restaurante.
- Desbloquea recompensas del catálogo que exigen ese nivel mínimo, además
  del costo en puntos.

## Canje de recompensas

El canje descuenta los puntos de inmediato y deja el beneficio en estado
**por entregar**. El municipio lo marca como **entregado** desde su bandeja
de recompensas. El restaurante ve ese estado en su historial.

## Flujos disponibles

**Público**

- `/` — landing con las cifras reales de las tres ciudades
- `/registro` — alta de cuenta, con selector de **ciudad** y rol, y auto-login
- `/login` — acceso, con botones de acceso rápido

**Rol restaurante** (`/app`)

- Resumen: puntos, litros, solicitudes en curso, nivel, meta y gráfico
- Recolecciones: solicitar retiro, historial buscable, cancelar
- Recompensas: certificados por nivel, catálogo con candados e historial
- Ranking: posición dentro de su ciudad
- Mapa: restaurantes de su ciudad y camión avanzando por la ruta
- Perfil: datos de contacto

**Rol municipio** (`/municipio`)

- Panel general: agregados de su ciudad y aviso de lo que espera decisión
- Restaurantes: padrón de su ciudad, buscable
- Recolecciones: bandeja; avanzar estados y **confirmar litros pesados**
- Recompensas: bandeja de canjes; marcar entregas
- Rutas: camiones, responsables y avance por zona
- Mapa: cobertura y trazado de rutas de su ciudad

## Estructura

```
src/
├── components/
│   ├── certificates/ Certificado imprimible y lista de niveles
│   ├── charts/       Gráficos (Recharts) con tooltip propio
│   ├── layout/       AppShell, sidebar por rol, ProtectedRoute
│   ├── map/          Mapa Leaflet compartido por ambos roles
│   ├── pickups/      Formulario y badge de estado de recolección
│   └── ui/           Button, Card, Field, DataTable, Modal, Badge…
├── data/             Ciudades, cuentas sembradas, recompensas, rutas
├── lib/              Reglas de negocio, formato es-EC, localStorage
├── pages/            Una carpeta por rol + landing y auth
├── store/            Contextos de app, tema y notificaciones
├── styles/           Tokens de diseño y estilos globales
└── types/            Modelo de dominio
```

Dos convenciones que sostienen el resto:

1. **Un solo modelo de datos.** Todo pasa por `Account` y por las
   derivaciones de `store/selectors.ts`. Ninguna vista recalcula por su
   cuenta un ranking o un total.
2. **Ningún valor de color o espacio suelto.** Los componentes sólo usan
   `var(--…)` de `styles/tokens.css`, que es lo que hace que el tema oscuro
   funcione en toda la app sin excepciones.

## Reglas del programa

Viven en `src/lib/impact.ts`:

- 10 puntos por litro **recolectado y pesado**
- 2,5 kg de CO₂ evitados por litro
- 1.000 L de agua protegidos por litro
- 1 árbol equivalente cada 20 litros
- Niveles: Bronce (0), Plata (2.000), Oro (5.000), Platino (10.000) puntos

> Los factores de CO₂ y de árboles equivalentes vienen del mockup original
> y **no tienen fuente documentada**. El de agua (1 L de aceite contamina
> 1.000 L de agua) sí es el dato estándar. Antes de presentar estas cifras
> a un municipio, conviene respaldarlas.

## Despliegue en Vercel

El proyecto está listo para desplegarse sin configuración: `vercel.json` ya
incluye el rewrite que necesita una SPA para que rutas como `/app/perfil`
no den 404 al recargar.

1. Sube el repositorio a GitHub
2. En Vercel: **Add New… → Project** e importa el repositorio
3. Framework preset **Vite** (se detecta solo), build `npm run build`,
   output `dist`
4. Deploy

## Mockup original

La versión previa en HTML/CSS/JS plano quedó en [`mockup/`](./mockup) como
referencia. No forma parte del build.
