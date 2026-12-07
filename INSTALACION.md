# Checklist Solbayres — instalación y actualización

## ⚡ Actualizar a la versión 11 (observación general como novedad)

1. En Apps Script reemplazá `Code.gs` por el nuevo y publicá como *Nueva versión*.
2. **Corré `setup`**: convierte en novedades las observaciones generales que hoy están fijas en la pantalla de flota (una sola vez).
3. Subí al repo el contenido del zip.

Qué cambia: lo que se escribe en *Observaciones generales* de un control (auditoría o chequeo de barrera) abre la novedad **Observación general** de la unidad, o le suma un reporte si ya estaba abierta. Se puede pasar a una OT o cerrar con OK como cualquier otra. Textos como "sin novedad", "ok" o "-" no abren nada. El resultado del control (apta / con observaciones / no apta) no cambia por la observación.

## Actualizar a la versión 10 (carga más rápida + Excel y estadísticas de OT)

1. En Apps Script reemplazá `Code.gs` por el nuevo y publicá: *Implementar → Gestionar implementaciones → ✏️ → Versión: Nueva versión → Implementar*. No hace falta correr `setup`.
2. Subí al repo el contenido del zip (sin la carpeta `backend`).
3. Hasta que se publique el Code.gs nuevo, la pantalla de flota muestra al administrador el aviso amarillo de versión anterior.

Qué trae:
- **Carga más rápida**: el backend guarda por unos segundos la flota, las órdenes y el personal, y lo descarta al instante con cualquier cambio hecho desde la app. Lo editado a mano en la planilla se ve en hasta 2 minutos (o enseguida corriendo `limpiarCache`). Además, cada equipo muestra al abrir la última versión que vio y la actualiza en segundo plano ("actualizando…").
- **⬇ Excel en Órdenes de trabajo**: un archivo con dos hojas, *Órdenes* y *Tareas* (con el trabajo realizado), con los filtros de la pantalla.
- **Estadísticas con dos pestañas**: *Checklist* (lo de siempre) y *Órdenes de trabajo*: creadas y cerradas, tiempo de cierre, por tipo, taller propio o proveedor, por especialidad y persona, unidades, fallas más reparadas y fallas que volvieron dentro de los 30 días.
- Impresión masiva de OT con filtro por especialidad, botón para volver a la flota después de crear una OT, y personal cargado a mano en la planilla con id automático.

## Actualizar a la versión 9 (órdenes de trabajo + base preparada)
No borra ni mueve datos. Crea las hojas *Personal*, *OT* y *OT_Log*, y agrega la columna *ot_id* al final de *Novedades*.
1. Apps Script: reemplazá todo `Code.gs` por el nuevo y guardá.
2. Ejecutá **`setup`**. Además de lo de siempre, recorta las columnas y filas vacías que sobran, porque también cuentan para el límite de celdas.
3. Ejecutá **`instalarTriggers`**. Suma el archivo automático (día 1 de cada mes, 3 AM). Google te va a pedir **autorizar de nuevo**: el archivo crea planillas en tu Drive.
4. *Implementar → Gestionar implementaciones → ✏️ → **Nueva versión***.
5. Subí al repo todos los archivos del paquete (no la carpeta `backend/`). Hay dos páginas nuevas: `ordenes.html` y `ot.html`.
6. Cargá el personal del taller en *Configuración → Personal*.

