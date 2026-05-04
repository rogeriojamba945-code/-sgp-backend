export interface Funcionario {
  id: string;
  nome: string;
  cargo: string;
  departamento: "Vendas" | "Marketing" | "RH" | "TI";
  email: string;
  telefone: string;
  criadoEm: string;
  atualizadoEm: string;
}

export interface ApiResponse<T> {
  sucesso: boolean;
  dados?: T;
  mensagem?: string;
  erro?: string;
  total?: number;
}