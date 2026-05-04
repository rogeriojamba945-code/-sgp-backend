import { Elysia } from "elysia";

export const wwwForcePlugin = new Elysia({ name: "www-force-plugin" })
  .onRequest(({ request, set }) => {
    if (process.env.NODE_ENV !== "production") return;

    const url  = new URL(request.url);
    const host = url.hostname;

    if (host.startsWith("www.") || /^\d|^localhost$/.test(host)) return;

    const destino = `${url.protocol}//www.${host}${url.pathname}${url.search}`;
    set.status = 301;
    set.headers["Location"] = destino;
    return new Response(null, { status: 301, headers: { Location: destino } });
  });
