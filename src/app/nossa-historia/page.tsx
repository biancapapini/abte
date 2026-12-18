import type { Metadata } from "next";
import { Botao } from "@/components/Botao/Botao";
import { CabecalhoDePagina } from "@/components/CabecalhoDePagina/CabecalhoDePagina";
import { LayoutPublico } from "@/components/LayoutPublico/LayoutPublico";
import { revelar } from "@/components/Revelar/revelar";
import estilos from "./page.module.css";

export const metadata: Metadata = {
  title: "Nossa história",
  description: "De 2018 a 2025: como nasceu e cresceu a Associação Brasileira de Tratamento da Escoliose (ABTE).",
};

// Linha do tempo da ABTE, a partir do texto da página "Nossa história" do site antigo (levantamento de docs/ABTE_contexto_redesign.md, seção 5.8).
const LINHA_DO_TEMPO: { ano: string; titulo?: string; texto: string }[] = [
  { ano: "2018", texto: "A fisioterapeuta Bruna Pacheco, recém-certificada no Schroth ISST, reúne colegas e nasce o projeto Tratando Escoliose, com conteúdos, lives, cartilhas gratuitas e traduções." },
  { ano: "2020", texto: "Entram fisioterapeutas de outras escolas reconhecidas pela SOSORT (BSPTS Conceito Rigo e SEAS) e o projeto se expande para a América do Sul." },
  { ano: "2021", titulo: "Fundação da ABTE", texto: "Materiais para escolas e o I Congresso Brasileiro de Escoliose. Em agosto de 2021 é fundada a Associação Brasileira de Tratamento da Escoliose." },
  { ano: "2022", texto: "Primeiro evento anual \"Tratando Escoliose para Pais e Filhos\", criação do grupo de pais e encontros clínicos e científicos mensais." },
  { ano: "2023", texto: "Primeira Triagem Nacional de Escoliose, gratuita." },
  { ano: "2024", texto: "Mutirão de Fisioterapia Pré e Pós-Cirúrgico, em parceria com o Mutirão de Cirurgia: mais de 45 pacientes e quase 500 atendimentos." },
  { ano: "2025", titulo: "Um novo capítulo no nosso crescimento", texto: "Diretoria ampliada, entrada oficial de médicos como associados, o perfil do Instagram passa a ser @abte.escoliose e é lançada a Lojinha ABTE, cujo valor arrecadado vai para ações sociais, educativas e assistenciais." },
];

const DESTAQUES: { valor: string; legenda: string }[] = [
  { valor: "2018", legenda: "nasce o projeto Tratando Escoliose" },
  { valor: "2021", legenda: "é fundada a ABTE" },
  { valor: "+45", legenda: "pacientes no mutirão de 2024" },
  { valor: "~500", legenda: "atendimentos no mutirão de 2024" },
];

export default function PaginaNossaHistoria() {
  return (
    <LayoutPublico header="solida">
      <div className={estilos.secao}>
        <div className={`container pagina-interna ${estilos.container}`}>
          <CabecalhoDePagina titulo="Nossa história" descricao="Crescemos, evoluímos e seguimos lado a lado por cada curva desse caminho." />
          <ul role="list" {...revelar(estilos.destaques)}>
            {DESTAQUES.map((item) => (
              <li key={item.valor} className={estilos.destaque}>
                <span className={estilos.valor}>{item.valor}</span>
                <span className={estilos.legenda}>{item.legenda}</span>
              </li>
            ))}
          </ul>
          <ol {...revelar(estilos.linha)}>
            {LINHA_DO_TEMPO.map((marco, indice) => (
              <li key={marco.ano} className={`${estilos.marco} ${indice % 2 === 1 ? estilos.direita : ""} ${marco.titulo ? estilos.marcoEspecial : ""}`}>
                <span className={estilos.ano}>{marco.ano}</span>
                <div className={estilos.cartao}>
                  {marco.titulo && <h2 className={`tipo-h3 ${estilos.titulo}`}>{marco.titulo}</h2>}
                  <p className="tipo-texto">{marco.texto}</p>
                </div>
              </li>
            ))}
          </ol>
          <div className={estilos.chamada}>
            <h2 className={`tipo-h3 ${estilos.chamadaTitulo}`}>Faça parte dessa história</h2>
            <div className={estilos.acoes}>
              <Botao href="/diretoria">Conheça a diretoria</Botao>
              <Botao href="/seja-associado" variante="secundario">Seja associado</Botao>
            </div>
          </div>
        </div>
      </div>
    </LayoutPublico>
  );
}
