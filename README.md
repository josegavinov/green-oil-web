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

Ambas usan la contraseña `greenoil`. En la pantalla de login hay botones de
**acceso rápido** que entran sin escribir nada.

| Rol | Correo | Qué muestra |
| --- | --- | --- |
| Restaurante | `demo@greenoil.ec` | Panel de un restaurante con historial cargado |
| Municipio | `municipio@greenoil.ec` | Panel de supervisión de todo el programa |

El resto de restaurantes del padrón (`parrilla@greenoil.ec`,
`greenburger@greenoil.ec`, …) también funcionan con la misma contraseña.

El botón **Reiniciar demo** de la barra lateral restaura los datos sembrados
y cierra la sesión: útil entre una demostración y otra.

## Flujos disponibles

**Público**

- `/` — landing con las cifras reales del programa cargado en el navegador
- `/registro` — alta de cuenta, con selector de rol y **auto-login**
- `/login` — acceso, con botones de acceso rápido

**Rol restaurante** (`/app`)

- Resumen: puntos, litros, CO₂, nivel, meta mensual, gráfico e impacto
- Recolecciones: solicitar retiro, historial buscable, cancelar pendientes
- Recompensas: catálogo con progreso por recompensa e historial de canjes
- Ranking: posición frente al resto del padrón
- Mapa: restaurantes y camión avanzando por la ruta
- Perfil: datos de contacto

**Rol municipio** (`/municipio`)

- Panel general: agregados del programa, meta anual, actividad reciente
- Restaurantes: padrón completo, buscable
- Recolecciones: bandeja de solicitudes; avanza el estado de cada una
- Rutas: camiones, responsables y avance por zona
- Mapa: cobertura y trazado de rutas

## Estructura

```
src/
├── components/
│   ├── charts/      Gráficos (Recharts) con tooltip propio
│   ├── layout/      AppShell, sidebar por rol, ProtectedRoute
│   ├── map/         Mapa Leaflet compartido por ambos roles
│   ├── pickups/     Formulario y badge de estado de recolección
│   └── ui/          Button, Card, Field, DataTable, Badge…
├── data/            Datos sembrados: cuentas, recompensas, rutas
├── lib/             Reglas de negocio, formato es-EC, localStorage
├── pages/           Una carpeta por rol + landing y auth
├── store/           Contextos de app, tema y notificaciones
├── styles/          Tokens de diseño y estilos globales
└── types/           Modelo de dominio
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

- 10 puntos por litro entregado
- 2,5 kg de CO₂ evitados por litro
- 1.000 L de agua protegidos por litro
- 1 árbol equivalente cada 20 litros
- Niveles: Bronce (0), Plata (2.000), Oro (5.000), Platino (10.000) puntos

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
