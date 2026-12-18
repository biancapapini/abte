"use server";

// Ações de servidor da diretoria (18/12/2026, /admin/diretoria). Cada uma
// começa por exigirPapelDoPainel; a gravação registra em logAlteracoes.
import { revalidatePath } from "next/cache";
import { autorDaAlteracao, exigirPapelDoPainel } from "@/lib/auth/sessao";
import { firestoreAdmin } from "@/lib/firebase/servidor";
import { gravarMembro, lerMembroDoFormulario, mudarLixeiraDoMembro, type ErrosDoMembro } from "@/lib/gravacao/diretoria";
import { completarDonoDasMidias } from "@/lib/midia/biblioteca";
import { ehIdDeDocumentoValido } from "@/lib/validacao";

export type RespostaDoMembro = { ok: boolean; mensagem: string; erros?: ErrosDoMembro } | null;
const ERRO_GENERICO = "Não foi possível salvar agora. Tente de novo em instantes.";

function atualizar() {
  revalidatePath("/diretoria");
  revalidatePath("/admin/diretoria");
}

export async function salvarMembroDaDiretoria(_anterior: RespostaDoMembro, dados: FormData): Promise<RespostaDoMembro> {
  const usuario = await exigirPapelDoPainel("conteudo.editar");
  const id = dados.get("id");
  if (typeof id === "string" && id !== "" && !ehIdDeDocumentoValido(id)) return { ok: false, mensagem: "Membro não encontrado." };
  const lido = lerMembroDoFormulario(dados);
  if (!lido.ok) return { ok: false, mensagem: "Confira os campos marcados.", erros: lido.erros };
  try {
    const gravado = await gravarMembro(firestoreAdmin(), typeof id === "string" && id ? id : null, lido.dados, autorDaAlteracao(usuario));
    if (!gravado.ok) return { ok: false, mensagem: gravado.mensagem };
    await completarDonoDasMidias(firestoreAdmin(), [lido.dados.fotoMidiaId], "diretoria", "foto", gravado.id, autorDaAlteracao(usuario)).catch((erro: unknown) => console.error("Falha ao ligar a foto ao membro:", erro));
  } catch (erro) {
    console.error("Falha ao salvar membro da diretoria:", erro);
    return { ok: false, mensagem: ERRO_GENERICO };
  }
  atualizar();
  return { ok: true, mensagem: `"${lido.dados.nome}" foi salvo. O site já mostra a mudança.` };
}

export async function removerMembroDaDiretoria(id: string, remover: boolean): Promise<{ ok: boolean; mensagem: string }> {
  const usuario = await exigirPapelDoPainel(remover ? "conteudo.excluir" : "conteudo.restaurar");
  if (!ehIdDeDocumentoValido(id)) return { ok: false, mensagem: "Membro não encontrado." };
  try {
    if (!(await mudarLixeiraDoMembro(firestoreAdmin(), id, remover, autorDaAlteracao(usuario)))) return { ok: false, mensagem: "Membro não encontrado." };
  } catch (erro) {
    console.error("Falha ao mudar a situação do membro:", erro);
    return { ok: false, mensagem: ERRO_GENERICO };
  }
  atualizar();
  return { ok: true, mensagem: remover ? "Membro removido do site. Dá para restaurar abaixo." : "Membro restaurado." };
}
