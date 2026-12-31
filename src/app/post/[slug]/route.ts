// Endereços antigos do blog no Wix (/post/titulo-com-acento) levam ao endereço
// novo (/blog/titulo-sem-acento). O slug novo é gerado do antigo pela mesma
// função usada na migração, então o destino é calculado aqui. 18/12/2026.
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
  const novo = gerarSlug(texto).slice(0, 100).replace(/-+$/, "");
  const destino = new URL(novo ? `/blog/${novo}` : "/blog", request.url);
  return NextResponse.redirect(destino, 308);
}
