export type TipoCondicao =
  | "Amedrontado"
  | "Envenenado"
  | "Queimando"
  | "Paralisado"
  | "Lentidão"
  | "Caído"
  | "Vulnerável"
  | "Sangrando"
  | "Atordoado";

export interface Condicao {
  nome: TipoCondicao;
  duracao: number; // Turnos restantes
  danoOpcional?: number; // Usado para Queimando / Envenenado / Sangrando
  danoPorTurno?: number; // Alias legado compatível com danoOpcional
  stacks?: number; // Usado para escalar Envenenamento / Sangramento
}
