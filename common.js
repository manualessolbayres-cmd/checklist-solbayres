// ============================================================================
//  SIM SOLBAYRES — Módulo común (se incluye en todas las páginas)
//  La URL del backend está SOLO acá: al redeployar se cambia en un único lugar.
// ============================================================================

// Backend en Supabase (antes: Apps Script). Mismas rutas y respuestas.
const API = 'https://gmmejryfjqizjeocfyff.supabase.co/functions/v1/api';

const AUTH_KEY = 'ck_session';
const AUTH_TTL = 12 * 60 * 60 * 1000; // 12 horas (igual que el backend)

const ROL_LABEL = {
  auditor: 'Auditor',
  chequeador: 'Chequeador',
  jefe_turno: 'Jefe de turno',
  jefe: 'Jefe',
  gerente: 'Gerente',
  administrativo: 'Administrativo',
  admin: 'Administrador'
};

// Quién puede qué (el backend valida lo mismo; esto es solo para mostrar/ocultar)
const ROLES_CARGAN  = ['auditor', 'jefe_turno', 'jefe', 'gerente', 'admin'];
const ROLES_BARRERA = ['chequeador', 'auditor', 'jefe_turno', 'jefe', 'gerente', 'admin'];
const ROLES_CIERRAN = ['administrativo', 'jefe_turno', 'jefe', 'gerente', 'admin'];
const ROLES_STATS   = ['jefe_turno', 'jefe', 'gerente', 'admin'];
const ROLES_OT      = ['administrativo', 'jefe_turno', 'jefe', 'gerente', 'admin'];   // órdenes de trabajo
const ROLES_TODOS   = Object.keys(ROL_LABEL);

// ── Sesión (localStorage: sobrevive al cerrar la PWA en el celular) ─────────
function getSession() {
  try {
    const s = localStorage.getItem(AUTH_KEY);
    if (!s) return null;
    const parsed = JSON.parse(s);
    if (Date.now() - parsed.ts > AUTH_TTL) { localStorage.removeItem(AUTH_KEY); return null; }
    return parsed;
  } catch (e) { return null; }
}

function saveSession(user) {
  localStorage.setItem(AUTH_KEY, JSON.stringify({
    token: user.token, id: user.id, nombre: user.nombre, usuario: user.usuario,
    rol: user.rol, turno: user.turno || '', ts: Date.now()
  }));
}

function requireAuth(rolesPermitidos, nombreModulo) {
  const session = getSession();
  if (!session) { window.location.replace('login.html'); return null; }
  if (rolesPermitidos && rolesPermitidos.indexOf(session.rol) === -1) {
    window.location.replace('noautorizado.html' + (nombreModulo ? '?modulo=' + encodeURIComponent(nombreModulo) : ''));
    return null;
  }
  return session;
}

function logout() {
  const s = getSession();
  if (s && s.token) api('logout', { token: s.token }).catch(function () {});
  localStorage.removeItem(AUTH_KEY);
  window.location.replace('login.html');
}

// ── Llamadas al backend ─────────────────────────────────────────────────────
// Todo por POST (form-urlencoded: no dispara preflight CORS).
// opts.retry = true -> reintenta errores de red / HTML de Apps Script.
// Es seguro usarlo en lecturas y en guardarChecklist (tiene req_id).
async function api(path, params, opts) {
  opts = opts || {};
  const body = new URLSearchParams(Object.assign({ path: path }, params || {}));
  const s = getSession();
  if (s && !body.has('token')) body.set('token', s.token);

  const intentos = opts.retry ? 3 : 1;
  let ultimo;
  for (let i = 0; i < intentos; i++) {
    try {
      const res = await fetch(API, {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: body
      });
      const txt = await res.text();
      // Si el servidor devuelve una página HTML (caído o saturado), se reintenta
      if (txt.trim().charAt(0) === '<') throw new Error('El servidor no respondió bien. Probá de nuevo en unos segundos.');
      const data = JSON.parse(txt);
      if (!data.ok) {
        const e = new Error(data.error || 'Error desconocido');
        e.servidor = true;
        if (data.error === 'SESION_INVALIDA' && path !== 'login') {
          localStorage.removeItem(AUTH_KEY);
          window.location.replace('login.html');
          e.message = 'Tu sesión venció. Volvé a ingresar.';
        }
        throw e;
      }
      return data.data;
    } catch (e) {
      ultimo = e;
      if (e.servidor) throw e;               // error de negocio: no reintentar
      if (i < intentos - 1) await new Promise(function (r) { setTimeout(r, 900 * (i + 1)); });
    }
  }
  throw ultimo;
}

// GET público (solo dashboard / ping): sirve para la pantalla de TV sin login
async function apiGet(path) {
  const res = await fetch(API + '?path=' + encodeURIComponent(path));
  const txt = await res.text();
  if (txt.trim().charAt(0) === '<') throw new Error('El servidor no respondió bien.');
  const data = JSON.parse(txt);
  if (!data.ok) throw new Error(data.error);
  return data.data;
}

