// SIM Solbayres — Planillas de service (MTP 11 V.2): las completa a mano el mecánico y se archivan.
// Salen impresas detrás de la OT de service. Son solo documentales: no se cargan en el sistema.
const PLANILLA_REF = { codigo: 'MTP 11 V.2', vigencia: 'Vigencia 22/12/2026' };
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
// Resumidos a una hoja: no se repite lo que ya controla el checklist (luces, neumáticos, cinturones, espejos y vidrios, bocina,
// limpiaparabrisas, escape, pérdidas de fluidos, carrocería). Los puntos parecidos van juntos en uno.
const PL_PUNTOS_A = [
  'Compresor: tiempo de carga, gobernadora, pérdidas por freno',
  'Freno de estacionamiento: comandos y pérdidas',
  'Cebador, acelerador manual y toma de fuerza',
  'Embrague: juego libre, ruido, patina, bomba y cilindro, cable vaina',
  'Entrada de aire, conexiones y mangueras (estado, abrazaderas)',
  'Batería: agua, topes, soportes, bornes',
  'Masas anteriores: juego, seguros, tuercas',
  'Dirección: extremos, brazo Pitman, rótula, fijación, caja',
  'Elásticos, resortes, pernos, abrazaderas, manoplas, gemelos',
  'Montajes de motor, transmisión, cabina y body',
  'Diferencial, cañonera, manguito, crucetas, puente cardan',
  'Bulones gastados o flojos en todas las áreas',
  'Torquear tuercas de ruedas',
  'Cables, cadenas y ganchos',
  'Guías, rodillos, palas, chapones, patines, fijación de cilindros',
  'Tapón de tolva: ajustar o colocar nuevo',
  'Equipo y controles de seguridad, paradas de emergencia',
  'Calefactor y desempañador'];
const PL_PUNTOS_C = [
  'Admisión: sensor de obturación, tubos, mangueras, abrazaderas',
  'Frenado: presión, tiempo de carga, gobernadora, pérdidas',
  'Freno de estacionamiento y freno motor',
  'Cebador, acelerador manual y toma de fuerza',
  'Embrague: conjunto, juego libre, ruido - Regular / cambiar',
  'Batería: agua, topes, soportes, bornes',
  'Masas: juego, seguros, tuercas',
  'Resortes o tornillos rotos y movimientos gastados',
  'Dirección: extremos, Pitman, rótula, caja, columna del volante',
  'Montajes de motor, transmisión, cabina y body',
  'Diferencial, cañonera, manguito, crucetas, puente cardan',
  'Radiador: estado',
  'Tapón de tolva: ajustar o colocar nuevo',
  'Botones de parada de emergencia: funcionan / están todos',
  'Traba cabina y su indicador luminoso',
  'Calefactor y desempañador',
  'Bandas reflectantes, logo empresa - GCBA y cartel de tara'];
const PL_PUNTOS_B = ['Correas: verificar estado / cambiar'].concat(PL_PUNTOS_C);
const PLANILLAS = {
  A: {
       fluidos: ['Aceite de motor', 'Aceite de caja', 'Aceite de diferencial', 'Aceite hidráulico', 'Aceite de dirección', 'Líquido refrigerante', 'Líquido de freno'],
       filtros: ['Aire', 'Combustible', 'Aceite'], tareas: PL_TAREAS, puntos: PL_PUNTOS_A },
  B: { cambiosTit: 'Reemplazo de aceite y filtros',
       cambios: ['Cambiar aceite de motor', 'Cambiar filtro de aceite de motor', 'Cambiar filtro de aire', 'Cambiar filtro de combustible', 'Cambiar pre-filtro de combustible'],
       fluidos: ['Aceite de caja', 'Aceite de diferencial', 'Aceite hidráulico', 'Aceite de dirección', 'Líquido refrigerante', 'Líquido de freno'],
       tareas: PL_TAREAS, puntos: PL_PUNTOS_B },
  C: { cambiosTit: 'Reemplazo de aceite, filtros y refrigerante',
       cambios: ['Cambiar aceite de motor', 'Cambiar aceite de diferencial', 'Cambiar aceite de cubos de ruedas', 'Cambiar refrigerante', 'Cambiar filtro de aceite de motor', 'Cambiar filtro de aire',
         'Cambiar filtro de combustible', 'Cambiar pre-filtro de combustible', 'Cambiar filtro de dirección hidráulica'], fluidos: ['Aceite de caja', 'Aceite hidráulico', 'Aceite de dirección', 'Líquido de freno'],
       tareas: PL_TAREAS_C, puntos: PL_PUNTOS_C },
  CC: { cambiosTit: 'Reemplazo de aceite, filtros y refrigerante',
       cambios: ['Cambiar aceite de motor', 'Cambiar aceite de caja', 'Cambiar aceite de diferencial', 'Cambiar aceite de cubos de ruedas', 'Cambiar refrigerante', 'Cambiar filtro de aceite de motor',
         'Cambiar filtro de aire', 'Cambiar filtro de combustible', 'Cambiar pre-filtro de combustible', 'Cambiar filtros de caja automática', 'Cambiar filtro de dirección hidráulica'], fluidos: ['Aceite de caja', 'Aceite hidráulico', 'Aceite de dirección', 'Líquido de freno'],
       tareas: PL_TAREAS_C, puntos: PL_PUNTOS_C }
};

