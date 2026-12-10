// diaryGuide.ts — Fase 4.5: Indexador Ecológico, Rastreamento Reverso e [★ Alvo de Caça]
//
// Conecta o Ferreiro, o Catálogo de Drops, as Expedições e o Bestiário para transformar
// o Diário do Explorador em um guia de campo dedutivo consultável durante a run ([D]),
// preservando 100% da regra anti-spoiler nas portas da masmorra.

import { listaArmas, listaArmaduras, listaAcessorios } from "./artefacts.js";
import { getDropsDaCriatura, obterFontesDoMaterial } from "./drops.js";
import { expeditions, type ExpeditionId } from "./expeditions.js";
import type { AlvoDeCaca } from "./saveData.js";

export interface LocalizacaoCriatura {
  expedicaoId: ExpeditionId;
  expedicaoNome: string;
  corTema: string;
  andares: number[];
  ehBoss: boolean;
}

export interface UsoEmReceita {
  nome: string;
  categoria: "Arma" | "Armadura" | "Acessório";
  qtd: number;
  exclusivaDe?: string;
}

export interface ProgressoMaterialAlvo {
  nome: string;
  noBau: number;
  naSacola: number;
  total: number;
  necessario: number;
  faltam: number;
}

export interface StatusAlvoDeCaca {
  alvo: AlvoDeCaca;
  categoriaReceita?: "Arma" | "Armadura" | "Acessório";
  materiais: ProgressoMaterialAlvo[];
  materiaisFaltantes: Set<string>;
  todosMateriais: Set<string>;
  /** Criaturas que derrubam pelo menos 1 material ainda faltante deste alvo. */
  criaturasPrioritarias: Set<string>;
  /** Todas as criaturas que derrubam algum material deste alvo (mesmo já completo). */
  todasCriaturasDoAlvo: Set<string>;
  completo: boolean;
}

export interface FonteMaterialDiario {
  monstro: string;
  visto: boolean;
  rotulo: string;
  onde: string;
}

export interface EntradaFaunaExpedicao {
  nome: string;
  visto: boolean;
  ehBoss: boolean;
  andares: number[];
}

/** Localiza em quais expedições e andares uma criatura habita. */
export function localizarCriaturaNasExpedicoes(nomeMonstro: string): LocalizacaoCriatura[] {
  const resultado: LocalizacaoCriatura[] = [];

  if (nomeMonstro === "Guarda Real Esqueleto") {
    const exp = expeditions.ancient_dungeon;
    return [{ expedicaoId: exp.id, expedicaoNome: exp.nome, corTema: exp.corTema, andares: [10], ehBoss: false }];
  }
  if (nomeMonstro === "Eco Abissal") {
    const exp = expeditions.shadow_realm;
    return [{ expedicaoId: exp.id, expedicaoNome: exp.nome, corTema: exp.corTema, andares: [10], ehBoss: false }];
  }

  for (const exp of Object.values(expeditions)) {
    const andaresComuns: number[] = [];
    for (const [andarStr, lista] of Object.entries(exp.monstrosPorAndar)) {
      if (lista.includes(nomeMonstro)) andaresComuns.push(Number(andarStr));
    }
    if (andaresComuns.length > 0) {
      andaresComuns.sort((a, b) => a - b);
      resultado.push({
        expedicaoId: exp.id,
        expedicaoNome: exp.nome,
        corTema: exp.corTema,
        andares: andaresComuns,
        ehBoss: false,
      });
    }

    const andaresBoss: number[] = [];
    for (const [andarStr, lista] of Object.entries(exp.bossesPorAndar)) {
      if (lista.includes(nomeMonstro)) andaresBoss.push(Number(andarStr));
    }
    if (andaresBoss.length > 0) {
      andaresBoss.sort((a, b) => a - b);
      resultado.push({
        expedicaoId: exp.id,
        expedicaoNome: exp.nome,
        corTema: exp.corTema,
        andares: andaresBoss,
        ehBoss: true,
      });
    }
  }

  return resultado;
}

