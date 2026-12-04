// guion.js — quién habla, qué dice y qué sale en la pantalla del set. Un guion por marca:
//
// HypokratIA (conoce.hipokratia.health): dar a conocer y vender el sistema, contado por sus
//   asistentes. Primero a los PACIENTES (Portal HypokratIA, Aprende, su médico que los escucha);
//   después a los CENTROS (Gestión, dictado, reservas, Dossier, domicilio). ICA y Familia Vital
//   aparecen como centros que ya lo usan.
// ICA (conoce.icarticular.cl): para PACIENTES, centrado en la atención: el equipo (Dr. Huerta,
//   Dr. Espinoza, kinesiólogo Gabriel Castillo), tratamiento con y sin cirugía, cirugía robótica
//   Mako (Stryker) en convenio con Clínica CleverSalud Rancagua, kinesiología y preparación
//   física, nuevo centro pronto. Fonasa e Isapres SOLO para cirugías (convenio con la clínica). Sin domicilio. HypokratIA solo al pie del cierre.
// Las direcciones web se dicen "punto" para la voz; en el subtítulo van escritas normal.
import { esICA, SOLO } from "./marca.js";

const GUION_HIPOKRATIA = [
  { quien: "ica", pose: "grande", pantalla: "marca", texto: "¡Hola! Somos Ica, Ipo, Sophia y Katia, los asistentes de HypokratIA. Tenemos algo para ti, seas paciente o tengas un centro de salud." },

  // ── Pacientes ──
  { quien: "katia", pose: "izq", pantalla: "portal", texto: "Si eres paciente, te presento el Portal HypokratIA: tu ficha clínica siempre contigo, explicada en palabras simples." },
  { quien: "katia", pose: "der", pantalla: "recordatorios", texto: "Te recuerdo tus medicamentos y tus horas, cotizas tu receta entre farmacias, sumas a tu familia como cuidadora y autorizas a tu médico a ver tu ficha." },
  { quien: "ipo", pose: "chica", pantalla: "ipo-3d", texto: "¿Te duele algo? Conversamos sobre tu dolor, marcas dónde te duele y te propongo los exámenes, con una orden firmada por un médico." },
  { quien: "sophia", pose: "chica", pantalla: "aprende", texto: "Y si quieres entender lo que tienes, te explico en simple lo que dicen los mejores estudios científicos. Eso es HypokratIA Aprende." },
  { quien: "ica", pose: "izq", pantalla: "escucha", texto: "Y en los centros que usan HypokratIA, tu médico te escucha a ti. Nosotros nos encargamos de las notas clínicas, la receta y la orden de exámenes." },
  { quien: "ipo", pose: "izq", pantalla: "escucha", texto: "Tu doctor se dedica a ti: más tiempo escuchándote, menos tiempo escribiendo." },

  // ── Centros de salud ──
  { quien: "ica", pose: "chica", pantalla: "gestion", texto: "¿Tienes un centro de salud? HypokratIA Gestión es todo tu centro en un solo sistema: ficha clínica, agenda, caja, equipo y remuneraciones." },
  { quien: "ipo", pose: "chica", pantalla: "dictado", texto: "Tus médicos dictan la consulta y la ficha se escribe sola. La receta y la orden de exámenes salen listas para firmar. Atienden mejor y terminan a la hora." },
  { quien: "ica", pose: "der", pantalla: "reservas", texto: "Tu centro tiene su propia página de reservas, y yo atiendo a tus pacientes las veinticuatro horas: les busco hora, se la confirmo y se la recuerdo. Menos horas perdidas." },
  { quien: "sophia", pose: "chica", pantalla: "dossier", texto: "Para tus médicos está HypokratIA Dossier: la evidencia científica analizada y resumida, para decidir con datos reales." },
  { quien: "ipo", pose: "chica", pantalla: "domicilio", texto: "¿Atiendes a domicilio? Familia Vital lo hace con HypokratIA: sus pacientes reservan y pagan en línea, y siguen al profesional en el mapa hasta que llega." },
  { quien: "katia", pose: "izq", pantalla: "conectado", texto: "Y tus pacientes reciben el Portal: tu centro queda en su teléfono." },
  { quien: "katia", pose: "chica", pantalla: "ley", texto: "Y sus datos están protegidos. HypokratIA cumple la Ley de Protección de Datos Personales y la Ley de Derechos del Paciente: solo los ve quien el paciente autoriza, y cada acceso queda registrado." },
  { quien: "sophia", pose: "der", pantalla: "usado", texto: "El Instituto de Cirugía Articular, en Curicó, ya trabaja así todos los días." },

  { quien: "ica", pose: "grande", pantalla: "final", texto: "Pacientes: pidan su Portal en portal punto hipokratia punto health. Centros de salud: pidan una demostración en hipokratia punto health." },
];

