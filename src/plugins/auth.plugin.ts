import { Elysia } from "elysia";
import { validarToken, type JwtPayload } from "../services/auth.service";

export const authPlugin = new Elysia({ name: "auth-plugin" })
  .resolve({ as: "global" }, ({ request, set }) => {
    const authHeader = request.headers.get("authorization") ?? "";
    const token = authHeader.startsWith("Bearer ")
      ? authHeader.slice(7).trim()
      : null;

    if (!token) {
      set.status = 401;
      throw new Error("Token em falta. Inclua Authorization: Bearer <token>");
    }

    let payload: JwtPayload;
    try {
      payload = validarToken(token);
    } catch {
      set.status = 401;
      throw new Error("Token invalido ou expirado.");
    }

    return { utilizadorAtual: payload };
  });

export const adminPlugin = new Elysia({ name: "admin-plugin" })
  .use(authPlugin)
  .resolve({ as: "global" }, ({ utilizadorAtual, set }) => {
    if (utilizadorAtual.papel !== "admin") {
      set.status = 403;
      throw new Error("Acesso reservado a administradores.");
    }
    return {};
  });