import type { MetadataRoute } from "next";

// Site público liberado para os buscadores (14/12/2026). O painel, a conta, o
// carrinho e os pedidos da loja e a página de revisão visual continuam fora.
export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/admin", "/componentes", "/loja/conta", "/loja/carrinho", "/loja/entrar", "/loja/cadastro", "/loja/pedido"],
    },
    sitemap: "https://www.abteescoliose.com.br/sitemap.xml",
  };
}
