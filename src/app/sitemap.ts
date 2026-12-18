import type { MetadataRoute } from "next";
import { lerPosts, ordenarPosts, dataDoPost } from "@/lib/dados/colecoes";
import { conteudoPublicadoVisivel } from "@/lib/lixeira";

const SITE = "https://www.abteescoliose.com.br";

// Sempre lê o Firestore na hora: post novo entra no sitemap sem novo deploy.
export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const fixas = ["", "/profissionais", "/blog", "/loja", "/contato", "/doe", "/seja-associado", "/diretoria", "/nossa-historia"].map((caminho) => ({
    url: `${SITE}${caminho}`,
  }));
  try {
    const snapshot = await lerPosts().get();
    const posts = ordenarPosts(snapshot.docs.map((documento) => documento.data()).filter(conteudoPublicadoVisivel));
    return [
      ...fixas,
      ...posts.map((post) => ({
        url: `${SITE}/blog/${post.slug || post.id}`,
        lastModified: dataDoPost(post) ?? undefined,
      })),
    ];
  } catch (erro) {
    console.error("Sitemap sem os posts:", erro);
    return fixas;
  }
}