function formatarFaixaAndares(andares: number[], ehBoss: boolean): string {
  if (andares.length === 0) return "";
  const prefixo = ehBoss ? "Chefe do Andar " : andares.length === 1 ? "Andar " : "Andares ";
  return `${prefixo}${andares.join(", ")}`;
}

/** Resumo legível de onde encontrar uma criatura (ex.: "Montanha de Gelo · Andar 3"). */
export function resumirLocalizacaoCriatura(nomeMonstro: string): string {
  const locs = localizarCriaturaNasExpedicoes(nomeMonstro);
  if (locs.length === 0) return "Regiões Profundas";
  return locs
    .map((l) => `${l.expedicaoNome} · ${formatarFaixaAndares(l.andares, l.ehBoss)}`)
    .join(" / ");
}

/** Verifica se uma criatura é Boss em alguma expedição. */
export function criaturaEhBoss(nomeMonstro: string): boolean {
  return localizarCriaturaNasExpedicoes(nomeMonstro).some((l) => l.ehBoss);
}

/** Busca a receita de forja de uma Arma, Armadura ou Acessório pelo nome. */
export function obterReceitaEquipamento(nomeItem: string): {
  nome: string;
  categoria: "Arma" | "Armadura" | "Acessório";
  receita: Record<string, number>;
} | null {
  const w = listaArmas[nomeItem];
  if (w?.receita) return { nome: w.name, categoria: "Arma", receita: w.receita };
  const arm = listaArmaduras[nomeItem];
  if (arm?.receita) return { nome: arm.name, categoria: "Armadura", receita: arm.receita };
  const acc = listaAcessorios[nomeItem];
  if (acc?.receita) return { nome: acc.name, categoria: "Acessório", receita: acc.receita };
  return null;
}

/** Lista todas as receitas do Ferreiro que utilizam determinado material. */
export function listarReceitasQueUsamMaterial(nomeMaterial: string): UsoEmReceita[] {
  const usos: UsoEmReceita[] = [];

  for (const w of Object.values(listaArmas)) {
    const q = w.receita?.[nomeMaterial];
    if (q) {
      const item: UsoEmReceita = { nome: w.name, categoria: "Arma", qtd: q };
      if (w.exclusivaDe) item.exclusivaDe = w.exclusivaDe;
      usos.push(item);
    }
  }
  for (const a of Object.values(listaArmaduras)) {
    const q = a.receita?.[nomeMaterial];
    if (q) {
      const item: UsoEmReceita = { nome: a.name, categoria: "Armadura", qtd: q };
      if (a.exclusivaDe) item.exclusivaDe = a.exclusivaDe;
      usos.push(item);
    }
  }
  for (const ac of Object.values(listaAcessorios)) {
    const q = ac.receita?.[nomeMaterial];
    if (q) {
      const item: UsoEmReceita = { nome: ac.name, categoria: "Acessório", qtd: q };
      if (ac.exclusivaDe) item.exclusivaDe = ac.exclusivaDe;
      usos.push(item);
    }
  }

  return usos;
}

/** Lista as fontes de um material respeitando o nevoeiro de descoberta (`monstrosVistos`). */
export function descreverFontesDoMaterial(nomeMaterial: string, monstrosVistos: string[]): FonteMaterialDiario[] {
  const vistos = new Set(monstrosVistos);
  const monstros = obterFontesDoMaterial(nomeMaterial);
  return monstros.map((m) => {
    const visto = vistos.has(m);
    const onde = resumirLocalizacaoCriatura(m);
    return {
      monstro: m,
      visto,
      rotulo: visto ? m : "???",
      onde,
    };
  });
}

