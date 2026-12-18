"use client";

import { useActionState, useEffect, useState, useTransition } from "react";
import { CabecalhoDoPainel } from "@/app/admin/_componentes/CabecalhoDoPainel/CabecalhoDoPainel";
import { ImagemDoItem, type EscolhaDeImagem } from "@/app/admin/_componentes/ImagemDoItem/ImagemDoItem";
import { MensagensDoPainel, useAvisarNoPainel } from "@/app/admin/_componentes/MensagensDoPainel/MensagensDoPainel";
import { removerMembroDaDiretoria, salvarMembroDaDiretoria, type RespostaDoMembro } from "@/app/admin/acoes-diretoria";
import { Botao } from "@/components/Botao/Botao";
import { Campo } from "@/components/Campo/Campo";
import { Modal } from "@/components/Modal/Modal";
import type { ImagemNaTela } from "@/lib/midia/tela";

export type MembroNaTela = { id: string; nome: string; cargo: string; periodo: string; ordem: number; ativo: boolean; fotoMidiaId: string | null; foto: ImagemNaTela | null };

type Props = { ativos: MembroNaTela[]; removidos: MembroNaTela[] };

function FormularioDoMembro({ membro, periodoSugerido, aoFechar }: { membro: MembroNaTela | null; periodoSugerido: string; aoFechar: () => void }) {
  const avisar = useAvisarNoPainel();
  const [resposta, acao, salvando] = useActionState<RespostaDoMembro, FormData>(salvarMembroDaDiretoria, null);
  const [foto, setFoto] = useState<EscolhaDeImagem>(membro?.fotoMidiaId ? { id: membro.fotoMidiaId, imagem: membro.foto } : null);
  const erros = resposta?.erros ?? {};

  useEffect(() => {
    if (resposta?.ok) {
      avisar({ tipo: "sucesso", texto: resposta.mensagem });
      aoFechar();
    }
  }, [resposta, avisar, aoFechar]);

  return (
    <form action={acao} style={{ display: "flex", flexDirection: "column", gap: "var(--space-16)" }}>
      <input type="hidden" name="id" value={membro?.id ?? ""} />
      <input type="hidden" name="fotoMidiaId" value={foto?.id ?? ""} />
      {resposta && !resposta.ok && <p role="alert">{resposta.mensagem}</p>}
      <Campo id="dir-nome" name="nome" rotulo="Nome" obrigatorio defaultValue={membro?.nome ?? ""} erro={erros.nome} maxLength={100} />
      <Campo id="dir-cargo" name="cargo" rotulo="Cargo" obrigatorio defaultValue={membro?.cargo ?? ""} erro={erros.cargo} maxLength={100} />
      <Campo id="dir-periodo" name="periodo" rotulo="Período (ex.: 2025-2027)" obrigatorio defaultValue={membro?.periodo ?? periodoSugerido} erro={erros.periodo} maxLength={20} />
      <Campo id="dir-ordem" name="ordem" rotulo="Ordem no período (0 aparece primeiro)" type="number" min={0} max={999} defaultValue={membro?.ordem ?? 0} erro={erros.ordem} />
      <ImagemDoItem
        rotulo="Foto"
        inicial={foto}
        dono={{ tipo: "diretoria", id: membro?.id ?? null, campo: "foto" }}
        proporcao="1:1, quadrada (o card mostra a foto alinhada ao alto)"
        aoMudar={setFoto}
      />
      <label style={{ display: "flex", alignItems: "center", gap: "var(--space-8)" }}>
        <input type="checkbox" name="ativo" value="sim" defaultChecked={membro?.ativo ?? true} />
        Aparece no site
      </label>
      <div style={{ display: "flex", gap: "var(--space-16)", justifyContent: "flex-end", flexWrap: "wrap" }}>
        <Botao type="button" variante="link" onClick={aoFechar}>Cancelar</Botao>
        <Botao type="submit" disabled={salvando}>{salvando ? "Salvando..." : "Salvar"}</Botao>
      </div>
    </form>
  );
}