### Órdenes de trabajo
- **Quién:** jefe de turno, jefe, gerente, administrativo y admin. Auditores y chequeadores no.
- **Desde la novedad:** en la pantalla de flota y en Novedades, cada novedad tiene **🔧 OT** al lado del **✓ OK**. El OK sigue para lo que no lleva OT. Desde el panel de una unidad se puede armar una OT con todas sus novedades sin OT.
- **Sin novedad:** desde *Órdenes de trabajo → + Nueva OT*, para services, preventivos o trabajos particulares (una tarea por renglón).
- **Al crearla:** se asigna a una o más personas del taller. Sus novedades pasan a *En curso* con el número de OT y ya no se pueden cerrar con OK: se cierran con la OT. La unidad queda **🔧 En taller** en la pantalla de flota.
- **Prioridad:** automática según la gravedad (roja o crítica: urgente; naranja: alta; amarilla: normal). Se puede cambiar.
- **Estados:** Abierta → En curso → Esperando repuesto → Cerrada, o Anulada.
- **Editar:** agregar o quitar novedades y tareas, cambiar personal, prioridad, km y si la unidad queda en taller. Una novedad quitada vuelve a pendiente.
- **Cerrar:** se pide si se hizo en el **taller propio o con un proveedor externo** (con su nombre) y **qué se hizo en cada tarea**. Al cerrar, las novedades se resuelven solas con ese detalle y la unidad sale de "En taller". Si la falla vuelve dentro de 30 días, se abre como reincidencia.
- **Anular:** con motivo obligatorio. Las novedades vuelven a pendientes.
- **Imprimir:** *🖨 Imprimir* abre la hoja A4. Abierta trae renglones para escribir a mano; cerrada trae el trabajo hecho. Lleva firmas de mecánico, jefe de turno y quien recibe la unidad.
- **Pantalla de flota:** nuevo indicador *🔧 En taller*. Las unidades en taller que no se controlaron no cuentan como "sin control hoy".

### Base de datos
- **Límite:** Google Sheets admite 20 millones de celdas por planilla. *Configuración → Base* muestra cuánto se usa, a qué ritmo crece y las hojas.
- **Archivo automático:** el día 1 de cada mes, lo de hace más de 12 meses (configurable a 18 o 24) de *Checklists*, *Novedades_Log*, *Ediciones* y *Envios* pasa a una planilla **"Checklist Solbayres – Archivo AAAA"** en la misma carpeta de Drive. Nada se borra.
- **Consultas:** *Controles* y el detalle de un control buscan también en el archivo. Lo archivado se consulta pero no se corrige.
- **Velocidad:** Controles, estadísticas y camiones cargados ahora leen solo el período pedido, así siguen rápidas aunque la hoja tenga un año de datos.

## Actualizar a la versión 8 (fechas y horarios bien ordenados)
1. Apps Script: reemplazá todo `Code.gs` por el nuevo y guardá.
2. Ejecutá **`setup`**: además de lo de siempre, repara las fechas que Sheets guardó sin el cero adelante (ej.: "6:23" → "06:23"). En el registro de ejecución dice cuántas reparó.
3. *Implementar → Gestionar implementaciones → ✏️ → **Nueva versión***.
4. Subí al repo todos los archivos del paquete (no la carpeta `backend/`).

**Qué pasaba:** las hojas tienen formato texto solo en las filas que existían al correr `setup`. Cuando los controles superaban esas filas, Sheets tomaba las fechas nuevas como fecha automática y las guardaba sin el cero en la hora, entonces "6:23" quedaba ordenado arriba de "12:24". Ahora, antes de quedarse sin filas, el sistema agrega 1000 filas en formato texto, y al leer completa el cero que falte.

## Actualizar a la versión 7 (camión no apto por criterio del auditor)
No borra ni mueve datos: agrega la columna *no_apto_motivo* al final de *Checklists*.
1. Apps Script: reemplazá todo `Code.gs` por el nuevo y guardá.
2. Ejecutá **`setup`**.
3. *Implementar → Gestionar implementaciones → ✏️ → **Nueva versión***.
4. Subí al repo todos los archivos del paquete (no la carpeta `backend/`).

### Cómo funciona "Camión no apto"
- **Dónde:** al final de *Hacer checklist* (auditoría completa), antes de guardar. No aparece en el chequeo de barrera.
- **Quién:** quienes hacen la auditoría completa: auditor, jefe de turno, jefe, gerente y admin.
- **Solo declara, nunca libera:** marca no apta una unidad que por los ítems daba apta o apta con observaciones. Si hay un crítico en NO OK, la unidad ya es no apta y el botón se reemplaza por ese aviso.
- **Motivo obligatorio.**
- **Novedad roja hasta que la liberen:** abre la novedad *Unidad no apta (criterio del auditor)*, crítica y roja. Queda abierta aunque los controles siguientes salgan bien, hasta que jefatura o un administrativo la cierre. En la pantalla de flota el botón dice *✓ Liberar unidad*. Si se vuelve a declarar otro día suma un reporte; si vuelve dentro de los 30 días de liberada, es reincidencia.
- **Correcciones:** se puede declarar, quitar o cambiar el motivo al corregir el control. Si se quita y nadie más la había declarado, la novedad se anula.
- **Estadísticas:** cuenta dentro de las no aptas, y aparte cuántas fueron por criterio.