/** Calcula o progresso completo do [★ Alvo de Caça] somando o Baú da Vila e a Sacola da Run atual. */
export function calcularStatusAlvoDeCaca(
  alvo: AlvoDeCaca | null,
  dropsBau: Record<string, number>,
  sacolaRun: string[] = []
): StatusAlvoDeCaca | null {
  if (!alvo) return null;

  const contagemSacola: Record<string, number> = {};
  for (const m of sacolaRun) {
    contagemSacola[m] = (contagemSacola[m] ?? 0) + 1;
  }

  let mapaRequisitos: Record<string, number> = {};
  let categoriaReceita: "Arma" | "Armadura" | "Acessório" | undefined;

  if (alvo.tipo === "RECEITA") {
    const rec = obterReceitaEquipamento(alvo.nome);
    if (!rec) return null;
    mapaRequisitos = rec.receita;
    categoriaReceita = rec.categoria;
  } else {
    mapaRequisitos = { [alvo.nome]: 1 };
  }

  const materiais: ProgressoMaterialAlvo[] = [];
  const materiaisFaltantes = new Set<string>();
  const todosMateriais = new Set<string>();

  for (const [mat, req] of Object.entries(mapaRequisitos)) {
    const noBau = dropsBau[mat] ?? 0;
    const naSacola = contagemSacola[mat] ?? 0;
    const total = noBau + naSacola;
    const faltam = Math.max(0, req - total);
    todosMateriais.add(mat);
    if (faltam > 0) materiaisFaltantes.add(mat);
    materiais.push({
      nome: mat,
      noBau,
      naSacola,
      total,
      necessario: req,
      faltam,
    });
  }

  const criaturasPrioritarias = new Set<string>();
  const todasCriaturasDoAlvo = new Set<string>();

  for (const mat of todosMateriais) {
    for (const monstro of obterFontesDoMaterial(mat)) {
      todasCriaturasDoAlvo.add(monstro);
      if (materiaisFaltantes.has(mat)) {
        criaturasPrioritarias.add(monstro);
      }
    }
  }

  const status: StatusAlvoDeCaca = {
    alvo,
    materiais,
    materiaisFaltantes,
    todosMateriais,
    criaturasPrioritarias,
    todasCriaturasDoAlvo,
    completo: materiaisFaltantes.size === 0,
  };
  if (categoriaReceita) status.categoriaReceita = categoriaReceita;
  return status;
}

/** Verifica quais materiais de um monstro contribuem para o Alvo de Caça ativo. */
export function dropsRelevantesParaAlvo(
  nomeMonstro: string,
  statusAlvo: StatusAlvoDeCaca | null
): { drop: string; faltante: boolean; doAlvo: boolean }[] {
  const drops = getDropsDaCriatura(nomeMonstro);
  return drops.map((d) => ({
    drop: d,
    faltante: statusAlvo?.materiaisFaltantes.has(d) ?? false,
    doAlvo: statusAlvo?.todosMateriais.has(d) ?? false,
  }));
}

/** Calcula o progresso de descoberta da fauna nativa + chefes de uma expedição. */
export function calcularProgressoFaunaExpedicao(
  expId: ExpeditionId,
  monstrosVistos: string[]
): { descobertos: number; total: number; entradas: EntradaFaunaExpedicao[] } {
  const exp = expeditions[expId];
  const vistos = new Set(monstrosVistos);
  const mapa = new Map<string, EntradaFaunaExpedicao>();

  for (let andar = 1; andar <= exp.andares; andar++) {
    for (const m of exp.monstrosPorAndar[andar] ?? []) {
      const existente = mapa.get(m);
      if (existente) {
        if (!existente.andares.includes(andar)) existente.andares.push(andar);
      } else {
        mapa.set(m, { nome: m, visto: vistos.has(m), ehBoss: false, andares: [andar] });
      }
    }
  }

  for (let andar = 1; andar <= exp.andares; andar++) {
    for (const b of exp.bossesPorAndar[andar] ?? []) {
      const existente = mapa.get(b);
      if (existente) {
        existente.ehBoss = true;
        if (!existente.andares.includes(andar)) existente.andares.push(andar);
      } else {
        mapa.set(b, { nome: b, visto: vistos.has(b), ehBoss: true, andares: [andar] });
      }
    }
  }

  const entradas = Array.from(mapa.values());
  const descobertos = entradas.filter((e) => e.visto).length;
  return { descobertos, total: entradas.length, entradas };
}