// Devuelve la planilla (una hoja) para una OT
function planillaService(cod, o, quien) {
  const P = PLANILLAS[cod]; if (!P) return '';
  const cab = '<div class="cab"><img src="icon.svg" alt=""><div class="marca"><div class="l">SIM <span>///</span> Solbayres</div><div class="s">Mantenimiento preventivo de unidades pesadas</div></div>' +
    '<div class="num"><div class="t">Planilla de service</div><div class="n">' + esc(SVC_NOMBRES[cod]) + '</div><div class="tags"><span class="tag">Tector</span><span class="tag">' + PLANILLA_REF.codigo + '</span><span class="tag">' + PLANILLA_REF.vigencia + '</span></div></div></div>';
  const pie = function () { return '<div class="pie"><div class="pie-dat"><span>' + esc(SVC_NOMBRES[cod]) + ' · Unidad ' + esc(o.interno) + ' · ' + esc(o.id) + '</span><span>Impreso el ' + new Date().toLocaleDateString('es-AR') + ' por ' + esc(quien) + '</span></div></div>'; };
  const cb = function (t) { return '<span class="cb"><i></i>' + t + '</span>'; };
  const c = function (k, v, cls) { return '<div class="c ' + (cls || '') + '"><div class="k">' + k + '</div><div class="v">' + v + '</div></div>'; };
  const cols = function (l) { return '<colgroup>' + l.map(function (w) { return '<col style="width:' + w + '%">'; }).join('') + '</colgroup>'; };
  const vacias = function (n) { return new Array(n + 1).join('<td></td>'); };
  const grid = '<div class="grid">' + '<div class="c"><div class="k">Unidad</div><div class="v grande">' + esc(o.interno) + '</div></div>' + c('Familia', esc(o.familia || '')) + c('Modelo', esc(o.modelo || '')) + c('Dominio', esc(o.dominio || '')) +
    c('Orden de trabajo', esc(o.id), 'ult-f') + c('Horas de trabajo', '', 'ult-f') + c('Turno', '<span class="pl-turno">' + cb('M') + cb('T') + cb('N') + '</span>', 'ult-f') + c('Fecha realizado', '', 'ult-f') + '</div>';
  const simb = '<div class="pl-simb"><span class="k">Simbología</span><span><b>✓</b> Ítem OK</span><span><b>X</b> Ítem con novedades</span><span><b>– –</b> Ítem no realizado</span></div>';
  const cambios = !P.cambios ? '' : '<div><table>' + cols([50, 15, 35]) + '<thead><tr><th class="tit">' + P.cambiosTit + '</th><th class="ce">Hecho</th><th>Observaciones</th></tr></thead><tbody>' +
    P.cambios.map(function (t) { return '<tr><td class="it">' + t + '</td>' + vacias(2) + '</tr>'; }).join('') + '</tbody></table></div>';
  const fluidos = '<table>' + cols([46, 14, 14, 26]) + '<thead><tr><th rowspan="2" class="tit">Niveles de fluidos</th><th colspan="2" class="ce">Nivel</th><th class="ce">Reposición</th></tr><tr><th class="ce">OK</th><th class="ce">Bajo</th><th class="ce">Litros</th></tr></thead><tbody>' +
    P.fluidos.map(function (t) { return '<tr><td class="it">' + t + '</td>' + vacias(3) + '</tr>'; }).join('') + '</tbody></table>';
  const filtros = !P.filtros ? '' : '<table>' + cols([54, 23, 23]) + '<thead><tr><th rowspan="2" class="tit">Filtros</th><th colspan="2" class="ce">Cambio</th></tr><tr><th class="ce">Sí</th><th class="ce">No</th></tr></thead><tbody>' +
    P.filtros.map(function (t) { return '<tr><td class="it">' + t + '</td>' + vacias(2) + '</tr>'; }).join('') + '</tbody></table>';
  const tareas = '<table>' + cols([62, 38]) + '<thead><tr><th class="tit">Tareas a realizar</th><th>Observaciones</th></tr></thead><tbody>' +
    P.tareas.map(function (t) { return '<tr><td class="it">' + t + '</td><td></td></tr>'; }).join('') + '</tbody></table>';
  const mitad = Math.ceil(P.puntos.length / 2);
  const col = function (l) { return '<table class="pl-lista">' + cols([85, 15]) + '<thead><tr><th class="tit">Puntos a revisar</th><th class="ce">OK</th></tr></thead><tbody>' + l.map(function (t) { return '<tr><td>' + t + '</td><td></td></tr>'; }).join('') + '</tbody></table>'; };
  const arriba = P.cambios ? '<div class="pl-dos cam">' + cambios + fluidos + '</div>'
    : '<div class="pl-dos flu">' + fluidos + filtros + '</div>';
  return '<div class="hoja plan pl-' + cod + '"><div class="hi">' + cab + grid + simb + arriba + tareas +
    '<div class="pl-dos">' + col(P.puntos.slice(0, mitad)) + col(P.puntos.slice(mitad)) + '</div>' +
    '<h2>Observaciones, novedades y trabajos a realizar</h2><div class="pl-caja"></div>' +
    '<div class="firmas pl-firmas"><div class="firma">Firma responsable</div><div class="firma">Firma jefe de taller</div></div>' + pie() + '</div></div>';
}