## Actualizar a la versión 6 (turno fijo por perfil)
No cambia hojas ni columnas: no hace falta correr `setup`.
1. Apps Script: reemplazá todo `Code.gs` por el nuevo y guardá.
2. *Implementar → Gestionar implementaciones → ✏️ → **Nueva versión***.
3. Subí al repo todos los archivos del paquete (no la carpeta `backend/`).

### Cómo funciona el turno
- **Con turno en el perfil** (*Configuración → Usuarios → Turno*): al cargar una auditoría o un chequeo de barrera, el turno queda fijo en el suyo y no se puede cambiar. El servidor también lo fuerza, aunque se intente mandar otro.
- **Sin turno en el perfil** (—): elige el turno al cargar; viene marcado el de la hora (Mañana 6 a 14, Tarde 14 a 22, Noche 22 a 6).
- **Correcciones:** quien tiene turno asignado no cambia el turno del control: queda el original. Quien no tiene turno sí lo puede corregir.
- Si el administrador cambia o quita el turno de alguien, rige desde su próxima acción, sin que tenga que volver a ingresar.

## Actualizar a la versión 5 (corrección de controles)
No borra ni mueve datos: agrega la hoja *Ediciones* y cuatro columnas al final de *Checklists*.
1. Apps Script: reemplazá todo `Code.gs` por el nuevo y guardá.
2. Ejecutá **`setup`**.
3. *Implementar → Gestionar implementaciones → ✏️ → **Nueva versión***.
4. Subí al repo todos los archivos del paquete (no la carpeta `backend/`).

### Cómo funciona la corrección
- **Quién y hasta cuándo:** el autor corrige lo suyo hasta las 23:59 del mismo día. Jefe de turno, jefe, gerente y admin corrigen el control de cualquiera hasta 7 días después.
- **Dónde:** en la pantalla **Controles** (historial con filtros) o con el botón *Corregir este control* que aparece al guardar.
- **Motivo obligatorio.** Cada corrección queda registrada con quién la hizo, cuándo, el motivo y qué cambió (antes → después).
- **Qué se puede cambiar:** respuestas, observaciones, turno, km y horómetro, la unidad (si se eligió mal) y, en la barrera, el movimiento, el chofer y el camión cargado.
- **Novedades:**
  - Un NO OK que pasa a OK quita el reporte de ese control. Si nadie más reportó la falla, la novedad se **anula**; si hubo otros reportes, se recalculan los reportes y el color.
  - Un OK que pasa a NO OK se procesa como un reporte de ese control.
  - Si la novedad ya está *en curso* o *resuelta*, no se toca.

## Actualizar a la versión 4 (chequeo de barrera + camiones cargados)
Esta actualización **no borra ni mueve datos**: agrega hojas y columnas nuevas al final.

1. **Apps Script:** reemplazá todo `Code.gs` por el nuevo y guardá.
2. Ejecutá **`setup`**. Crea las hojas *Choferes*, *Contactos* y *Envios*, agrega las columnas nuevas y marca para la barrera los ítems de *Documentación y cabina*, *Luces y señalización* y *Carrocería*.
3. Ejecutá **`instalarTriggers`**. Google va a pedir **permisos nuevos**: enviar mails, crear el Excel temporal y descargarlo. Aceptalos. Así queda programado el mail de las 8:00.
4. *Configuración del proyecto* (⚙ en Apps Script) → **Zona horaria: (GMT-03:00) Buenos Aires**.
5. *Implementar → Gestionar implementaciones → ✏️ → **Nueva versión***. La URL no cambia.
6. Subí al repo todos los archivos del paquete (no la carpeta `backend/`).
7. En la app, *Configuración*:
   - **Usuarios** → creá los chequeadores con el rol *Chequeador*.
   - **Choferes** → cargalos, o dejá que se vayan agregando solos desde la barrera.
   - **Correos** → agregá los contactos y tocá **✉ Enviar prueba** poniendo tu mail.

