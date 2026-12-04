// marca.js — qué video se muestra, según la dirección:
//   conoce.hipokratia.health → HypokratIA (vende el sistema a pacientes y centros)
//   conoce.icarticular.cl    → Instituto de Cirugía Articular (el centro y sus pacientes)
//   planes.hipokratia.health → planes y precios de HypokratIA Gestión (marca HypokratIA)
//   conoce1..4.icarticular.cl → un video corto de UN avatar (1 Ica, 2 Ipo, 3 Katia, 4 Sophia);
//                               en local: ?avatar=1 (o ?avatar=ica)
//   ?pantalla=1 (o dentro de un iframe) → modo televisor: parte solo, en loop, sin botones;
//                               se pausa y sigue por postMessage (pantalla de la sala de espera)
// ica.html marca data-marca="ica" y planes.html data-marca="planes"; en local: ?marca=ica | ?marca=planes
import insigniaHipokratia from "./assets/hipokratia-insignia.png";
import insigniaIca from "./assets/ica-insignia.jpg";

function detectar() {
  try {
    const q = new URLSearchParams(window.location.search).get("marca");
    if (q === "ica" || q === "hipokratia" || q === "planes") return q;
  } catch { /* sin URL */ }
  if (document.documentElement.dataset.marca === "ica") return "ica";
  if (document.documentElement.dataset.marca === "planes" || /^planes\./i.test(window.location.hostname)) return "planes";
  return /icarticular\.cl$/i.test(window.location.hostname) ? "ica" : "hipokratia";
}

export const MARCA = detectar();
export const esICA = MARCA === "ica";
export const esPlanes = MARCA === "planes";

/** Logo de la insignia del pecho de Ica, Ipo y Sophia */
export const logoInsignia = esICA ? insigniaIca : insigniaHipokratia;

/** Textos de la franja del carrusel */
export const FRANJA = esICA
  ? { titulo: "Conoce a nuestros asistentes", texto: "Ica, Ipo, Sophia y Katia te acompañan antes, durante y después de tu consulta. Toca a uno y te cuentan cómo." }
  : { titulo: "Conoce a nuestros asistentes", texto: "Ica, Ipo, Sophia y Katia acompañan a pacientes y equipos. Toca a uno y te cuentan cómo trabajan." };

// ── Un avatar solo (conoce1..4) ──
const NUMERO = { 1: "ica", 2: "ipo", 3: "katia", 4: "sophia" };
function detectarSolo() {
  try {
    const q = new URLSearchParams(window.location.search).get("avatar");
    if (q) return NUMERO[q] || (Object.values(NUMERO).includes(q) ? q : null);
    const m = window.location.hostname.match(/^conoce([1-4])\./i);
    if (m) return NUMERO[m[1]];
  } catch { /* sin URL */ }
  return null;
}
/** "ica" | "ipo" | "katia" | "sophia" | null */
export const SOLO = detectarSolo();

function detectarPantalla() {
  try {
    if (new URLSearchParams(window.location.search).get("pantalla") === "1") return true;
    return window.self !== window.top;
  } catch { return true; }   // iframe de otro dominio
}
/** Televisor: parte solo, en loop, sin botones */
export const MODO_PANTALLA = SOLO !== null && detectarPantalla();
