"use server";

// E-mail do profissional sob pedido (08/12/2026): o endereço não vai ao HTML
// da página (robôs copiavam os e-mails públicos para golpes); o botão
// "E-mail" pede ao servidor no clique. Só de profissional ativo e fora da
// lixeira, e só o campo e-mail (nunca os e-mails extras).
import { lerProfissionais } from "@/lib/dados/colecoes";
import { ehIdDeDocumentoValido } from "@/lib/validacao";

export async function emailDoProfissional(id: string): Promise<string | null> {
  if (!ehIdDeDocumentoValido(id)) return null;
  try {
    const profissional = (await lerProfissionais().doc(id).get()).data();
    if (!profissional || !profissional.ativo || profissional.excluidoEm) return null;
    const email = profissional.email.trim();
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ? email : null;
  } catch (falha) {
    console.error(`Profissional ${id}: falha ao ler o e-mail.`, falha instanceof Error ? falha.message : falha);
    return null;
  }
}
