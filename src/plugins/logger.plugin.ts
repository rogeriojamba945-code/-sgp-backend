import { Elysia } from "elysia";

export const loggerPlugin = new Elysia({ name: "logger-plugin" })
  .onRequest(({ request }) => {
    (request as any).startTime = performance.now();
  })
  .onAfterHandle(({ request, set }) => {
    const startTime = (request as any).startTime ?? performance.now();
    const duration  = performance.now() - startTime;

    const method = request.method;
    const url    = new URL(request.url).pathname;
    const status = (set.status as number) ?? 200;

    let cor = "\x1b[32m";
    if (status >= 500) { cor = "\x1b[31m"; }
    else if (status >= 400) { cor = "\x1b[33m"; }
    else if (status >= 300) { cor = "\x1b[36m"; }
    const reset = "\x1b[0m";

    const ts = new Date().toISOString();
    console.log(`[${ts}] ${method.padEnd(6)} ${url.padEnd(30)} ${cor}${status}${reset} ${duration.toFixed(2)}ms`);
  });