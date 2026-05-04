import { db } from "../db";
import { utilizadores } from "../schema";
import { eq } from "drizzle-orm";
import { sign, verify } from "jsonwebtoken";

const JWT_SECRET = process.env.JWT_SECRET ?? "sgp-dev-secret-mude-em-producao";
const JWT_EXPIRY = process.env.JWT_EXPIRY  ?? "8h";

export interface JwtPayload {
  sub:   number;
  email: string;
  papel: string;
}

export async function hashSenha(senha: string): Promise<string> {
  return Bun.password.hash(senha, { algorithm: "bcrypt", cost: 10 });
}

export async function verificarSenha(senha: string, hash: string): Promise<boolean> {
  return Bun.password.verify(senha, hash);
}

export function gerarToken(payload: JwtPayload): string {
  return sign(payload, JWT_SECRET, { expiresIn: JWT_EXPIRY } as any);
}

export function validarToken(token: string): JwtPayload {
  return verify(token, JWT_SECRET) as JwtPayload;
}

export async function registarUtilizador(dados: {
  nome:   string;
  email:  string;
  senha:  string;
  papel?: string;
}) {
  const existente = await db.select()
    .from(utilizadores)
    .where(eq(utilizadores.email, dados.email))
    .limit(1);

  if (existente.length > 0) throw new Error("EMAIL_DUPLICADO");

  const senhaHash = await hashSenha(dados.senha);

  const [novo] = await db.insert(utilizadores).values({
    nome:         dados.nome,
    email:        dados.email,
    senhaHash,
    papel:        dados.papel ?? "utilizador",
    criadoEm:     new Date(),
    atualizadoEm: new Date(),
  }).returning();

  return novo;
}

export async function autenticarUtilizador(email: string, senha: string) {
  const [utilizador] = await db.select()
    .from(utilizadores)
    .where(eq(utilizadores.email, email))
    .limit(1);

  if (!utilizador) throw new Error("CREDENCIAIS_INVALIDAS");

  const senhaValida = await verificarSenha(senha, utilizador.senhaHash);
  if (!senhaValida) throw new Error("CREDENCIAIS_INVALIDAS");

  const token = gerarToken({
    sub:   utilizador.id,
    email: utilizador.email,
    papel: utilizador.papel,
  });

  return {
    token,
    utilizador: {
      id:    utilizador.id,
      nome:  utilizador.nome,
      email: utilizador.email,
      papel: utilizador.papel,
    },
  };
}