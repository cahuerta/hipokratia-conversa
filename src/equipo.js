// equipo.js — el equipo de ICA en el video (conoce.icarticular.cl).
//
// Los nombres salen solos del equipo activo de ICA en la ficha clínica (los mismos
// profesionales de la página de reservas): cuando el centro agrega a alguien en
// Equipo, entra al video sin tocar nada. Para que el video no se alargue, cada
// servicio nombra a 2 personas por reproducción y van rotando.
// La frase usa la especialidad de Equipo, que ya trae la oficial y el equipo
// específico ("Traumatología – Cadera" → "traumatología de cadera").
// Si la ficha no responde, el video sigue con su texto fijo.
const API = import.meta.env.VITE_FICHA_API || "https://services.icarticular.cl";
const POR_SERVICIO = 2;
const CLAVE_ROTACION = "conoce-ica-rotacion";

/** Lo que se ve en pantalla en esta reproducción: { medicos, kine, preparador } */
export const EQUIPO = { medicos: null, kine: null, preparador: null };

function apellido(nombre) {
  const w = String(nombre || "").trim().split(/\s+/).filter(Boolean);
  return w.length >= 3 ? w[w.length - 2] : w[w.length - 1] || "";
}

function esDoctora(p) {
  return /^dra\b/i.test(String(p.trato || "").trim());
}

/** Para la voz: "el doctor Huerta" / "Gabriel Castillo" */
export function nombreVoz(p) {
  if (p.role === "medico") return `${esDoctora(p) ? "la doctora" : "el doctor"} ${apellido(p.name)}`;
  const w = String(p.name || "").trim().split(/\s+/);
  return `${w[0]} ${apellido(p.name)}`.trim();
}

/** Para la pantalla: "Dr. Cristóbal Huerta" */
export function nombrePantalla(p) {
  const w = String(p.name || "").trim().split(/\s+/);
  const corto = `${w[0]} ${apellido(p.name)}`.trim();
  return p.role === "medico" ? `${esDoctora(p) ? "Dra." : "Dr."} ${corto}` : corto;
}

/** "Traumatología – Cadera" → "traumatología de cadera" */
export function area(p) {
  const [oficial, foco] = String(p.specialty || "").split(/\s+[–-]\s+/);
  if (!oficial) return "";
  return foco ? `${oficial.toLowerCase()} de ${foco.toLowerCase()}` : oficial.toLowerCase();
}

export const iniciales = (p) =>
  nombrePantalla(p).replace(/^Dra?\.\s*/, "").split(/\s+/).map((x) => x[0] || "").join("").slice(0, 2).toUpperCase();

/** Lista en voz: "A", "A y B" */
export const juntar = (xs) => (xs.length <= 1 ? xs.join("") : `${xs.slice(0, -1).join(", ")} y ${xs[xs.length - 1]}`);

function rotar(lista, servicio) {
  if (lista.length <= POR_SERVICIO) return lista;
  let rot = {};
  try { rot = JSON.parse(localStorage.getItem(CLAVE_ROTACION) || "{}"); } catch { /* sin almacenamiento */ }
  const i = (Number(rot[servicio]) || 0) % lista.length;
  const elegidos = Array.from({ length: POR_SERVICIO }, (_, k) => lista[(i + k) % lista.length]);
  rot[servicio] = (i + POR_SERVICIO) % lista.length;
  try { localStorage.setItem(CLAVE_ROTACION, JSON.stringify(rot)); } catch { /* sin almacenamiento */ }
  return elegidos;
}

/** Carga el equipo activo y elige a quiénes nombrar esta vez. true si resultó. */
export async function cargarEquipo(msMax = 2500) {
  const control = new AbortController();
  const t = setTimeout(() => control.abort(), msMax);
  try {
    const r = await fetch(`${API}/professionals?public=true&scope=ica`, { signal: control.signal });
    if (!r.ok) return false;
    const lista = (await r.json()).filter((p) => p && p.name && p.active !== false)
      .sort((a, b) => String(a.name).localeCompare(String(b.name)));
    const de = (rol) => lista.filter((p) => p.role === rol);
    EQUIPO.medicos = rotar(de("medico"), "medico");
    EQUIPO.kine = rotar(de("kine"), "kine");
    EQUIPO.preparador = rotar(de("preparador"), "preparador");
    return EQUIPO.medicos.length > 0;
  } catch {
    return false;
  } finally {
    clearTimeout(t);
  }
}