const GUION_ICA = [
  { quien: "ica", pose: "grande", pantalla: "ica-dolor", texto: "¿Te duele la cadera o la rodilla y ya no puedes hacer lo que te gusta? En el Instituto de Cirugía Articular te ayudamos a volver a moverte sin dolor." },
  { quien: "ipo", pose: "chica", pantalla: "ica-equipo", texto: "Te atienden traumatólogos subespecialistas: el doctor Cristóbal Huerta, en cadera y pelvis, y el doctor Jaime Espinoza, en rodilla. También vemos traumatología general." },
  { quien: "ipo", pose: "izq", pantalla: "ica-consulta", texto: "Te escuchan, te examinan con calma y te explican tus opciones. No siempre hay que operar: muchas veces el tratamiento es sin cirugía." },
  { quien: "sophia", pose: "chica", pantalla: "ica-mako", texto: "Y cuando la cirugía es lo mejor, operamos en Clínica CleverSalud de Rancagua, con la última tecnología: cirugía robótica Mako, de Stryker, para prótesis de cadera y de rodilla. Tu cirugía puede ser por Fonasa o por tu Isapre, gracias a nuestro convenio con la clínica." },
  { quien: "sophia", pose: "der", pantalla: "ica-tratamientos", texto: "También tratamos ligamentos, meniscos y cirugía de revisión, siempre según la mejor evidencia." },
  { quien: "katia", pose: "chica", pantalla: "ica-kine", texto: "La recuperación es tan importante como la operación. Gabriel Castillo, nuestro kinesiólogo, te acompaña desde el primer día hasta que vuelves a caminar, a trabajar o a tu deporte." },
  { quien: "katia", pose: "izq", pantalla: "ica-preparacion", texto: "Y con preparación física llegas fuerte a tu cirugía y te cuidas para no volver a lesionarte." },
  { quien: "ica", pose: "chica", pantalla: "ica-camino", texto: "El mismo equipo te acompaña del diagnóstico a la recuperación. Nunca estás solo." },
  { quien: "ica", pose: "grande", pantalla: "ica-prevision", texto: "Y muy pronto abrimos nuestro nuevo centro, en avenida España 998, en Curicó." },
  { quien: "ipo", pose: "chica", pantalla: "ipo-3d", texto: "¿Te duele algo y no sabes qué examen necesitas? Me muestras en el cuerpo en 3D dónde te duele, y te propongo los exámenes, a cualquier hora." },
  { quien: "ica", pose: "izq", pantalla: "solo-final", texto: "Agenda tu hora en reservas punto icarticular punto cl, visita nuestra web y descarga la app HypokratIA. ¡Vuelve a moverte sin dolor!" },
];

// ── Un avatar solo (conoce1..4.icarticular.cl): 20 a 30 s, para la sala de espera y redes ──
// Solo lo que hoy hace cada uno (sin cifras inventadas).
// pose: dónde se pone el avatar según lo que muestra la pantalla de atrás:
//   grande (el avatar manda) · izq / der (al lado) · chica (la pantalla manda: fotos, pasos)
const GUION_SOLO = {
  ica: [
    { quien: "ica", pose: "grande", pantalla: "ica1-hola", texto: "Hola, soy Ica, la recepcionista virtual del Instituto de Cirugía Articular." },
    { quien: "ica", pose: "izq", pantalla: "ica1-24h", texto: "Te busco hora cuando tú quieras: de día, de noche o el fin de semana." },
    { quien: "ica", pose: "chica", pantalla: "ica1-pasos", texto: "Me cuentas qué te pasa, eliges al especialista y la hora, y queda confirmada." },
    { quien: "ica", pose: "der", pantalla: "ica1-avisos", texto: "En la app MiSalud te recuerdo tu hora el día antes y una hora antes." },
    { quien: "ica", pose: "izq", pantalla: "ica1-llamado", texto: "Y cuando llegas, te llamamos por esta pantalla cuando es tu turno." },
    { quien: "ica", pose: "der", pantalla: "ica1-direccion", texto: "Te esperamos en avenida España 998, en Curicó." },
    { quien: "ica", pose: "izq", pantalla: "solo-final", texto: "Agenda tu hora en reservas punto icarticular punto cl, visita nuestra web y descarga la app HypokratIA para Android." },
  ],
  ipo: [
    { quien: "ipo", pose: "grande", pantalla: "ipo2-hola", texto: "Hola, soy Ipo, el asistente de traumatología del Instituto de Cirugía Articular." },
    { quien: "ipo", pose: "izq", pantalla: "ipo2-conversa", texto: "Me cuentas qué te duele, desde cuándo y cómo te afecta, y te hago las preguntas de un traumatólogo." },
    { quien: "ipo", pose: "chica", pantalla: "ipo-3d", texto: "Me muestras en el cuerpo en 3D dónde te duele: en la piel, en el músculo o en el hueso." },
    { quien: "ipo", pose: "der", pantalla: "ipo2-orden", texto: "Con eso te propongo los exámenes que necesitas, con una orden firmada por un médico." },
    { quien: "ipo", pose: "izq", pantalla: "ipo2-especialista", texto: "Y te digo con qué especialista conviene que te veas." },
    { quien: "ipo", pose: "der", pantalla: "ipo2-donde", texto: "Estoy a cualquier hora en app punto icarticular punto cl, y en la app HypokratIA." },
    { quien: "ipo", pose: "izq", pantalla: "solo-final", texto: "Agenda tu hora en reservas punto icarticular punto cl. Te esperamos en avenida España 998, en Curicó." },
  ],
  katia: [
    { quien: "katia", pose: "grande", pantalla: "katia3-hola", texto: "Hola, soy Katia, tu asistente en el portal del paciente." },
    { quien: "katia", pose: "der", pantalla: "portal", texto: "Te explico tu ficha clínica en palabras simples: tu diagnóstico, tus exámenes y tu tratamiento." },
    { quien: "katia", pose: "izq", pantalla: "recordatorios", texto: "Te recuerdo tus remedios, tus controles y tus horas." },
    { quien: "katia", pose: "der", pantalla: "katia3-cuidado", texto: "Y si cuidas a alguien, como a tu mamá o a tu hijo, también ves su información." },
    { quien: "katia", pose: "izq", pantalla: "katia3-sophia", texto: "Si quieres saber más de tu diagnóstico, te paso con Sophia, que te explica lo que dicen los estudios." },
    { quien: "katia", pose: "der", pantalla: "katia3-entra", texto: "Entra desde la app HypokratIA o en portal punto hipokratia punto health." },
    { quien: "katia", pose: "izq", pantalla: "solo-final", texto: "Agenda tu hora en reservas punto icarticular punto cl, y descarga la app HypokratIA." },
  ],
  sophia: [
    { quien: "sophia", pose: "grande", pantalla: "sophia4-hola", texto: "Hola, soy Sophia, la investigadora del Instituto de Cirugía Articular." },
    { quien: "sophia", pose: "izq", pantalla: "sophia4-busca", texto: "Cuando tienes una pregunta sobre una lesión o un tratamiento, busco los estudios científicos en bases como PubMed y SciELO." },
    { quien: "sophia", pose: "chica", pantalla: "aprende", texto: "Y te explico en simple lo que dicen, para que entiendas tus opciones." },
    { quien: "sophia", pose: "der", pantalla: "sophia4-caso", texto: "Si vienes de Ipo o de Katia, ya sé tu diagnóstico y te respondo sobre tu caso." },
    { quien: "sophia", pose: "izq", pantalla: "sophia4-aprende", texto: "También me encuentras en Hipokratia Aprende, en aprende punto hipokratia punto health." },
    { quien: "sophia", pose: "der", pantalla: "sophia4-aviso", texto: "Es información para que aprendas: no reemplaza la consulta con tu médico." },
    { quien: "sophia", pose: "izq", pantalla: "solo-final", texto: "Agenda tu hora en reservas punto icarticular punto cl, visita nuestra web y descarga la app HypokratIA." },
  ],
};

