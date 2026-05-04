import { db } from "./db";
import { funcionarios } from "./schema";
import { eq, ilike } from "drizzle-orm";

export async function listarTodos() {
  return await db.select().from(funcionarios);
}

export async function buscarPorId(id: string) {
  const result = await db.select().from(funcionarios)
    .where(eq(funcionarios.id, parseInt(id)));
  return result[0] ?? null;
}

export async function buscarPorNome(nome: string) {
  return await db.select().from(funcionarios)
    .where(ilike(funcionarios.nome, `%${nome}%`));
}

export async function buscarPorDepartamento(dep: string) {
  return await db.select().from(funcionarios)
    .where(ilike(funcionarios.departamento, dep));
}

export async function criar(dados: any) {
  const result = await db.insert(funcionarios).values({
    ...dados,
    criadoEm: new Date(),
    atualizadoEm: new Date(),
  }).returning();
  return result[0];
}

export async function atualizar(id: string, dados: any) {
  const result = await db.update(funcionarios)
    .set({ ...dados, atualizadoEm: new Date() })
    .where(eq(funcionarios.id, parseInt(id)))
    .returning();
  return result[0] ?? null;
}

export async function eliminar(id: string) {
  const result = await db.delete(funcionarios)
    .where(eq(funcionarios.id, parseInt(id)))
    .returning();
  return result.length > 0;
}

export async function estatisticas() {
  const todos = await listarTodos();
  return {
    total: todos.length,
    porDepartamento: todos.reduce<Record<string, number>>((acc, f) => {
      acc[f.departamento] = (acc[f.departamento] || 0) + 1;
      return acc;
    }, {})
  };
}