function Conteudo({ ativos, removidos }: Props) {
  const avisar = useAvisarNoPainel();
  const [editando, setEditando] = useState<MembroNaTela | "novo" | null>(null);
  const [paraRemover, setParaRemover] = useState<MembroNaTela | null>(null);
  const [, iniciar] = useTransition();

  const periodos = [...new Set(ativos.map((m) => m.periodo))].sort().reverse();
  const periodoSugerido = periodos[0] ?? "";

  function mudar(id: string, remover: boolean) {
    iniciar(async () => {
      const r = await removerMembroDaDiretoria(id, remover);
      avisar({ tipo: r.ok ? "sucesso" : "erro", texto: r.mensagem });
      setParaRemover(null);
    });
  }

  const porPeriodo = periodos.map((periodo) => ({ periodo, membros: ativos.filter((m) => m.periodo === periodo).sort((a, b) => a.ordem - b.ordem || a.nome.localeCompare(b.nome, "pt-BR")) }));

  return (
    <>
      <CabecalhoDoPainel
        titulo="Diretoria"
        descricao="Quem aparece na página Diretoria do site. Cadastre, troque a foto ou o cargo, mude o período e remova quem saiu."
        acao={<Botao type="button" onClick={() => setEditando("novo")}>Adicionar membro</Botao>}
      />
      {porPeriodo.length === 0 && <p>Nenhum membro cadastrado.</p>}
      {porPeriodo.map((grupo) => (
        <section key={grupo.periodo} aria-label={`Período ${grupo.periodo}`} style={{ marginBottom: "var(--space-32)" }}>
          <h2 className="tipo-h4">Período {grupo.periodo}</h2>
          <ul role="list" style={{ display: "flex", flexDirection: "column", gap: "var(--space-8)", padding: 0, listStyle: "none" }}>
            {grupo.membros.map((m) => (
              <li key={m.id} style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "var(--space-16)", padding: "var(--space-16)", background: "var(--color-bg)", borderRadius: "var(--radius)" }}>
                <div style={{ flex: "1 1 220px" }}>
                  <strong>{m.nome}</strong>
                  <div>{m.cargo}{m.ativo ? "" : " (oculto no site)"}</div>
                </div>
                <Botao type="button" variante="secundario" onClick={() => setEditando(m)}>Editar</Botao>
                <Botao type="button" variante="perigo" onClick={() => setParaRemover(m)}>Remover</Botao>
              </li>
            ))}
          </ul>
        </section>
      ))}

      {removidos.length > 0 && (
        <section aria-label="Removidos">
          <h2 className="tipo-h4">Removidos</h2>
          <ul role="list" style={{ display: "flex", flexDirection: "column", gap: "var(--space-8)", padding: 0, listStyle: "none" }}>
            {removidos.map((m) => (
              <li key={m.id} style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "var(--space-16)" }}>
                <span style={{ flex: "1 1 220px" }}>{m.nome}, {m.cargo} ({m.periodo})</span>
                <Botao type="button" variante="secundario" onClick={() => mudar(m.id, false)}>Restaurar</Botao>
              </li>
            ))}
          </ul>
        </section>
      )}

      <Modal aberto={editando !== null} aoFechar={() => setEditando(null)} titulo={editando === "novo" ? "Adicionar membro" : "Editar membro"}>
        {editando !== null && <FormularioDoMembro membro={editando === "novo" ? null : editando} periodoSugerido={periodoSugerido} aoFechar={() => setEditando(null)} />}
      </Modal>
      <Modal aberto={paraRemover !== null} aoFechar={() => setParaRemover(null)} titulo="Remover da diretoria">
        {paraRemover && (
          <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-16)" }}>
            <p>{paraRemover.nome} deixa de aparecer no site. Você pode restaurar depois, na lista de removidos.</p>
            <div style={{ display: "flex", gap: "var(--space-16)", justifyContent: "flex-end", flexWrap: "wrap" }}>
              <Botao type="button" variante="link" onClick={() => setParaRemover(null)}>Cancelar</Botao>
              <Botao type="button" variante="perigo" onClick={() => mudar(paraRemover.id, true)}>Remover</Botao>
            </div>
          </div>
        )}
      </Modal>
    </>
  );
}

export function DiretoriaAdminClient(props: Props) {
  return (
    <MensagensDoPainel>
      <Conteudo {...props} />
    </MensagensDoPainel>
  );
}
