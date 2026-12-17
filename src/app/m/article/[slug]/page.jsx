import { cache } from "react";
import { notFound } from "next/navigation";
import MagazineArticle, {
  ArticleErrorState,
} from "@/components/home/MagazineArticle";
import { getPublicArticle, isNotFoundError } from "@/utils/publicApi";

const FALLBACK_ERROR =
  "The magazine is temporarily unavailable. Please try again in a moment.";

const loadArticle = cache(async (identifier) => {
  try {
    return { data: await getPublicArticle(identifier), error: "" };
  } catch (error) {
    if (isNotFoundError(error)) {
      return { data: null, error: "" };
    }

    return { data: null, error: error.message || FALLBACK_ERROR };
  }
});

const buildDescription = (content) => {
  const text = String(content ?? "")
    .replace(/\s+/g, " ")
    .trim();

  return text.length > 160 ? `${text.slice(0, 160).trimEnd()}…` : text;
};

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const { data } = await loadArticle(slug);

  if (!data?.article) {
    return {
      title: "KKI Magazine | KKI Smart Connects",
      description:
        "Published poems, articles, stories, and essays by verified Kavya Kishor International authors.",
    };
  }

  const { article } = data;
  const description = buildDescription(article.content);
  const canonical = `/m/article/${encodeURIComponent(
    article.slug || article._id
  )}`;

  return {
    title: `${article.title} | KKI Smart Connects`,
    description,
    alternates: { canonical },
    openGraph: {
      type: "article",
      title: article.title,
      description,
      url: canonical,
      publishedTime: article.publishedAt ?? undefined,
      authors: article.author?.publicName
        ? [article.author.publicName]
        : undefined,
      section: article.category,
    },
    twitter: {
      card: "summary",
      title: article.title,
      description,
    },
  };
}

export default async function ArticlePage({ params }) {
  const { slug } = await params;
  const { data, error } = await loadArticle(slug);

  if (error) {
    return (
      <ArticleErrorState
        message={error}
        retryHref={`/m/article/${encodeURIComponent(slug)}`}
      />
    );
  }

  if (!data?.article) {
    notFound();
  }

  return (
    <MagazineArticle
      article={data.article}
      related={data.related ?? []}
      recent={data.recent ?? []}
      categories={data.categories ?? []}
    />
  );
}
