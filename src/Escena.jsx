// conversa/Escena.jsx — el set a pantalla completa, encima de la página.
// Ica, Ipo, Sophia y Katia conversan (voz de Azure) y cada producto aparece en la
// pantalla grande detrás de ellos.
//   conoce.hipokratia.health          → página propia: espera el botón "Ver la presentación"
//   conoce.hipokratia.health/?modo=carrusel → se abre al tocar un avatar (Carrusel.jsx)
import { useEffect, useRef, useState } from "react";
import AvatarIca from "./asistentes/ica/AvatarIca.jsx";
import AvatarIpo from "./asistentes/ipo/AvatarIpo.jsx";
import AvatarSophia from "./asistentes/sophia/AvatarSophia.jsx";
import AvatarAsistente from "./katia/AvatarAsistente.jsx";
import PantallaBase from "./Pantallas.jsx";
import { GUION as GUION_MARCA, enPantalla } from "./guion.js";
import { hablar, callarTodo, precargar } from "./voz.js";
import "./conversa.css";
import { esICA, MODO_PANTALLA } from "./marca.js";

const AvatarKatia = (p) => <AvatarAsistente aspecto="katia" nombre="Katia" {...p} />;

export const AVATARES = {
  ica:    { nombre: "Ica",    rol: esICA ? "Recepción ICA" : "Recepción 24 horas", frase: "Te busco hora cuando quieras", Comp: AvatarIca },
  ipo:    { nombre: "Ipo",    rol: "Dolor y exámenes",     frase: "Te ayudo con tu dolor",             Comp: AvatarIpo },
  sophia: { nombre: "Sophia", rol: "Evidencia científica", frase: "Te explico lo que dice la ciencia", Comp: AvatarSophia },
  katia:  { nombre: "Katia",  rol: "Portal del paciente",  frase: "Tu ficha siempre contigo",          Comp: AvatarKatia },
};
export const ORDEN = ["ica", "ipo", "sophia", "katia"];
// Un avatar solo (conoce1..4 / rotación): al terminar, el siguiente tras esta pausa
const PAUSA_FIN = 2000;

// Lugar de cada uno en el set: el que habla al centro; los otros a los lados
// Con poses (guion con "pose"): el que habla se agranda o se corre según la pantalla de atrás
// y los otros esperan chicos en la "banca", para dar prioridad a lo que se muestra
function lugares(activo, solo, conPoses) {
  if (solo) return { [activo]: "centro" };
  if (conPoses) {
    const pos = { [activo]: "centro" };
    ORDEN.filter((k) => k !== activo).forEach((k, i) => { pos[k] = `banca${i}`; });
    return pos;
  }
  const resto = ORDEN.filter((k) => k !== activo);
  const pos = { [activo]: "centro" };
  const slots = ORDEN.indexOf(activo) >= 2 ? ["izq1", "der1", "der2"] : ["izq2", "izq1", "der1"];
  resto.forEach((k, i) => { pos[k] = slots[i]; });
  return pos;
}

// esperarInicio: la página propia parte con el botón (el navegador exige un toque para el audio)
// alCerrar: si viene, hay ✕ y Escape para cerrar
// guion / Pantalla / datos: otro video con el mismo set (planes.hipokratia.health pasa
// el guion armado con los precios vigentes y su propia pantalla)
// solo: un avatar solo en el set (Avatares.jsx), con sonido (tras el ▶ o en el televisor),
// pausada (la sala llama a un paciente) y alFin (pasa al siguiente video)
// Subtítulos por partes: frases cortas (máx. ~2 líneas), como en la TV, en vez del texto entero
const MAX_TROZO = 78;
function trozos(texto) {
  // se corta solo donde termina una frase (signo + espacio): "reservas.icarticular.cl" queda entero
  const partes = texto.split(/(?<=[.!?:;])\s+/);
  const out = [];
  partes.forEach((p) => {
    let f = p.trim();
    while (f.length > MAX_TROZO) {                 // frase larga: se corta en una coma o un espacio
      let corte = f.lastIndexOf(", ", MAX_TROZO);
      if (corte < MAX_TROZO * 0.45) corte = f.lastIndexOf(" ", MAX_TROZO);
      if (corte <= 0) break;
      out.push(f.slice(0, corte + 1).trim());
      f = f.slice(corte + 1).trim();
    }
    if (f) {
      // pegar trozos muy cortos al anterior si caben
      if (out.length && f.length < 22 && out[out.length - 1].length + f.length < MAX_TROZO) out[out.length - 1] += ` ${f}`;
      else out.push(f);
    }
  });
  return out;
}
const SEG_POR_LETRA = 1 / 15.5;   // ritmo aproximado de la voz

