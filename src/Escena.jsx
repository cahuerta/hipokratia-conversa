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
import { esICA, SOLO, MODO_PANTALLA } from "./marca.js";

const AvatarKatia = (p) => <AvatarAsistente aspecto="katia" nombre="Katia" {...p} />;

export const AVATARES = {
  ica:    { nombre: "Ica",    rol: esICA ? "Recepción ICA" : "Recepción 24 horas", frase: "Te busco hora cuando quieras", Comp: AvatarIca },
  ipo:    { nombre: "Ipo",    rol: "Dolor y exámenes",     frase: "Te ayudo con tu dolor",             Comp: AvatarIpo },
  sophia: { nombre: "Sophia", rol: "Evidencia científica", frase: "Te explico lo que dice la ciencia", Comp: AvatarSophia },
  katia:  { nombre: "Katia",  rol: "Portal del paciente",  frase: "Tu ficha siempre contigo",          Comp: AvatarKatia },
};
export const ORDEN = ["ica", "ipo", "sophia", "katia"];
// conoce1..4: un solo avatar en el set
const EN_SET = SOLO ? [SOLO] : ORDEN;
// Televisor (sala de espera): al terminar, vuelve a empezar tras esta pausa
const PAUSA_LOOP = 2500;

// Lugar de cada uno en el set: el que habla al centro; los otros a los lados
function lugares(activo) {
  if (SOLO) return { [activo]: "centro" };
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
export default function Escena({ desde = 0, alCerrar, esperarInicio = false, guion = GUION_MARCA, Pantalla = PantallaBase, datos }) {
  const GUION = guion;
  const [paso, setPaso] = useState(desde);
  const espera = esperarInicio && !SOLO;   // conoce1..4 y el televisor parten solos, sin botón
  const [corriendo, setCorriendo] = useState(!espera);
  const [empezo, setEmpezo] = useState(!espera);
  const [pausaExterna, setPausaExterna] = useState(false);
  // Sin un toque, el navegador no deja sonar: parte con subtítulos y, al primer toque,
  // repite la frase con voz
  const [conSonido, setConSonido] = useState(MODO_PANTALLA);
  const [vuelta, setVuelta] = useState(0);
  useEffect(() => {
    if (conSonido) return undefined;
    const activar = () => { callarTodo(); setConSonido(true); setVuelta((v) => v + 1); };
    window.addEventListener("pointerdown", activar, { once: true });
    window.addEventListener("keydown", activar, { once: true });
    return () => { window.removeEventListener("pointerdown", activar); window.removeEventListener("keydown", activar); };
  }, [conSonido]);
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

  // Televisor: la pantalla de la sala pausa el video cuando llama a un paciente
  //   postMessage({ tipo: "conoce:pausar" }) / ({ tipo: "conoce:seguir" })
  // y recibe ({ tipo: "conoce:fin" }) al terminar cada vuelta.
  useEffect(() => {
    if (!MODO_PANTALLA) return undefined;
    const alMensaje = (e) => {
      const t = e.data && e.data.tipo;
      if (t === "conoce:pausar") { callarTodo(); setPausaExterna(true); }
      if (t === "conoce:seguir") setPausaExterna(false);
    };
    window.addEventListener("message", alMensaje);
    return () => window.removeEventListener("message", alMensaje);
  }, []);

  useEffect(() => {
    if (!corriendo || pausaExterna) return undefined;
    setHablando(true);
    const cortar = hablar(escena.texto, escena.quien, {
      conVoz: conVoz && conSonido,   // sin el toque: solo subtítulos (con el tiempo para leerlos)
      alBoca: setBoca,
      alTerminar: () => {
        setHablando(false);
        setTimeout(() => setPaso((p) => {
          if (p + 1 >= GUION.length) {
            setCorriendo(false);
            if (SOLO) {   // un avatar: se repite solo
              if (MODO_PANTALLA) try { window.parent.postMessage({ tipo: "conoce:fin", avatar: SOLO }, "*"); } catch { /* sin marco */ }
              setTimeout(() => { setPaso(0); setCorriendo(true); }, PAUSA_LOOP);
            }
            return p;
          }
          return p + 1;
        }), 380);
      },
    });
    return () => { cortar(); setHablando(false); setBoca(0); };
  }, [corriendo, paso, conVoz, pausaExterna, vuelta]); // eslint-disable-line react-hooks/exhaustive-deps

  function ir(n) { callarTodo(); setPaso(Math.max(0, Math.min(GUION.length - 1, n))); }
  function alternar() {
    if (corriendo) { setCorriendo(false); callarTodo(); return; }
    if (paso === GUION.length - 1) setPaso(0);
    setCorriendo(true);
  }

  const pos = lugares(escena.quien);
  const termino = !SOLO && empezo && !corriendo && !hablando && paso === GUION.length - 1;

  return (
    <div className={`conversa-set${hablando ? " conversa-set--hablando" : ""}${SOLO ? ` cv-solo cv-pose-${escena.pose || "izq"}` : ""}${MODO_PANTALLA ? " cv-tv" : ""}`} role="dialog" aria-modal="true"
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

      {empezo && <p key={paso} className="cv-subtitulo"><b>{AVATARES[escena.quien].nombre}</b>{enPantalla(escena.texto)}</p>}

      {!empezo && (
        <button className="cv-inicio" onClick={() => { setEmpezo(true); setCorriendo(true); }} autoFocus>
          <span className="cv-inicio__play">▶</span><span>Ver la presentación</span>
        </button>
      )}

      {termino && (
        <button className="cv-repetir" onClick={() => { setPaso(0); setCorriendo(true); }}>↺ Ver de nuevo</button>
      )}

      {SOLO && !conSonido && <button className="cv-sonido" aria-label="Activar el sonido">🔊 Toca para escuchar</button>}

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
