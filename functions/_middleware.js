// Cloudflare Pages (antes "rewrites" por host en vercel.json):
//   conoce.icarticular.cl/            → ica.html  (video de ICA)
//   conoce1..4.icarticular.cl/        → ica.html  (un avatar solo; marca.js elige cuál)
//   planes.hipokratia.health/ , /inscribete , /terminos → planes.html
// Solo corre en esas rutas (public/_routes.json).
export async function onRequest({ request, next, env }) {
  const url = new URL(request.url);
  const host = url.hostname;
  let pagina = null;
  if (/^conoce[1-4]?\.icarticular\.cl$/.test(host) && url.pathname === "/") pagina = "/ica";
  if (host === "planes.hipokratia.health" && /^\/(inscribete|terminos)?\/?$/.test(url.pathname)) pagina = "/planes";
  if (!pagina) return next();
  return env.ASSETS.fetch(new Request(new URL(pagina, url), request));
}
