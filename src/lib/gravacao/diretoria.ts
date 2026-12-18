// Gravação dos membros da diretoria (18/12/2026): criar, editar, remover (vai
// para a lixeira) e restaurar, com o registro de alterações no mesmo lote.
// Firestore e autor por parâmetro; sem server-only.
import type { Firestore } from "firebase-admin/firestore";
import { FieldValue } from "firebase-admin/firestore";
import { registrarNoLote, type AutorDaAlteracao } from "../log/alteracoes.ts";

export type DadosDoMembro = { nome: string; cargo: string; periodo: string; ordem: number; ativo: boolean; fotoMidiaId: string | null };
export type ErrosDoMembro = Partial<Record<"nome" | "cargo" | "periodo" | "ordem", string>>;

const LIMITES = { nome: 100, cargo: 100, periodo: 20 } as const;

// Lê o formulário. O período é livre (ex.: "2025-2027"), até 20 caracteres.
export function lerMembroDoFormulario(dados: FormData): { ok: true; dados: DadosDoMembro } | { ok: false; erros: ErrosDoMembro } {
  const texto = (chave: string) => (typeof dados.get(chave) === "string" ? (dados.get(chave) as string).trim().replace(/\s+/g, " ") : "");
  const nome = texto("nome");
  const cargo = texto("cargo");
  const periodo = texto("periodo");
  const ordemTexto = texto("ordem");
  const ordem = ordemTexto === "" ? 0 : Number(ordemTexto);
  const erros: ErrosDoMembro = {};
  if (!nome) erros.nome = "Escreva o nome.";
  else if (nome.length > LIMITES.nome) erros.nome = `O nome pode ter até ${LIMITES.nome} caracteres.`;
  if (!cargo) erros.cargo = "Escreva o cargo.";
  else if (cargo.length > LIMITES.cargo) erros.cargo = `O cargo pode ter até ${LIMITES.cargo} caracteres.`;
  if (!periodo) erros.periodo = "Escreva o período, por exemplo 2025-2027.";
  else if (periodo.length > LIMITES.periodo) erros.periodo = `O período pode ter até ${LIMITES.periodo} caracteres.`;
  if (!Number.isInteger(ordem) || ordem < 0 || ordem > 999) erros.ordem = "A ordem é um número inteiro de 0 a 999.";
  if (Object.keys(erros).length) return { ok: false, erros };
  const foto = texto("fotoMidiaId");
  return { ok: true, dados: { nome, cargo, periodo, ordem, ativo: dados.get("ativo") === "sim", fotoMidiaId: foto || null } };
}

async function fotoValida(db: Firestore, id: string | null): Promise<boolean> {
  if (!id) return true;
  const doc = await db.collection("midias").doc(id).get();
  return doc.exists && !doc.data()?.excluidoEm;
}

export async function gravarMembro(db: Firestore, id: string | null, dados: DadosDoMembro, autor: AutorDaAlteracao): Promise<{ ok: true; id: string } | { ok: false; mensagem: string }> {
  const referencia = id ? db.collection("diretoria").doc(id) : db.collection("diretoria").doc();
  const atual = id ? await referencia.get() : null;
  if (id && !atual?.exists) return { ok: false, mensagem: "Membro não encontrado." };
  // Foto já gravada pode ficar; foto nova precisa existir e estar fora da lixeira.
  if (dados.fotoMidiaId && dados.fotoMidiaId !== atual?.data()?.fotoMidiaId && !(await fotoValida(db, dados.fotoMidiaId))) {
    return { ok: false, mensagem: "A foto escolhida não está mais na biblioteca." };
  }
  const lote = db.batch();
  const campos = id ? Object.keys(dados).filter((campo) => (atual!.data() as Record<string, unknown>)[campo] !== (dados as Record<string, unknown>)[campo]) : Object.keys(dados);
  lote.set(referencia, { ...dados, ...(id ? { atualizadoEm: FieldValue.serverTimestamp() } : { criadoEm: FieldValue.serverTimestamp(), atualizadoEm: FieldValue.serverTimestamp(), excluidoEm: null }) }, { merge: true });
  registrarNoLote(db, lote, autor, { colecao: "diretoria", documentoId: referencia.id, acao: id ? "editar" : "criar", campos, resumo: id ? "Membro da diretoria alterado." : "Membro da diretoria cadastrado." });
  await lote.commit();
  return { ok: true, id: referencia.id };
}

export async function mudarLixeiraDoMembro(db: Firestore, id: string, remover: boolean, autor: AutorDaAlteracao): Promise<boolean> {
  const referencia = db.collection("diretoria").doc(id);
  if (!(await referencia.get()).exists) return false;
  const lote = db.batch();
  lote.update(referencia, { excluidoEm: remover ? FieldValue.serverTimestamp() : null, atualizadoEm: FieldValue.serverTimestamp() });
  registrarNoLote(db, lote, autor, { colecao: "diretoria", documentoId: id, acao: remover ? "excluir" : "restaurar", campos: ["excluidoEm"], resumo: remover ? "Membro da diretoria removido do site." : "Membro da diretoria restaurado." });
  await lote.commit();
  return true;
}
