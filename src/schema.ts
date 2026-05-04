import { pgTable, serial, text, timestamp } from "drizzle-orm/pg-core";


export const funcionarios = pgTable("funcionarios", {
  id:           serial("id").primaryKey(),
  nome:         text("nome").notNull(),
  cargo:        text("cargo").notNull(),
  departamento: text("departamento").notNull(),
  email:        text("email").notNull().unique(),
  telefone:     text("telefone"),
  criadoEm:     timestamp("criado_em").defaultNow(),
  atualizadoEm: timestamp("atualizado_em").defaultNow(),
});

export type InsertFuncionario = typeof funcionarios.$inferInsert;
export type SelectFuncionario = typeof funcionarios.$inferSelect;


export const utilizadores = pgTable("utilizadores", {
  id:           serial("id").primaryKey(),
  nome:         text("nome").notNull(),
  email:        text("email").notNull().unique(),
  senhaHash:    text("senha_hash").notNull(),
  papel:        text("papel").notNull().default("utilizador"),
  criadoEm:     timestamp("criado_em").defaultNow(),
  atualizadoEm: timestamp("atualizado_em").defaultNow(),
});

export type InsertUtilizador = typeof utilizadores.$inferInsert;
export type SelectUtilizador = typeof utilizadores.$inferSelect;