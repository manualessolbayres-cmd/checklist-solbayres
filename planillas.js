// SIM Solbayres — Planillas de service (MTP 11 V.1): las completa a mano el mecánico y se archivan.
// Salen impresas detrás de la OT de service. Son solo documentales: no se cargan en el sistema.
const PLANILLA_REF = { codigo: 'MTP 11 V.1', vigencia: 'Vigencia 30/11/16' };
const SVC_NOMBRES = { A: 'Service A', B: 'Service B', C: 'Service C', CC: 'Service C + Caja' };

// Qué service es una OT: por su novedad de service o, si se cargó a mano, por lo escrito en las tareas ("service c + caja").
function tipoServiceTexto(txt) {
  const s = String(txt || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  if (/\bc\s*(\+|y|mas)?\s*caja\b/.test(s)) return 'CC';
  const m = /\bserv(?:ice|icio)?s?\.?\s*(?:tector)?\s*[:\-"']?\s*([abc])["']?\s*(?=$|[,.;:()\/\-+\n])/.exec(s);
  return m ? m[1].toUpperCase() : '';
}
function tipoServiceOT(o, tareas) {
  const t = (tareas || []).filter(function (x) { return x.servicio; })[0];
  if (t) return t.servicio;
  if (o.tipo !== 'service') return '';
  const textos = (tareas || []).map(function (x) { return x.item; }).concat([o.descripcion]);
  for (let i = 0; i < textos.length; i++) { const c = tipoServiceTexto(textos[i]); if (c) return c; }
  return '';
}

const PL_TAREAS = ['Limpiar panel del radiador', 'Lubricar bisagras, cierres, traba y cerraduras', 'Lubricar pernos de cilindros y bisagra de puerta posterior', 'Regular frenos',
  'Purgar tanque de aire, cañerías, mangueras, válvulas de transferencia y descarga rápida de pulmones'];
const PL_TAREAS_C = [PL_TAREAS[0], 'Verificación / sustitución de correas', PL_TAREAS[2], PL_TAREAS[3], PL_TAREAS[4], 'Limpiar válvula de ventilación de caja y diferencial'];
const PL_PUNTOS_A = [
  'Chequear equipo de emergencia y controles de seguridad',
  'Inspección de cabina: cables, asientos, revestimientos, puertas, ventanas, colizas, burletes, vidrios, espejos, ajuste de tornillos, lubricar',
  'Instrumental, limpiaparabrisas, bocina, calefactor, desempañador',
  'Presión de aire, tiempo de carga del compresor, pérdidas por freno, gobernadora de aire',
  'Freno de estacionamiento, comandos, pérdidas',
  'Comando cebador, acelerador manual, toma de fuerza',
  'Juego libre de embrague, rumorosidad, ¿patina?, pérdida de bomba o cilindro de embrague, cable vaina',
  'Luz interior y exterior de toda la unidad',
  'Conexiones, mangueras',
  'Entrada de aire (estado de mangueras, abrazaderas, etc.)',
  'Batería (agua, topes, soportes, bornes, etc.)',
  'Juego de masas anteriores, seguros, tuercas',
  'Resortes o tornillos rotos y movimientos gastados',
  'Extremos de dirección, brazo Pitman, rótula, fijación, caja de dirección',
  'Sistema de escape',
  'Motor, transmisión, montaje de cabina, montaje de body',
  'Diferencial, cañonera, manguito, crucetas, puente cardan',
  'Bulones gastados o flojos en todas las áreas',
  'Pérdida de fluidos en general',
  'Neumáticos (presión, desgaste, hermanar alturas)',
  'Estado de cables, cadenas y ganchos',
  'Elásticos, pernos, abrazaderas, manoplas, gemelos',
  'Chapas, cubre tapas laterales, compuertas, etc.',
  'Guías, rodillos, palas, chapones, fijación de cilindros hidráulicos',
  'Juego de patines (pala hidráulica o expulsor de carga lateral)',
  'Torquear tuercas de ruedas',
  'Revisar presencia de tapón de tolva / ajustar o colocar nuevo'];
const PL_PUNTOS_BC = [
  'Sensor de obturación del filtro de aire - Verificar',
  'Correas - Verificar estado / cambiar',
  'Comprobar el estado de los tubos de aspiración de aire del motor',
  'Sistema de frenado - Verificar presión de aire, tiempo de carga, pérdidas (freno, gobernadora)',
  'Presión de aire, tiempo de carga del compresor, pérdidas por freno',
  'Entrada de aire (estado de mangueras, abrazaderas, etc.)',
  'Comando cebador, acelerador manual, toma de fuerza',
  'Embrague - Verificar juego libre, rumorosidad - Regular / cambiar',
  'Conjunto embrague - Verificar',
  'Batería - Verificar agua, topes, soportes, bornes, etc.',
  'Juego de masas, seguros, tuercas',
  'Resortes o tornillos rotos y movimientos gastados',
  'Extremos de dirección, brazo Pitman, rótula, fijación, caja de dirección y columna del volante - Verificar estado y juego',
  'Sistema de escape - Verificar estado',
  'Motor, transmisión, montaje de cabina, montaje de body - Verificar estado',
  'Diferencial, cañonera, manguito, crucetas, puente cardan - Verificar estado',
  'Radiador - Verificar estado',
  'Revisar presencia de tapón de tolva / ajustar o colocar nuevo'];
const PL_SEGURIDAD = [
  'Funcionamiento de frenos: estacionamiento y freno motor',
  'Estado de cinturones de seguridad',
  'Prueba de funcionamiento de botones de parada de emergencia. ¿Tiene todos los botones? / reponer',
  'Estado gral. de cabina (espejos, parabrisas, alfombras, etc.) - Reponer',
  'Funcionamiento de luces (alta, baja, posición, guiños, marcha atrás, cabina)',
  'Funcionamiento de balizas',
  'Funcionamiento de instrumental: limpiaparabrisas, bocina, calefactor, desempañador',
  'Controlar el funcionamiento del dispositivo traba cabina y su indicador luminoso',
  'Estado de bandas reflectantes (costados, atrás), logo empresa - GCBA (puertas)',
  'Estado de cartel indicador de tara y N° de identificación interna',
  'Control de neumáticos'];
const PLANILLAS = {
  A: { fluidosTit: 'Verificación de niveles de fluidos / estado de elementos filtrantes',
       fluidos: ['Aceite de motor', 'Aceite de caja', 'Aceite de diferencial', 'Aceite hidráulico', 'Aceite de dirección', 'Líquido refrigerante', 'Líquido de freno'],
       filtros: ['Aire', 'Combustible', 'Aceite'], tareas: PL_TAREAS, obs: true, puntos: PL_PUNTOS_A },
  B: { cambiosTit: 'Reemplazo de aceite y filtros',
       cambios: ['Cambiar aceite de motor', 'Cambiar filtro de aceite de motor', 'Cambiar filtro de aire', 'Cambiar filtro de combustible', 'Cambiar pre-filtro de combustible'],
       fluidosTit: 'Verificación de niveles de fluidos',
       fluidos: ['Aceite de caja', 'Aceite de diferencial', 'Aceite hidráulico', 'Aceite de dirección', 'Líquido refrigerante', 'Líquido de freno'],
       tareas: PL_TAREAS, obs: true, puntos: PL_PUNTOS_BC, seguridad: PL_SEGURIDAD },
  C: { cambiosTit: 'Reemplazo de aceite, filtros y refrigerante',
       cambios: ['Cambiar aceite de motor', 'Cambiar aceite de diferencial', 'Cambiar aceite de cubos de ruedas', 'Cambiar refrigerante', 'Cambiar filtro de aceite de motor', 'Cambiar filtro de aire',
         'Cambiar filtro de combustible', 'Cambiar pre-filtro de combustible', 'Cambiar filtro de dirección hidráulica'],
       fluidosTit: 'Verificación de niveles de fluidos', fluidos: ['Aceite de caja', 'Aceite hidráulico', 'Aceite de dirección', 'Líquido de freno'],
       tareas: PL_TAREAS_C, puntos: PL_PUNTOS_BC, seguridad: PL_SEGURIDAD },
  CC: { cambiosTit: 'Reemplazo de aceite, filtros y refrigerante',
       cambios: ['Cambiar aceite de motor', 'Cambiar aceite de caja', 'Cambiar aceite de diferencial', 'Cambiar aceite de cubos de ruedas', 'Cambiar refrigerante', 'Cambiar filtro de aceite de motor',
         'Cambiar filtro de aire', 'Cambiar filtro de combustible', 'Cambiar pre-filtro de combustible', 'Cambiar filtros de caja automática', 'Cambiar filtro de dirección hidráulica'],
       fluidosTit: 'Verificación de niveles de fluidos', fluidos: ['Aceite de caja', 'Aceite hidráulico', 'Aceite de dirección', 'Líquido de freno'],
       tareas: PL_TAREAS_C, puntos: PL_PUNTOS_BC, seguridad: PL_SEGURIDAD }
};

// Devuelve las 2 carillas de la planilla para una OT
function planillaService(cod, o, quien) {
  const P = PLANILLAS[cod]; if (!P) return '';
  const cab = '<div class="cab"><img src="icon.svg" alt=""><div class="marca"><div class="l">SIM <span>///</span> Solbayres</div><div class="s">Mantenimiento preventivo de unidades pesadas</div></div>' +
    '<div class="num"><div class="t">Planilla de service</div><div class="n">' + esc(SVC_NOMBRES[cod]) + '</div><div class="tags"><span class="tag">Tector</span><span class="tag">' + PLANILLA_REF.codigo + '</span><span class="tag">' + PLANILLA_REF.vigencia + '</span></div></div></div>';
  const pie = function (n) { return '<div class="pie"><div class="pie-dat"><span>' + esc(SVC_NOMBRES[cod]) + ' · Unidad ' + esc(o.interno) + ' · ' + esc(o.id) + '</span><span>Carilla ' + n + ' de 2 · Impreso el ' + new Date().toLocaleDateString('es-AR') + ' por ' + esc(quien) + '</span></div></div>'; };
  const cb = function (t) { return '<span class="cb"><i></i>' + t + '</span>'; };
  const c = function (k, v, cls) { return '<div class="c ' + (cls || '') + '"><div class="k">' + k + '</div><div class="v">' + v + '</div></div>'; };
  const cols = function (l) { return '<colgroup>' + l.map(function (w) { return '<col style="width:' + w + '%">'; }).join('') + '</colgroup>'; };
  const vacias = function (n) { return new Array(n + 1).join('<td></td>'); };
  const grid = '<div class="grid">' + '<div class="c"><div class="k">Unidad</div><div class="v grande">' + esc(o.interno) + '</div></div>' + c('Familia', esc(o.familia || '')) + c('Modelo', esc(o.modelo || '')) + c('Dominio', esc(o.dominio || '')) +
    c('Orden de trabajo', esc(o.id), 'ult-f') + c('Horas de trabajo', '', 'ult-f') + c('Turno', '<span class="pl-turno">' + cb('M') + cb('T') + cb('N') + '</span>', 'ult-f') + c('Fecha realizado', '', 'ult-f') + '</div>';
  const simb = '<div class="pl-simb"><span class="k">Simbología</span><span><b>✓</b> Ítem OK</span><span><b>X</b> Ítem con novedades</span><span><b>– –</b> Ítem no realizado</span></div>';
  const cambios = !P.cambios ? '' : '<h2>' + P.cambiosTit + '</h2><table>' + cols([42, 14, 44]) + '<thead><tr><th>Tarea</th><th class="ce">Realizado</th><th>Observaciones</th></tr></thead><tbody>' +
    P.cambios.map(function (t) { return '<tr><td class="it">' + t + '</td>' + vacias(2) + '</tr>'; }).join('') + '</tbody></table>';
  const fluidos = '<table>' + cols([46, 14, 14, 26]) + '<thead><tr><th rowspan="2">Fluidos</th><th colspan="2" class="ce">Nivel</th><th class="ce">Reposición</th></tr><tr><th class="ce">OK</th><th class="ce">Bajo</th><th class="ce">Litros</th></tr></thead><tbody>' +
    P.fluidos.map(function (t) { return '<tr><td class="it">' + t + '</td>' + vacias(3) + '</tr>'; }).join('') + '</tbody></table>';
  const filtros = !P.filtros ? '' : '<table>' + cols([54, 23, 23]) + '<thead><tr><th rowspan="2">Filtros</th><th colspan="2" class="ce">Cambio</th></tr><tr><th class="ce">Sí</th><th class="ce">No</th></tr></thead><tbody>' +
    P.filtros.map(function (t) { return '<tr><td class="it">' + t + '</td>' + vacias(2) + '</tr>'; }).join('') + '</tbody></table>';
  const tareas = '<h2>Tareas a realizar</h2><table>' + cols([50, 50]) + '<thead><tr><th>Tarea</th><th>Observaciones</th></tr></thead><tbody>' +
    P.tareas.map(function (t) { return '<tr><td class="it">' + t + '</td><td></td></tr>'; }).join('') + '</tbody></table>';
  const lista = function (tit, l) { return '<h2>' + tit + '</h2><table class="pl-lista">' + cols([86, 14]) + '<thead><tr><th>Punto</th><th class="ce">OK</th></tr></thead><tbody>' +
    l.map(function (t) { return '<tr><td>' + t + '</td><td></td></tr>'; }).join('') + '</tbody></table>'; };
  const caja = function (t) { return '<h2>' + t + '</h2><div class="pl-caja"></div>'; };
  return '<div class="hoja plan pl-' + cod + '"><div class="hi">' + cab + grid + simb + cambios + '<h2>' + P.fluidosTit + '</h2><div class="pl-flu' + (P.filtros ? ' dos' : '') + '">' + fluidos + filtros + '</div>' + tareas +
      (P.obs ? caja('Observaciones del control') : '') + pie(1) + '</div></div>' +
    '<div class="hoja plan pl-' + cod + '"><div class="hi">' + cab + lista('Puntos a revisar', P.puntos) + (P.seguridad ? lista('Seguridad y confort', P.seguridad) : '') + caja('Novedades / trabajos a realizar') +
      '<div class="firmas pl-firmas"><div class="firma">Firma responsable</div><div class="firma">Firma jefe de taller</div></div>' + pie(2) + '</div></div>';
}