## Pantallas
| Pantalla | Quién | Para qué |
|---|---|---|
| `checklist.html` | Auditor, jefes, gerente, admin | Auditoría completa desde el celular/tablet. Guarda borrador si se corta la señal o se cierra la app. |
| `checklist.html?tipo=barrera` | Chequeador, auditor, jefes, gerente, admin | Chequeo de barrera: ingreso/egreso, chofer (lista con búsqueda, los nuevos se agregan solos), Documentación y cabina + Luces y señalización + Carrocería, y **camión cargado** SÍ/NO con comentario. Cuenta como control del día y sus NO OK abren novedades; "camión cargado" es solo informativo. |
| `controles.html` | Todos (auditores y chequeadores ven solo los suyos) | Historial de controles con detalle, correcciones y botón **Corregir**. |
| `cargados.html` | Jefes, gerente, admin | Camiones cargados por período, por chofer y por unidad, con Excel. |
| `dashboard.html` | Todos (y sin login) | **Listado** compacto (cada unidad en un renglón, se despliega con un toque) de toda la flota, ordenable por fallas críticas, gravedad o interno (mayor/menor), con la observación escrita del auditor en cada novedad. Con usuario que puede cerrar novedades aparece **✓ OK** en cada una, con confirmación. Sin login es solo lectura. Vista **Mosaico** y botón **📺 TV** (o `dashboard.html?tv=1`) para el televisor. Se actualiza sola cada 1 minuto. |
| `novedades.html` | Todos ven · cierran: administrativo, jefes, gerente, admin | Seguimiento: en curso / resolver (con comentario) + historial + Excel. |
| `estadisticas.html` | Jefes, gerente, admin | Cumplimiento diario, fallas más repetidas, unidades problemáticas, por familia y por persona. |
| `config.html` | Admin | Alta/edición de unidades, ítems del checklist (crítico, a qué familia/modelo aplica) y usuarios. |

---


## 1. Base de datos + backend
1. Crear un Google Sheets nuevo: **Checklist Solbayres - BD**.
2. *Extensiones → Apps Script*. Borrar lo que haya y pegar `backend/Code.gs` completo.
3. Ejecutar **`setup`**. Crea las 7 hojas y carga los 52 ítems estándar. Pide permisos la primera vez.
4. ✅ **Hecho**: el admin `ltrotta` ya está creado. La clave se cambia desde la app (*Cambiar mi contraseña*).
   Solo si alguna vez rearmás la base desde cero: poner una clave en `crearAdminInicial`, ejecutarla y volver a borrarla.
5. Copiar las unidades del lavadero. El ID del Sheets del lavadero ya está cargado en el código:
   - Ejecutar **`previsualizarUnidadesLavadero`**. **No escribe nada**: el registro de ejecución muestra qué hoja y qué columnas encontró, cuántas unidades hay por familia y las primeras 5.
   - Si todo se ve bien, ejecutar **`importarUnidadesLavadero`**. Se puede correr más de una vez porque no duplica internos.
   - Si la hoja de unidades del lavadero no tiene "unidad" en el nombre, el registro lista las hojas que hay. Poné la correcta en `HOJA_UNIDADES_LAVADERO`.
   - Si la familia no viene en el lavadero, se calcula por número de interno. Los internos que no encajan en ninguna regla aparecen marcados con ⚠ para que los corrijas a mano en la hoja **Unidades**.
   - Este proyecto de Apps Script tiene que estar en **la misma cuenta de Google que el lavadero** (o esa cuenta tiene que tener acceso de lectura al Sheets).
