import { Elysia, t } from "elysia";
import * as db from "../database";

const deps = ["Vendas", "Marketing", "RH", "TI"] as const;

export const funcionariosRoutes = new Elysia({ prefix: "/api/funcionarios" })
  .get("/", async ({ query }) => {
    let lista = query.nome
      ? await db.buscarPorNome(query.nome as string)
      : query.departamento
      ? await db.buscarPorDepartamento(query.departamento as string)
      : await db.listarTodos();
    return { sucesso: true, dados: lista, total: lista.length };
  })
  .get("/estatisticas", async () => ({ sucesso: true, dados: await db.estatisticas() }))
  .get("/:id", async ({ params, set }) => {
    const f = await db.buscarPorId(params.id);
    if (!f) { set.status = 404; return { sucesso: false, erro: "Nao encontrado" }; }
    return { sucesso: true, dados: f };
  })
  .post("/", async ({ body, set }) => {
    const lista = await db.listarTodos();
    const existe = lista.some(f => f.email === (body as any).email);
    if (existe) { set.status = 409; return { sucesso: false, erro: "E-mail ja cadastrado" }; }
    const novo = await db.criar(body as any);
    set.status = 201;
    return { sucesso: true, dados: novo, mensagem: "Funcionario adicionado!" };
  }, {
    body: t.Object({
      nome: t.String({ minLength: 2 }),
      cargo: t.String({ minLength: 2 }),
      departamento: t.Union(deps.map(d => t.Literal(d))),
      email: t.String({ format: "email" }),
      telefone: t.String({ minLength: 6 }),
    })
  })
  .put("/:id", async ({ params, body, set }) => {
    const atualizado = await db.atualizar(params.id, body as any);
    if (!atualizado) { set.status = 404; return { sucesso: false, erro: "Nao encontrado" }; }
    return { sucesso: true, dados: atualizado, mensagem: "Atualizado com sucesso!" };
  }, {
    body: t.Partial(t.Object({
      nome: t.String({ minLength: 2 }),
      cargo: t.String({ minLength: 2 }),
      departamento: t.Union(deps.map(d => t.Literal(d))),
      email: t.String({ format: "email" }),
      telefone: t.String({ minLength: 6 }),
    }))
  })
  .delete("/:id", async ({ params, set }) => {
    if (!await db.eliminar(params.id)) { set.status = 404; return { sucesso: false, erro: "Nao encontrado" }; }
    return { sucesso: true, mensagem: "Eliminado com sucesso!" };
  });