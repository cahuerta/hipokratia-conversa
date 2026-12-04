// Avatares.jsx — videos cortos de un avatar (conoce1..4.icarticular.cl) o los cuatro rotando
// (?avatares=rotar: banner de icarticular.cl y televisor de la sala de espera).
//
// - Al abrir, el video ya se mueve (con subtítulos) y encima hay un ▶ grande: el navegador
//   no deja sonar una página hasta que la persona la toca. Al tocar, parte desde el principio
//   con voz, y los siguientes de la rotación suenan solos (el toque vale para toda la página).
// - Televisor (?pantalla=1): sin ▶, con sonido (el sonido se activa al encender la pantalla).
//   La sala lo pausa al llamar a un paciente: postMessage({ tipo: "conoce:pausar" | "conoce:seguir" })
//   y recibe ({ tipo: "conoce:fin", avatar }) al terminar cada video.
import { useEffect, useState } from "react";
import Escena from "./Escena.jsx";
import { guionSolo } from "./guion.js";
import { SOLO, ROTACION, MODO_PANTALLA } from "./marca.js";
import { callarTodo } from "./voz.js";

// Solo los que ya tienen su video
const LISTA = (SOLO ? [SOLO] : ROTACION).filter((k) => guionSolo(k));

export default function Avatares() {
  const [i, setI] = useState(0);
  const [vuelta, setVuelta] = useState(0);           // re-monta la escena (otra vuelta o con sonido)
  const [sonido, setSonido] = useState(MODO_PANTALLA);
  const [pausada, setPausada] = useState(false);
  const actual = LISTA[i % LISTA.length];

  useEffect(() => {
    if (!MODO_PANTALLA) return undefined;
    const alMensaje = (e) => {
      const t = e.data && e.data.tipo;
      if (t === "conoce:pausar") { callarTodo(); setPausada(true); }
      if (t === "conoce:seguir") setPausada(false);
    };
    window.addEventListener("message", alMensaje);
    return () => window.removeEventListener("message", alMensaje);
  }, []);

  function siguiente() {
    if (MODO_PANTALLA) try { window.parent.postMessage({ tipo: "conoce:fin", avatar: actual }, "*"); } catch { /* sin marco */ }
    setI((x) => (x + 1) % LISTA.length);
    setVuelta((v) => v + 1);
  }

  function escuchar() {
    callarTodo();
    setSonido(true);
    setVuelta((v) => v + 1);                          // desde el principio, con voz
  }

  return (
    <>
      <Escena key={`${actual}-${vuelta}`} solo={actual} guion={guionSolo(actual)}
        sonido={sonido} pausada={pausada} alFin={siguiente} />
      {!sonido && (
        <button className="cv-play" onClick={escuchar} aria-label="Ver el video con sonido">
          <span className="cv-play__circulo" aria-hidden>▶</span>
        </button>
      )}
    </>
  );
}
