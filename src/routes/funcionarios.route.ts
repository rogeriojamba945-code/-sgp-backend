import { Elysia, t } from "elysia";
import * as db from "../database";
import { authPlugin, adminPlugin } from "../plugins/auth.plugin";

const deps = ["Vendas", "Marketing", "RH", "TI"] as const;

const bodyFuncionario = t.Object({
  nome:         t.String({ minLength: 2 }),
  cargo:        t.String({ minLength: 2 }),
  departamento: t.Union(deps.map((d) => t.Literal(d))),
  email:        t.String({ format: "email" }),
  telefone:     t.String({ minLength: 6 }),
});

export const funcionariosRoutes = new Elysia({ prefix: "/funcionarios" })

  // Leitura — qualquer utilizador autenticado
  .use(authPlugin)

  .get("/", async ({ query }) => {
    const lista = query.nome
      ? await db.buscarPorNome(query.nome as string)
      : query.departamento
      ? await db.buscarPorDepartamento(query.departamento as string)
      : await db.listarTodos();
    return { sucesso: true, dados: lista, total: lista.length };
  }, {
    query: t.Optional(t.Object({
      nome:         t.Optional(t.String()),
      departamento: t.Optional(t.String()),
    })),
    detail: { summary: "Listar funcionários", tags: ["Funcionários"], security: [{ bearerAuth: [] }] },
  })

  .get("/estatisticas", async () => ({
    sucesso: true, dados: await db.estatisticas()
  }), {
    detail: { summary: "Estatísticas", tags: ["Funcionários"], security: [{ bearerAuth: [] }] }
  })

  .get("/:id", async ({ params, set }) => {
    const f = await db.buscarPorId(params.id);
    if (!f) { set.status = 404; return { sucesso: false, erro: "Não encontrado" }; }
    return { sucesso: true, dados: f };
  }, {
    detail: { summary: "Buscar por ID", tags: ["Funcionários"], security: [{ bearerAuth: [] }] }
  })

  // Escrita — apenas admins
  .use(adminPlugin)

  .post("/", async ({ body, set }) => {
    const lista  = await db.listarTodos();
    const existe = lista.some((f) => f.email === body.email);
    if (existe) { set.status = 409; return { sucesso: false, erro: "E-mail já cadastrado" }; }
    const novo = await db.criar(body as any);
    set.status = 201;
    return { sucesso: true, dados: novo, mensagem: "Funcionário adicionado!" };
  }, {
    body: bodyFuncionario,
    detail: { summary: "Criar funcionário (admin)", tags: ["Funcionários"], security: [{ bearerAuth: [] }] }
  })

  .put("/:id", async ({ params, body, set }) => {
    const atualizado = await db.atualizar(params.id, body as any);
    if (!atualizado) { set.status = 404; return { sucesso: false, erro: "Não encontrado" }; }
    return { sucesso: true, dados: atualizado, mensagem: "Atualizado com sucesso!" };
  }, {
    body: t.Partial(bodyFuncionario),
    detail: { summary: "Atualizar funcionário (admin)", tags: ["Funcionários"], security: [{ bearerAuth: [] }] }
  })

  .delete("/:id", async ({ params, set }) => {
    if (!await db.eliminar(params.id)) { set.status = 404; return { sucesso: false, erro: "Não encontrado" }; }
    return { sucesso: true, mensagem: "Eliminado com sucesso!" };
  }, {
    detail: { summary: "Eliminar funcionário (admin)", tags: ["Funcionários"], security: [{ bearerAuth: [] }] }
  });