export const GUION = SOLO && GUION_SOLO[SOLO] ? GUION_SOLO[SOLO] : esICA ? GUION_ICA : GUION_HIPOKRATIA;
/** Guion corto de un avatar (null si aún no tiene) */
export const guionSolo = (k) => GUION_SOLO[k] || null;

/**
 * ICA: pone en el guion los nombres del equipo activo (equipo.js), 2 por servicio
 * en cada reproducción, rotando. Sin respuesta de la ficha, queda el texto fijo.
 */
export async function prepararGuionIca() {
  if (!esICA || SOLO) return;
  const { cargarEquipo, EQUIPO, nombreVoz, area, juntar } = await import("./equipo.js");
  if (!(await cargarEquipo())) return;
  const fila = (pantalla) => GUION_ICA.find((g) => g.pantalla === pantalla);
  const medicos = EQUIPO.medicos.map((p) => (area(p) ? `${nombreVoz(p)}, ${area(p)}` : nombreVoz(p)));
  fila("ica-equipo").texto = `Te atienden ${juntar(medicos)}. También vemos traumatología general.`;
  if (EQUIPO.kine.length) {
    fila("ica-kine").texto = `La recuperación es tan importante como la operación. En kinesiología te acompaña${EQUIPO.kine.length > 1 ? "n" : ""} ${juntar(EQUIPO.kine.map(nombreVoz))}, desde el primer día hasta que vuelves a caminar, a trabajar o a tu deporte.`;
  }
  if (EQUIPO.preparador.length) {
    fila("ica-preparacion").texto = `Y con preparación física, junto a ${juntar(EQUIPO.preparador.map(nombreVoz))}, llegas fuerte a tu cirugía y te cuidas para no volver a lesionarte.`;
  }
}

export const enPantalla = (t) =>
  t
    .replace("contacto arroba hipokratia punto health", "contacto@hipokratia.health")
    .replace(/(\d{1,3}(?:\.\d{3})+) pesos/g, "$$$1")
    // cualquier dirección dicha en voz: "app punto icarticular punto cl" → "app.icarticular.cl"
    .replace(/\b([a-z0-9-]+(?: punto [a-z0-9-]+)+)\b/gi, (m) => (m.includes(" punto ") ? m.split(" punto ").join(".") : m))
    .replace("las veinticuatro horas", "las 24 horas");

/** Al tocar un avatar en el carrusel, la escena parte en su primera frase */
export const inicioDe = (quien) => Math.max(0, GUION.findIndex((g) => g.quien === quien));
