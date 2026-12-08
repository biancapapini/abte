"use client";

import { type ReactNode, useState, useTransition } from "react";
import { emailDoProfissional } from "@/app/profissionais/acoes";

// Botão "E-mail" do profissional (08/12/2026): no clique, pede o endereço ao
// servidor e abre o programa de e-mail (mailto:). O endereço nunca fica no
// HTML da página. Se não der certo, avisa em texto.
export function BotaoEmailProfissional({ profissionalId, nomeCompleto, className, children }: { profissionalId: string; nomeCompleto: string; className: string; children: ReactNode }) {
  const [abrindo, iniciar] = useTransition();
  const [erro, setErro] = useState("");

  function abrir() {
    setErro("");
    iniciar(async () => {
      const email = await emailDoProfissional(profissionalId).catch(() => null);
      if (email) window.location.href = `mailto:${email}`;
      else setErro("Não foi possível abrir o e-mail agora. Tente de novo.");
    });
  }

  return (
    <>
      <button type="button" onClick={abrir} disabled={abrindo} aria-busy={abrindo || undefined} className={className} aria-label={`Enviar e-mail para ${nomeCompleto}`}>
        {children}
      </button>
      {erro && <span role="alert" className="somente-leitor">{erro}</span>}
    </>
  );
}
