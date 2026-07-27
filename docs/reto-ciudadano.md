# Reto Ciudadano · guía de puesta en marcha

El Reto Ciudadano es el piloto de validación con usuarios reales (estudiantes
y vecinos) durante la feria. A diferencia del resto de la app —que usa
`localStorage`—, el Reto guarda sus registros en **Supabase** (base de datos
compartida y gratuita), porque los participantes se inscriben cada uno desde
su propio teléfono y el ranking debe consolidarlos a todos.

## Pantallas

| Ruta | Quién la usa | Para qué |
| --- | --- | --- |
| `/reto/registro` | Público (QR en el stand) | Inscripción exprés: nombre + cédula o teléfono. Sin contraseña. Tras inscribirse, el ciudadano puede **anunciar cuántos litros llevará**. |
| `/reto` | Público / pantalla del stand | Ranking en vivo de todos los participantes; se actualiza solo cada 15 s. Con pestañas por día de feria. |
| `/municipio/reto` | Equipo del programa | Inscribir a quien no tenga teléfono, ver las **entregas anunciadas** y **registrar entregas pesadas** (protegido por PIN). |

## Flujo de una entrega

1. (Opcional) El ciudadano anuncia desde su teléfono cuántos litros llevará.
   El aviso no otorga puntos: es el equivalente ciudadano de "solicitar
   recolección", y aparece en el panel municipal como pendiente.
2. Llega al stand con su botella; el equipo la pesa.
3. En `/municipio/reto` se confirma la entrega (los litros vienen
   precargados si hubo aviso; se ajustan al peso real) con el PIN.
4. Los puntos (10 por litro pesado) se acreditan al instante y el aviso
   queda cerrado.

## Configuración (una sola vez, ~10 minutos)

1. Crea una cuenta gratuita en [supabase.com](https://supabase.com) y un
   proyecto nuevo (región `South America (São Paulo)` es la más cercana).
2. En el proyecto: **SQL Editor → New query**, pega el contenido completo de
   [`supabase/schema.sql`](../supabase/schema.sql) y ejecútalo.
3. Cambia el PIN del stand (el que pedirá la app al registrar entregas):
   ```sql
   update public.reto_config set admin_pin = 'TU_PIN_SECRETO';
   ```
4. En **Project Settings → API** copia la *Project URL* y la clave *anon*.
5. En local: copia `.env.example` como `.env.local` y pega ambos valores.
   Reinicia `npm run dev`.
6. En Vercel: **Settings → Environment Variables**, agrega
   `VITE_SUPABASE_URL` y `VITE_SUPABASE_ANON_KEY`, y vuelve a desplegar.

Mientras las variables no existan, la app sigue funcionando: las páginas del
Reto muestran un aviso de "no conectado" y nada más se ve afectado.

## Operación durante la feria

1. Imprime un QR que apunte a `https://TU-DOMINIO/reto/registro` y ponlo en
   el stand ("Inscríbete en 20 segundos").
2. Proyecta `https://TU-DOMINIO/reto` en la pantalla del stand: es el ranking
   en vivo y se actualiza solo.
3. Cuando alguien trae su botella: en `/municipio/reto` busca su nombre,
   pulsa **Registrar entrega**, ingresa los litros pesados y el PIN.
   Los puntos (10 por litro) se acreditan al instante.
4. Si alguien no tiene teléfono, úsese **Inscribir participante** desde el
   mismo panel.

## Seguridad (qué protege el PIN)

La clave `anon` de Supabase viaja en el navegador: es pública por diseño.
Por eso las políticas de la base permiten a cualquiera **leer el ranking e
inscribirse**, pero **nadie puede acreditarse litros ni puntos**: las
entregas sólo se insertan a través de la función `record_reto_delivery`,
que valida el PIN dentro del servidor (el PIN nunca es legible desde el
cliente). Es el equivalente ciudadano de "los puntos sólo se acreditan
cuando el municipio confirma la recolección".

## Datos para las conclusiones del piloto

Al cerrar la feria, en Supabase (**Table Editor**) tendrás:

- `reto_participants`: cuántas personas se inscribieron, con fecha y hora
  exactas (mide conversión del QR y horas pico).
- `reto_pledges`: cuántos anunciaron una entrega y cuántos litros declararon
  (mide intención, y comparado con las entregas reales, cuánta se concreta).
- `reto_deliveries`: cuántos inscritos entregaron aceite realmente, cuántos
  litros y cuándo (mide la conversión inscrito → participante activo, el
  dato clave para validar o descartar la hipótesis).

Ambas tablas se exportan a CSV con un clic para el informe de la materia.
