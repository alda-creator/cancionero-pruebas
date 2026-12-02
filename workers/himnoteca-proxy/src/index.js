const ALLOWED_HOSTS = new Set(["himnoteca.com", "www.himnoteca.com"]);
const ALLOWED_ORIGINS = new Set([
  "https://alda-creator.github.io",
  "http://localhost:8787"
]);
const MAX_HTML_BYTES = 2 * 1024 * 1024;
const UPSTREAM_TIMEOUT_MS = 10000;

function json(data, status, origin) {
  const headers = {
    "content-type": "application/json; charset=utf-8",
    "cache-control": "no-store",
    "x-content-type-options": "nosniff",
    "vary": "Origin"
  };
  if (origin && ALLOWED_ORIGINS.has(origin)) {
    headers["access-control-allow-origin"] = origin;
    headers["access-control-allow-methods"] = "GET, OPTIONS";
    headers["access-control-allow-headers"] = "Content-Type";
  }
  return new Response(JSON.stringify(data), { status, headers });
}

async function fetchHimnotecaWithSafeRedirects(initialUrl, signal) {
  let currentUrl = initialUrl;
  const maxRedirects = 3;
  for (let redirects = 0; redirects <= maxRedirects; redirects++) {
    const response = await fetch(currentUrl, {
      method: "GET",
      redirect: "manual",
      signal,
      headers: { "Accept": "text/html" }
    });
    if (![301, 302, 303, 307, 308].includes(response.status)) {
      return { response, finalUrl: currentUrl };
    }
    const location = response.headers.get("location");
    if (!location) {
      return { error: "Himnoteca intentó redirigir la página sin indicar un destino." };
    }
    let nextUrl;
    try { nextUrl = new URL(location, currentUrl); }
    catch (_) { return { error: "Himnoteca devolvió una dirección de redirección no válida." }; }
    const validated = validateTarget(nextUrl.href);
    if (!validated.ok) {
      return { error: "Se bloqueó una redirección fuera de las páginas HTTPS permitidas de Himnoteca." };
    }
    if (redirects === maxRedirects) {
      return { error: "Himnoteca realizó demasiadas redirecciones." };
    }
    currentUrl = validated.url;
  }
  return { error: "No fue posible resolver la dirección de Himnoteca." };
}

async function readHtmlWithinLimit(response) {
  if (!response.body) return "";
  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let totalBytes = 0;
  let html = "";

  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      totalBytes += value.byteLength;
      if (totalBytes > MAX_HTML_BYTES) {
        try { await reader.cancel(); } catch (_) {}
        return null;
      }
      html += decoder.decode(value, { stream: true });
    }
    html += decoder.decode();
    return html;
  } finally {
    try { reader.releaseLock(); } catch (_) {}
  }
}

function validateTarget(value) {
  let url;
  try { url = new URL(value); }
  catch (_) { return { ok: false, error: "La URL de Himnoteca no es válida." }; }

  if (url.protocol !== "https:" || !ALLOWED_HOSTS.has(url.hostname.toLowerCase()) ||
      url.port || url.username || url.password) {
    return { ok: false, error: "Solo se permiten páginas HTTPS de himnoteca.com." };
  }

  const parts = url.pathname.split("/").filter(Boolean);
  const allowedCatalogs = new Set(["1745249736-dulces-alabanzas-2025", "himnario-id7"]);
  const isCatalogIndex = parts.length === 2 && parts[0] === "himnarios" && allowedCatalogs.has(parts[1]);
  const isIndividualSong = parts.length === 4 && parts[0] === "himnarios" &&
    /^\\d+-[^/]+$/.test(parts[3]);
  if (!isCatalogIndex && !isIndividualSong) {
    return { ok: false, error: "La URL no corresponde a un catálogo autorizado ni a un canto individual de Himnoteca." };
  }
  url.hash = "";
  return { ok: true, url: url.href };
}