6. Ejecutar **`instalarTriggers`**. Programa la limpieza diaria de sesiones vencidas.
7. *Implementar → Nueva implementación → App web*
   - Ejecutar como: **Yo**
   - Quién tiene acceso: **Cualquier usuario**
   - Copiar la URL que termina en `/exec`.

> **Para que la URL no cambie nunca más:** cuando modifiques el código, entrá a
> *Implementar → Gestionar implementaciones → ✏️ → Versión: Nueva versión → Implementar*.
> No uses "Nueva implementación", porque esa genera otra URL.

## 2. Frontend (GitHub Pages)
1. Crear el repo **`checklist-solbayres`** en la cuenta `manualessolbayres-cmd`. Ese nombre es el que va en el `start_url` del manifest.
2. En `common.js`, reemplazar `PEGAR_ACA_LA_URL_DEL_APPS_SCRIPT/exec` por la URL del paso 1.7.
   **Es el único archivo que lleva la URL.**
3. Subir todos los archivos **menos la carpeta `backend/`**.
4. *Settings → Pages → Branch: main / root*.
5. Entrar a `https://manualessolbayres-cmd.github.io/checklist-solbayres/login.html`.

## Roles
| Rol | Carga checklist | Cierra novedades | Estadísticas | Configuración |
|---|:-:|:-:|:-:|:-:|
| Chequeador | Solo barrera | | | |
| Auditor | ✅ (y barrera) | | | |
| Jefe de turno | ✅ | ✅ | ✅ | |
| Jefe | ✅ | ✅ | ✅ | |
| Gerente | ✅ | ✅ | ✅ | |
| Administrativo | | ✅ | | |
| Admin | ✅ | ✅ | ✅ | ✅ |

Los usuarios se crean desde **Configuración → Usuarios**. (Si alguna vez necesitás crear muchos de una, también está `crearUsuariosLote()` en el editor.)

Cada usuario puede cambiar su contraseña desde el inicio ("Cambiar mi contraseña").

## Reglas de novedades
- **NO OK** → se abre una novedad (🟡 amarilla).
- La misma falla **en otro día**, con la novedad todavía abierta, suma un reporte: 2 = 🟠 naranja, 3 o más = 🔴 roja.
  Si se reporta varias veces **el mismo día** cuenta una sola vez (queda en el log).
- **Ítem crítico** (frenos, neumáticos, luces de freno, estribos, matafuego, etc.) → 🔴 desde el primer reporte, y la unidad queda **NO APTA**.
- **Reincidencia:** si la falla vuelve dentro de los 30 días de resuelta, abre una novedad nueva que arranca un nivel más arriba.
- Un checklist con el ítem en OK **no cierra** la novedad: solo deja registro ("visto OK"). La cierran los roles habilitados, con un comentario obligatorio.
- Cada unidad tiene que controlarse **al menos una vez por día**. Si no, figura "sin control hoy".

## Mail de camiones cargados
- Todos los contactos activos reciben, a las 8:00 (puede llegar hasta 8:15):
  - **diario**, todos los días, con el día anterior;
  - **semanal**, los lunes, con la semana anterior de lunes a domingo;
  - **mensual**, el día 1, con el mes anterior.
- Solo incluye chequeos de barrera con *camión cargado = SÍ*. Trae tabla y Excel adjunto; el semanal y el mensual suman un resumen por chofer y por unidad. Si no hubo camiones cargados, sale igual con "sin registros".
- En *Configuración → Correos* ves los últimos envíos y si el envío automático está activo.

## Ítems y modelos
Columna `aplica_a` de la hoja **Items**:
- Vacía → el ítem aplica a todas las unidades.
- Columna `formularios`: `auditoria`, `barrera` o `ambos` (desde Configuración → Ítems → "Formulario").
- Con valores → aplica solo a las familias o modelos listados, separados por coma. Por ejemplo: `CCT` o `CCL Derecho,CCL Izquierdo,Bilateral`.

Lo más cómodo es editarlos desde **Configuración → Ítems**. Si editás Items o Unidades a mano en el Sheets, ejecutá `limpiarCache` (o esperá 10 minutos).
