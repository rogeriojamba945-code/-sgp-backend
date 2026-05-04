import { Elysia, t } from "elysia";
import { registarUtilizador, autenticarUtilizador } from "../services/auth.service";
import { authPlugin } from "../plugins/auth.plugin";

export const authRoute = new Elysia({ prefix: "/auth" })

  .post("/registo", async ({ body, set }) => {
    try {
      const novo = await registarUtilizador({
        nome:  body.nome,
        email: body.email,
        senha: body.senha,
        papel: body.papel,
      });
      set.status = 201;
      return {
        sucesso: true,
        mensagem: "Utilizador criado com sucesso.",
        dados: { id: novo.id, nome: novo.nome, email: novo.email, papel: novo.papel },
      };
    } catch (err: any) {
      if (err.message === "EMAIL_DUPLICADO") {
        set.status = 409;
        return { sucesso: false, erro: "Este e-mail já está registado." };
      }
      throw err;
    }
  }, {
    body: t.Object({
      nome:  t.String({ minLength: 2 }),
      email: t.String({ format: "email" }),
      senha: t.String({ minLength: 6 }),
      papel: t.Optional(t.Union([t.Literal("admin"), t.Literal("utilizador")])),
    }),
    detail: { summary: "Registar novo utilizador", tags: ["Autenticação"] },
  })

  .post("/login", async ({ body, set }) => {
    try {
      const resultado = await autenticarUtilizador(body.email, body.senha);
      return { sucesso: true, mensagem: "Login efectuado com sucesso.", dados: resultado };
    } catch (err: any) {
      if (err.message === "CREDENCIAIS_INVALIDAS") {
        set.status = 401;
        return { sucesso: false, erro: "E-mail ou senha incorrectos." };
      }
      throw err;
    }
  }, {
    body: t.Object({
      email: t.String({ format: "email" }),
      senha: t.String({ minLength: 1 }),
    }),
    detail: { summary: "Login — obter token JWT", tags: ["Autenticação"] },
  })

  .use(authPlugin)
  .get("/eu", (ctx) => {
    const utilizadorAtual = (ctx as any).utilizadorAtual;
    return { sucesso: true, dados: utilizadorAtual };
  }, {
    detail: { summary: "Dados do utilizador autenticado", tags: ["Autenticação"], security: [{ bearerAuth: [] }] },
  });