export default {
  async fetch(request, env) {
    const origin = request.headers.get("Origin") || "";
    const url = new URL(request.url);

    if (request.method === "OPTIONS") {
      if (!ALLOWED_ORIGINS.has(origin)) return json({ ok: false, error: "Origen no autorizado." }, 403, "");
      return new Response(null, {
        status: 204,
        headers: {
          "access-control-allow-origin": origin,
          "access-control-allow-methods": "GET, OPTIONS",
          "access-control-allow-headers": "Content-Type",
          "access-control-max-age": "86400",
          "vary": "Origin"
        }
      });
    }

    if (request.method !== "GET") return json({ ok: false, error: "Método no permitido." }, 405, origin);
    if (!ALLOWED_ORIGINS.has(origin)) return json({ ok: false, error: "Origen no autorizado." }, 403, "");
    if (url.pathname !== "/himnoteca") return json({ ok: false, error: "Ruta no encontrada." }, 404, origin);

    // Cloudflare overwrites this header at its edge. The binding provides an
    // approximate per-IP ceiling to discourage automated bulk retrieval.
    const clientIp = request.headers.get("cf-connecting-ip") || "";
    if (!clientIp || !env || !env.HIMNOTECA_RATE_LIMITER ||
        typeof env.HIMNOTECA_RATE_LIMITER.limit !== "function") {
      return json({ ok: false, error: "El control de uso del servicio no está disponible." }, 503, origin);
    }
    const { success } = await env.HIMNOTECA_RATE_LIMITER.limit({ key: clientIp });
    if (!success) {
      return json({ ok: false, error: "Se alcanzó el límite temporal de consultas. Intenta nuevamente en un minuto." }, 429, origin);
    }

    const target = validateTarget(url.searchParams.get("url") || "");
    if (!target.ok) return json({ ok: false, error: target.error }, 400, origin);

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), UPSTREAM_TIMEOUT_MS);
    try {
      const fetched = await fetchHimnotecaWithSafeRedirects(target.url, controller.signal);
      if (fetched.error) return json({ ok: false, error: fetched.error }, 502, origin);
      const upstream = fetched.response;
      if (!upstream.ok) {
        return json({ ok: false, error: "Himnoteca respondió HTTP " + upstream.status + " al consultar la página." }, 502, origin);
      }

      const contentType = upstream.headers.get("content-type") || "";
      if (!/text\/html/i.test(contentType)) {
        return json({ ok: false, error: "Himnoteca no devolvió un documento HTML." }, 502, origin);
      }
      const declaredLength = Number(upstream.headers.get("content-length") || 0);
      if (declaredLength > MAX_HTML_BYTES) {
        return json({ ok: false, error: "La página supera el tamaño máximo permitido." }, 413, origin);
      }

      const html = await readHtmlWithinLimit(upstream);
      if (html === null) {
        return json({ ok: false, error: "La página supera el tamaño máximo permitido." }, 413, origin);
      }
      if (!/<html[\s>]/i.test(html) || !/<\/html\s*>/i.test(html)) {
        return json({ ok: false, error: "La respuesta de Himnoteca no parece ser una página HTML completa." }, 502, origin);
      }

      return new Response(JSON.stringify({ ok: true, html, sourceUrl: target.url, finalUrl: fetched.finalUrl }), {
        status: 200,
        headers: {
          "content-type": "application/json; charset=utf-8",
          "cache-control": "no-store",
          "x-content-type-options": "nosniff",
          "access-control-allow-origin": origin,
          "vary": "Origin"
        }
      });
    } catch (error) {
      const timedOut = error && error.name === "AbortError";
      return json({
        ok: false,
        error: timedOut ? "Himnoteca tardó más de 10 segundos en responder." : "Falló la conexión con Himnoteca antes de recibir una respuesta. Revisa la disponibilidad del sitio e inténtalo nuevamente."
      }, 502, origin);
    } finally {
      clearTimeout(timeout);
    }
  }
};

export { validateTarget, MAX_HTML_BYTES };