function nuevoReqId() {
  if (window.crypto && crypto.randomUUID) return crypto.randomUUID();
  return Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 12);
}

// ── UI helpers ──────────────────────────────────────────────────────────────
function esc(v) {
  return String(v === null || v === undefined ? '' : v)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}

function toast(msg, tipo) {
  let el = document.getElementById('toast');
  if (!el) {
    el = document.createElement('div');
    el.id = 'toast';
    el.style.cssText = 'position:fixed;left:50%;bottom:24px;transform:translateX(-50%) translateY(20px);opacity:0;' +
      'max-width:90vw;padding:12px 18px;border-radius:10px;font-size:14px;font-weight:500;z-index:9999;' +
      'transition:all .25s;box-shadow:0 8px 24px rgba(0,0,0,.4);pointer-events:none;';
    document.body.appendChild(el);
  }
  const c = { ok: ['#12301a', '#3fb950'], fail: ['#3a1513', '#f85149'], info: ['#1e242d', '#E8A020'] }[tipo || 'info'];
  el.style.background = c[0];
  el.style.border = '1px solid ' + c[1];
  el.style.color = '#e6edf3';
  el.textContent = msg;
  el.style.opacity = '1';
  el.style.transform = 'translateX(-50%) translateY(0)';
  clearTimeout(el._t);
  el._t = setTimeout(function () { el.style.opacity = '0'; el.style.transform = 'translateX(-50%) translateY(20px)'; }, 3200);
}

function renderUserBadge(session, containerId) {
  const el = document.getElementById(containerId);
  if (!el || !session) return;
  el.innerHTML =
    '<div style="display:flex;align-items:center;gap:10px;">' +
      '<div class="ub-txt" style="text-align:right;line-height:1.2">' +
        '<div style="font-family:\'Barlow Condensed\',sans-serif;font-size:14px;font-weight:700;text-transform:uppercase;letter-spacing:.03em">' + esc(session.nombre) + '</div>' +
        '<div style="font-size:11px;color:var(--muted)">' + esc(ROL_LABEL[session.rol] || session.rol) + '</div>' +
      '</div>' +
      '<button type="button" class="btn-ghost" onclick="logout()">Salir</button>' +
    '</div>';
}

// Colores de gravedad (los usa el dashboard, novedades y el checklist)
const GRAVEDAD = {
  verde:    { color: '#3fb950', label: 'Apta' },
  amarilla: { color: '#e3b341', label: '1 reporte' },
  naranja:  { color: '#f0883e', label: 'Reiterada' },
  roja:     { color: '#f85149', label: 'Grave / crítica' }
};

// ── Impresiones (estilo estándar, ver impresion.css) ────────────────────────
// Encabezado igual al de la orden de trabajo. o = { sub, t, n, tags: [{ txt, cls }] }
function impCabecera(o) {
  return '<div class="imp-cab"><img src="icon.svg" alt="">' +
    '<div class="imp-marca"><div class="l">SIM <span>///</span> Solbayres</div><div class="s">' + esc(o.sub || '') + '</div></div>' +
    '<div class="imp-num"><div class="t">' + esc(o.t || '') + '</div><div class="n">' + esc(o.n || '') + '</div>' +
    ((o.tags || []).length ? '<div class="imp-tags">' + o.tags.map(function (g) { return '<span class="imp-tag ' + esc(g.cls || '') + '">' + esc(g.txt) + '</span>'; }).join('') + '</div>' : '') +
    '</div></div>';
}
function impFirmas(nombres) {
  return '<div class="imp-firmas">' + nombres.map(function (n) { return '<div class="imp-firma">' + esc(n) + '</div>'; }).join('') + '</div>';
}
function impPie(ref, quien) {
  const a = new Date();
  return '<div class="imp-pie"><span>SIM Solbayres · ' + esc(ref) + '</span><span>Impreso el ' + a.toLocaleDateString('es-AR') + ' ' +
    a.toLocaleTimeString('es-AR', { hour: '2-digit', minute: '2-digit' }) + (quien ? ' por ' + esc(quien) : '') + '</span></div>';
}
// Imprime cuando el logo y las fuentes ya cargaron (si no, a veces sale la hoja sin logo)
async function impImprimir(cont) {
  try { await document.fonts.ready; } catch (e) {}
  await Promise.all(Array.prototype.map.call(cont.querySelectorAll('img'), function (im) {
    return im.complete ? null : new Promise(function (ok) { im.onload = im.onerror = ok; setTimeout(ok, 2500); });
  }));
  setTimeout(function () { window.print(); }, 50);
}

// ── Service worker (PWA instalable + funciona con señal mala) ───────────────
if ('serviceWorker' in navigator) {
  window.addEventListener('load', function () { navigator.serviceWorker.register('sw.js').catch(function () {}); });
}
