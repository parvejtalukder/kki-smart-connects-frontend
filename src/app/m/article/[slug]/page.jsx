import { notFound, redirect } from "next/navigation";
import { getPublicArticle, isNotFoundError } from "@/utils/publicApi";
import { articlePath } from "@/utils/publicAuthor";

export default async function LegacyArticlePage({ params }) {
  const { slug } = await params;

  let article;

  try {
    const data = await getPublicArticle(slug);
    article = data?.article;
  } catch (error) {
    if (isNotFoundError(error)) {
      notFound();
    }

    throw error;
  }

  if (!article) {
    notFound();
  }

  redirect(articlePath(article));
}
