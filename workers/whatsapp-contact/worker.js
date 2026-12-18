const MESSAGES = {
  "/duda": "Hola, tengo una duda sobre Cancionero.",
  "/reporte": "Hola, quiero reportar un problema o fallo en Cancionero.",
  "/idea": "Hola, tengo una sugerencia para Cancionero o quiero aportar un canto o sus acordes.",
  "/instalacion": "Hola, necesito orientación para instalar Cancionero en mi dispositivo."
};

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (request.method !== "GET" && request.method !== "HEAD") {
      return new Response("Método no permitido", {
        status: 405,
        headers: {
          "Allow": "GET, HEAD",
          "Cache-Control": "no-store",
          "X-Robots-Tag": "noindex, nofollow"
        }
      });
    }

    const message = MESSAGES[url.pathname.replace(/\/$/, "")];
    const phone = env.WHATSAPP_NUMBER;

    if (!message || !/^\d{10,15}$/.test(phone || "")) {
      return new Response("Enlace de contacto no disponible", {
        status: 404,
        headers: {
          "Cache-Control": "no-store",
          "X-Robots-Tag": "noindex, nofollow"
        }
      });
    }

    const destination = new URL("https://wa.me/" + phone);
    destination.searchParams.set("text", message);

    return new Response(null, {
      status: 302,
      headers: {
        "Location": destination.toString(),
        "Cache-Control": "no-store, private",
        "Referrer-Policy": "no-referrer",
        "X-Content-Type-Options": "nosniff",
        "X-Robots-Tag": "noindex, nofollow"
      }
    });
  }
};
