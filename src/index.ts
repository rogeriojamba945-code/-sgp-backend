import { Elysia } from "elysia";
import { cors }         from "@elysiajs/cors";
import { staticPlugin } from "@elysiajs/static";
import { swagger }      from "@elysiajs/swagger";

import { loggerPlugin }       from "./plugins/logger.plugin";
import { securityPlugin }     from "./plugins/security.plugin";
import { wwwForcePlugin }     from "./plugins/wwwForce.plugin";
import { authRoute }          from "./routes/auth.route";
import { funcionariosRoutes } from "./routes/funcionarios.route";

const PORT = Number(process.env.PORT) || 3000;

const app = new Elysia()

  .use(cors())
  .use(loggerPlugin)


  .use(securityPlugin)

  
  .use(cors({
    origin: process.env.NODE_ENV === "production"
      ? /\.meudominio\.com$/
      : true,
    methods:        ["GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS"],
    credentials:    true,
    allowedHeaders: ["Content-Type", "Authorization"],
   exposeHeaders: ["X-RateLimit-Remaining"],
    maxAge:         86400,
  }))

  // 4. Swagger com suporte a Bearer token
  .use(swagger({
    documentation: {
      info: { title: "SGP API", version: "1.0.0" },
      tags: [
        { name: "Autenticação", description: "Registo e login de utilizadores" },
        { name: "Funcionários", description: "CRUD de funcionários (requer JWT)" },
      ],
      components: {
        securitySchemes: {
          bearerAuth: {
            type:         "http",
            scheme:       "bearer",
            bearerFormat: "JWT",
          },
        },
      },
    },
  }))

  // 5. Ficheiros estáticos
  .use(staticPlugin({ assets: "public", prefix: "/" }))

  // 6. Rotas
  .group("/api", (api) =>
    api
      .use(wwwForcePlugin)
      .get("/", () => ({
        sistema:      "SGP - Sistema de Gerenciamento de Pessoal",
        versao:       "1.0.0",
        status:       "online",
        documentacao: "/swagger",
      }))
      .use(authRoute)
      .use(funcionariosRoutes)
  )

  // 7. Tratamento global de erros
  .onError(({ code, error, set }) => {
    if (code === "NOT_FOUND") {
      set.status = 404;
      return { sucesso: false, erro: "Rota não encontrada" };
    }
    if (code === "VALIDATION") {
      set.status = 422;
      return { sucesso: false, erro: "Validação falhou", detalhes: error.message };
    }
    if (code === "PARSE") {
      set.status = 400;
      return { sucesso: false, erro: "JSON inválido no corpo do pedido" };
    }
    if (code === "INVALID_COOKIE_SIGNATURE") {
      set.status = 401;
      return { sucesso: false, erro: "Assinatura de cookie inválida" };
    }
   if (set.status === 401) {
  return { sucesso: false, erro: (error as any).message ?? "Não autenticado" };
}
if (set.status === 403) {
  return { sucesso: false, erro: (error as any).message ?? "Acesso proibido" };
}
    console.error("\x1b[31m[ERRO CRÍTICO]\x1b[0m", error);
    set.status = 500;
    return { sucesso: false, erro: "Erro interno do servidor" };
  })

  .listen(PORT);

const url = `http://localhost:${PORT}`;
console.log(`
╔══════════════════════════════════════════════╗
║       SGP - Sistema de Gerenciamento         ║
║  Servidor : ${url.padEnd(34)}║
║  Swagger  : ${(url + "/swagger").padEnd(34)}║
╚══════════════════════════════════════════════╝
`);