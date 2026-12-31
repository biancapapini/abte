import type { Metadata } from "next";
import { Public_Sans } from "next/font/google";
import "./globals.css";
import "@/styles/refinamento.css";

// Public Sans auto-hospedada pelo Next.js: o arquivo da fonte é baixado no
// build e servido pelo próprio site, sem requisição ao Google no navegador.
const publicSans = Public_Sans({
  subsets: ["latin", "latin-ext"],
  weight: ["300", "400", "600"],
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "ABTE, Associação Brasileira de Tratamento da Escoliose",
    template: "%s | ABTE",
  },
  description:
    "Informação confiável, profissionais certificados e apoio para pacientes e famílias no tratamento conservador da escoliose.",
  // Sem ícone até a ABTE enviar o logo em vetor (evita o erro 404 do favicon).
  icons: { icon: "data:," },
  // Site público liberado para os buscadores (14/12/2026). Painel, conta da
  // loja e página de revisão seguem com noindex nas próprias páginas.
  metadataBase: new URL("https://www.abteescoliose.com.br"),
  // Cada página aponta para si mesma sem parâmetros (ex.: ?lang=es), para o Google
  // não tratar variações do endereço como cópias.
  alternates: { canonical: "./" },
  applicationName: "ABTE",
  openGraph: { siteName: "ABTE" },
};

// Liga o movimento de entrada (componente Revelar) antes da primeira pintura,
// só com JavaScript ativo, IntersectionObserver disponível e sem preferência
// por movimento reduzido. Se o observador não avisar em 3 segundos que
// carregou (data-revelacao-pronta), a marca sai e nada fica escondido.
// A classe com-js (29/10/2026) diz ao CSS que há JavaScript: sem ela, o
// filtro da loja fica como formulário comum na página, e não como painel.
const SCRIPT_DO_MOVIMENTO = `(function(){var h=document.documentElement;h.classList.add("com-js");try{if(!window.matchMedia("(prefers-reduced-motion: no-preference)").matches||!("IntersectionObserver" in window))return;h.classList.add("movimento");setTimeout(function(){if(!h.hasAttribute("data-revelacao-pronta"))h.classList.remove("movimento")},3000)}catch(e){h.classList.remove("movimento")}})();`;

export default function LayoutRaiz({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    // suppressHydrationWarning: o script abaixo acrescenta classe e atributo ao <html> antes do React.
    <html lang="pt-BR" className={publicSans.className} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: SCRIPT_DO_MOVIMENTO }} />
        {/* Nome do site para o Google (14/12/2026): "ABTE", e não o nome do endereço antigo. */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "WebSite",
              name: "ABTE",
              alternateName: "Associação Brasileira de Tratamento da Escoliose",
              url: "https://www.abteescoliose.com.br/",
            }),
          }}
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
