// Endereços antigos dos produtos no Wix (/product-page/nome) levam ao produto
// novo (/loja/produto/nome). Mesma regra de slug da migração.
import { NextResponse } from "next/server";
import { gerarSlug } from "@/lib/slug";

export async function GET(request: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  let texto = slug;
  try {
    texto = decodeURIComponent(slug);
  } catch {
    // Endereço mal formado: usa como veio.
  }
  const novo = gerarSlug(texto);
  return NextResponse.redirect(new URL(novo ? `/loja/produto/${novo}` : "/loja", request.url), 308);
}
