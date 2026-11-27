# Checklist Solbayres — instalación y actualización

## ⚡ Actualizar a la versión completa (si ya tenías la etapa 1 andando)
1. **Backend:** en el editor de Apps Script, reemplazá todo `Code.gs` por el nuevo → Guardar →
   *Implementar → Gestionar implementaciones → ✏️ → Versión: **Nueva versión** → Implementar*.
   La URL **no cambia**: no hay que tocar `common.js`.
2. **Frontend:** subí al repo todos los archivos del paquete (pisando los anteriores). No subas la carpeta `backend/`.
3. En los celulares que ya tenían la app instalada, cerrala y volvela a abrir. Se actualiza sola.

## Pantallas
| Pantalla | Quién | Para qué |
|---|---|---|
| `checklist.html` | Auditor, jefes, gerente, admin | Control diario desde el celular/tablet. Guarda borrador si se corta la señal o se cierra la app. |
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
| Auditor | ✅ | | | |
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

## Ítems y modelos
Columna `aplica_a` de la hoja **Items**:
- Vacía → el ítem aplica a todas las unidades.
- Con valores → aplica solo a las familias o modelos listados, separados por coma. Por ejemplo: `CCT` o `CCL Derecho,CCL Izquierdo,Bilateral`.

Lo más cómodo es editarlos desde **Configuración → Ítems**. Si editás Items o Unidades a mano en el Sheets, ejecutá `limpiarCache` (o esperá 10 minutos).