export default function Escena({ desde = 0, alCerrar, esperarInicio = false, guion = GUION_MARCA, Pantalla = PantallaBase, datos,
  solo = null, sonido = true, pausada = false, alFin }) {
  const GUION = guion;
  const [paso, setPaso] = useState(desde);
  const SOLO = solo;
  const EN_SET = solo ? [solo] : ORDEN;
  const [corriendo, setCorriendo] = useState(!esperarInicio);
  const [empezo, setEmpezo] = useState(!esperarInicio);
  const [conVoz, setConVoz] = useState(true);
  const [hablando, setHablando] = useState(false);
  const [boca, setBoca] = useState(0);
  const [pantalla, setPantalla] = useState(() => GUION.slice(0, desde + 1).reverse().find((g) => g.pantalla)?.pantalla || "marca");
  const cerrarRef = useRef(null);
  const escena = GUION[paso];

  // Bloquea el scroll de la página, Escape cierra, foco en "Cerrar"
  useEffect(() => {
    const antes = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const tecla = (e) => { if (e.key === "Escape" && alCerrar) alCerrar(); };
    window.addEventListener("keydown", tecla);
    cerrarRef.current?.focus();
    // Todo el guion desde donde parte, de a uno (el servidor guarda lo generado)
    precargar(GUION.slice(desde), { despertar: true });
    return () => { document.body.style.overflow = antes; window.removeEventListener("keydown", tecla); callarTodo(); };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => { if (escena.pantalla) setPantalla(escena.pantalla); }, [escena.pantalla]);

  // Subtítulo: avanza de a una parte, al ritmo aproximado de la voz
  const partes = trozos(enPantalla(escena.texto));
  const [parte, setParte] = useState(0);
  useEffect(() => {
    setParte(0);
    if (!hablando || partes.length < 2) return undefined;
    const tiempos = [];
    let t = 0;
    partes.slice(0, -1).forEach((p, i) => { t += p.length * SEG_POR_LETRA * 1000; tiempos.push(setTimeout(() => setParte(i + 1), t)); });
    return () => tiempos.forEach(clearTimeout);
  }, [paso, hablando]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!corriendo || pausada) return undefined;
    setHablando(true);
    const cortar = hablar(escena.texto, escena.quien, {
      conVoz: conVoz && sonido,   // sin sonido: solo subtítulos, con el tiempo para leerlos
      alBoca: setBoca,
      alTerminar: () => {
        setHablando(false);
        setTimeout(() => {
          if (paso + 1 < GUION.length) { setPaso(paso + 1); return; }
          setCorriendo(false);
          if (alFin) setTimeout(alFin, PAUSA_FIN);
        }, 380);
      },
    });
    return () => { cortar(); setHablando(false); setBoca(0); };
  }, [corriendo, paso, conVoz, pausada]); // eslint-disable-line react-hooks/exhaustive-deps

  function ir(n) { callarTodo(); setPaso(Math.max(0, Math.min(GUION.length - 1, n))); }
  function alternar() {
    if (corriendo) { setCorriendo(false); callarTodo(); return; }
    if (paso === GUION.length - 1) setPaso(0);
    setCorriendo(true);
  }

  const conPoses = !!solo || GUION.some((g) => g.pose);
  const pos = lugares(escena.quien, solo, conPoses);
  const termino = !SOLO && empezo && !corriendo && !hablando && paso === GUION.length - 1;

  return (
    <div className={`conversa-set${hablando ? " conversa-set--hablando" : ""}${conPoses ? ` cv-solo cv-pose-${escena.pose || "izq"}${solo ? "" : " cv-multi"}` : ""}${MODO_PANTALLA ? " cv-tv" : ""}`} role="dialog" aria-modal="true"
      aria-label={SOLO ? `${AVATARES[SOLO].nombre} te cuenta lo que hace` : "Los asistentes de HypokratIA conversan"}>
      <div className="cv-luces" aria-hidden="true"><i /><i /><i /></div>
      <div className="cv-piso" aria-hidden="true" />

      {alCerrar && <button ref={cerrarRef} className="cv-cerrar" onClick={alCerrar} aria-label="Cerrar la presentación">✕</button>}

      <div className="cv-pantalla" aria-live="polite">
        <div key={pantalla} className="cv-pantalla__contenido"><Pantalla id={pantalla} datos={datos} /></div>
      </div>

      {EN_SET.map((k) => {
        const a = AVATARES[k];
        const activo = escena.quien === k;
        return (
          <div key={k} className={`cv-actor cv-actor--${pos[k]}${activo ? " cv-actor--activo" : ""}`} style={{ "--retardo": `${ORDEN.indexOf(k) * -0.9}s` }}>
            <div className="cv-actor__cuerpo"><a.Comp estado={activo && hablando ? "hablando" : "reposo"} boca={activo ? boca : 0} /></div>
            <p className="cv-actor__nombre"><b>{a.nombre}</b><span>{a.rol}</span></p>
          </div>
        );
      })}

      {empezo && <p key={paso} className="cv-subtitulo"><b>{AVATARES[escena.quien].nombre}</b>
        <span key={parte} className="cv-subtitulo__parte">{partes[Math.min(parte, partes.length - 1)]}</span></p>}

      {!empezo && (
        <button className="cv-inicio" onClick={() => { setEmpezo(true); setCorriendo(true); }} autoFocus>
          <span className="cv-inicio__play">▶</span><span>Ver la presentación</span>
        </button>
      )}

      {termino && (
        <button className="cv-repetir" onClick={() => { setPaso(0); setCorriendo(true); }}>↺ Ver de nuevo</button>
      )}

      {empezo && !SOLO && <div className="cv-mando">
        <button onClick={alternar} aria-label={corriendo ? "Pausar" : "Seguir"}>{corriendo ? "❚❚" : "▶"}</button>
        <button onClick={() => ir(paso - 1)} disabled={paso === 0} aria-label="Anterior">‹</button>
        <div className="cv-barra" aria-hidden="true"><i style={{ width: `${((paso + (hablando ? 0.5 : 1)) / GUION.length) * 100}%` }} /></div>
        <button onClick={() => ir(paso + 1)} disabled={paso === GUION.length - 1} aria-label="Siguiente">›</button>
        <label className="cv-voz"><input type="checkbox" checked={conVoz} onChange={(e) => { callarTodo(); setConVoz(e.target.checked); }} />Voz</label>
      </div>}
    </div>
  );
}
