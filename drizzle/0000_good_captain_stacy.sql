CREATE TABLE "funcionarios" (
	"id" serial PRIMARY KEY NOT NULL,
	"nome" text NOT NULL,
	"cargo" text NOT NULL,
	"departamento" text NOT NULL,
	"email" text NOT NULL,
	"telefone" text,
	"criado_em" timestamp DEFAULT now(),
	"atualizado_em" timestamp DEFAULT now(),
	CONSTRAINT "funcionarios_email_unique" UNIQUE("email")
);
