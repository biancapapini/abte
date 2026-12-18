"use client";

import Link from "next/link";
import { useEffect, useId, useRef, useState } from "react";
import type { AvisoEmDestaque as Aviso } from "@/lib/site/configuracoes";
import estilos from "./AvisoEmDestaque.module.css";

// Pop-up de campanha da página inicial (18/12/2026). Aparece uma vez por visita (some ao fechar e só volta numa nova visita
// ou quando o texto muda). Esc e o fundo fecham; o foco entra no botão de fechar e volta ao fechar. Sem ele, a página é a mesma.
export function AvisoEmDestaque({ aviso }: { aviso: Aviso }) {
  const [aberto, setAberto] = useState(false);
  const idTitulo = useId();
  const fecharRef = useRef<HTMLButtonElement>(null);
  const chave = `aviso:${aviso.titulo}|${aviso.texto}|${aviso.botaoLink}`;

  useEffect(() => {
    let jaVisto = false;
    try { jaVisto = sessionStorage.getItem(chave) === "1"; } catch { /* sem armazenamento: mostra */ }
    if (jaVisto) return;
    const espera = window.setTimeout(() => setAberto(true), 1200);
    return () => window.clearTimeout(espera);
  }, [chave]);

  useEffect(() => {
    if (!aberto) return;
    const anterior = document.activeElement as HTMLElement | null;
    fecharRef.current?.focus();
    const tecla = (e: KeyboardEvent) => { if (e.key === "Escape") fechar(); };
    document.addEventListener("keydown", tecla);
    return () => { document.removeEventListener("keydown", tecla); anterior?.focus?.(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [aberto]);

  function fechar() {
    setAberto(false);
    try { sessionStorage.setItem(chave, "1"); } catch { /* ignora */ }
  }

  if (!aberto) return null;
  const externo = aviso.botaoLink.startsWith("http");
  return (
    <div className={estilos.fundo} onClick={fechar}>
      <div role="dialog" aria-modal="true" aria-labelledby={aviso.titulo ? idTitulo : undefined} className={estilos.janela} onClick={(e) => e.stopPropagation()}>
        <button ref={fecharRef} type="button" className={estilos.fechar} onClick={fechar} aria-label="Fechar aviso">&times;</button>
        <div className={estilos.faixa} aria-hidden="true" />
        <div className={estilos.conteudo}>
          {aviso.titulo && <h2 id={idTitulo} className={`tipo-h3 ${estilos.titulo}`}>{aviso.titulo}</h2>}
          {aviso.texto && <p className="tipo-texto">{aviso.texto}</p>}
          {aviso.botaoTexto && aviso.botaoLink && (
            externo ? (
              <a href={aviso.botaoLink} target="_blank" rel="noopener noreferrer" className={estilos.botao} onClick={fechar}>{aviso.botaoTexto}<span className="somente-leitor"> (abre em nova aba)</span></a>
            ) : (
              <Link href={aviso.botaoLink} className={estilos.botao} onClick={fechar}>{aviso.botaoTexto}</Link>
            )
          )}
        </div>
      </div>
    </div>
  );
}
