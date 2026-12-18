import type { Metadata } from "next";
import { exigirPapelDoPainel } from "@/lib/auth/sessao";
import { lerDiretoria } from "@/lib/dados/colecoes";
import { imagensAtivasPorId } from "@/lib/midia/exibicao";
import type { ImagemNaTela } from "@/lib/midia/tela";
import { DiretoriaAdminClient, type MembroNaTela } from "./DiretoriaAdminClient";

export const metadata: Metadata = { title: "Diretoria" };

export default async function PaginaAdminDiretoria() {
  await exigirPapelDoPainel("conteudo.editar");
  const todos = (await lerDiretoria().get()).docs.map((documento) => documento.data());
  const fotos = await imagensAtivasPorId(todos.map((membro) => membro.fotoMidiaId));
  const paraTela = (membro: (typeof todos)[number]): MembroNaTela => ({
    id: membro.id,
    nome: membro.nome,
    cargo: membro.cargo,
    periodo: membro.periodo,
    ordem: membro.ordem,
    ativo: membro.ativo,
    fotoMidiaId: membro.fotoMidiaId,
    foto: (membro.fotoMidiaId ? fotos.get(membro.fotoMidiaId) ?? null : null) as ImagemNaTela | null,
  });
  return (
    <DiretoriaAdminClient
      ativos={todos.filter((membro) => !membro.excluidoEm).map(paraTela)}
      removidos={todos.filter((membro) => membro.excluidoEm).map(paraTela)}
    />
  );
}
