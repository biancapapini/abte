import Link from "next/link";
import type { ReactNode } from "react";
import { ImagemDaMidia } from "@/components/ImagemDaMidia/ImagemDaMidia";
import type { Bloco, Trecho } from "@/lib/markdownRestrito";
import type { ImagemNaTela } from "@/lib/midia/tela";
import estilos from "./MarkdownRestrito.module.css";

type Props = {
  // Já lidos por lerMarkdownRestrito (src/lib/markdownRestrito.ts).
  blocos: Bloco[];
  // Imagens da biblioteca já buscadas no servidor (imagensAtivasPorId). Uma
  // imagem fora do mapa (inexistente, na lixeira ou ainda não ligada) não
  // aparece.
  imagens: Map<string, ImagemNaTela>;
  // Largura ocupada pelas imagens na tela (atributo sizes).
  sizes: string;
  // Nome do autor do post: uma imagem com esse nome no texto é a foto dele e sai pequena e redonda.
  autorNome?: string;
};

// Posts antigos trazem a foto do profissional como imagem solta no fim do texto, em tamanho grande.
// Reconhece pelo nome do autor ou, perto do fim, por foto em pé com um nome de pessoa como texto alternativo.
function ehFotoDeAutor(bloco: Extract<Bloco, { tipo: "imagem" }>, indice: number, total: number, imagem: ImagemNaTela, autorNome?: string): boolean {
  const alt = bloco.alt.trim().toLowerCase();
  if (autorNome && alt === autorNome.trim().toLowerCase()) return true;
  if (indice < total - 6 || imagem.altura <= imagem.largura * 1.1) return false;
  const palavras = bloco.alt.trim().split(/\s+/);
  return palavras.length >= 2 && palavras.length <= 6 && /^[\p{L}.'’ -]{3,60}$/u.test(bloco.alt.trim()) && palavras.filter((p) => /^\p{Lu}/u.test(p)).length >= 2;
}

// Conteúdo em Markdown restrito (decisão 1), montado só com elementos React:
// nada de HTML vindo do conteúdo. O H1 é o título da página; os títulos do
// conteúdo começam no H2, e um ### antes de qualquer ## vira H2, para a
// hierarquia não pular nível.
export function MarkdownRestrito({ blocos, imagens, sizes, autorNome }: Props) {
  let temH2 = false;
  return blocos.map((bloco, i) => {
    if (bloco.tipo === "titulo") {
      const nivel = bloco.nivel === 3 && temH2 ? 3 : 2;
      temH2 = true;
      return nivel === 2 ? <h2 key={i}>{trechos(bloco.trechos)}</h2> : <h3 key={i}>{trechos(bloco.trechos)}</h3>;
    }
    if (bloco.tipo === "lista") {
      const itens = bloco.itens.map((item, j) => <li key={j}>{trechos(item)}</li>);
      return bloco.numerada ? (
        <ol key={i} start={bloco.inicio === 1 ? undefined : bloco.inicio} className={estilos.lista}>
          {itens}
        </ol>
      ) : (
        <ul key={i} className={estilos.lista}>
          {itens}
        </ul>
      );
    }
    if (bloco.tipo === "citacao") {
      return (
        <blockquote key={i} className={estilos.citacao}>
          {bloco.paragrafos.filter((parte) => parte.length > 0).map((parte, j) => (
            <p key={j}>{trechos(parte)}</p>
          ))}
        </blockquote>
      );
    }
    if (bloco.tipo === "imagem") {
      const imagem = imagens.get(bloco.midia);
      if (!imagem) return null;
      const fotoDeAutor = ehFotoDeAutor(bloco, i, blocos.length, imagem, autorNome);
      if (fotoDeAutor) {
        return (
          <div key={i} className={estilos.fotoDeAutor}>
            <ImagemDaMidia variantes={imagem.variantes} alt={imagem.alt} largura={imagem.largura} altura={imagem.altura} sizes="96px" className={estilos.imagemDeAutor} />
          </div>
        );
      }
      return (
        <div key={i} className={`${estilos.moldura} ${bloco.tamanho ? estilos[bloco.tamanho] : ""}`}>
          <ImagemDaMidia variantes={imagem.variantes} alt={imagem.alt} largura={imagem.largura} altura={imagem.altura} sizes={sizes} className={estilos.imagem} />
        </div>
      );
    }
    return <p key={i}>{trechos(bloco.trechos)}</p>;
  });
}

function trechos(lista: Trecho[]): ReactNode[] {
  return lista.map((trecho, i) => {
    if (trecho.tipo === "texto") return trecho.texto;
    if (trecho.tipo === "negrito") return <strong key={i} className={estilos.negrito}>{trechos(trecho.trechos)}</strong>;
    if (trecho.tipo === "italico") return <em key={i}>{trechos(trecho.trechos)}</em>;
    // O endereço já foi conferido na leitura (https:, mailto: ou caminho interno).
    if (trecho.endereco.startsWith("/")) {
      return (
        <Link key={i} href={trecho.endereco}>
          {trechos(trecho.trechos)}
        </Link>
      );
    }
    return (
      <a key={i} href={trecho.endereco} rel={trecho.endereco.startsWith("https:") ? "noopener noreferrer" : undefined}>
        {trechos(trecho.trechos)}
      </a>
    );
  });
}
