import { cache } from "react";
import { notFound } from "next/navigation";
import AuthorProfile from "@/components/author/AuthorProfile";
import { getPublicAuthor, isNotFoundError } from "@/utils/publicApi";
import { parsePageNumber } from "@/utils/publicAuthor";

const loadAuthor = cache(async (identifier, page) => {
  try {
    return await getPublicAuthor(identifier, page);
  } catch (error) {
    if (isNotFoundError(error)) {
      return null;
    }

    throw error;
  }
});

export async function generateMetadata({ params }) {
  const { id } = await params;
  const data = await loadAuthor(id, 1);

  if (!data?.author) {
    notFound();
  }

  const { author } = data;
  const description = author.bio?.trim()
    ? author.bio.trim().slice(0, 160)
    : `Published works by ${author.publicName} on Kavya Kishor International.`;

  return {
    title: `${author.publicName} | KKI Smart Connects`,
    description,
    alternates: { canonical: `/m/author/${encodeURIComponent(String(id))}` },
    openGraph: {
      type: "profile",
      title: author.publicName,
      description,
      images: author.photoURL ? [{ url: author.photoURL }] : undefined,
    },
    twitter: {
      card: "summary",
      title: author.publicName,
      description,
    },
  };
}

export default async function AuthorPage({ params, searchParams }) {
  const { id } = await params;
  const query = await searchParams;
  const requestedPage = parsePageNumber(query?.page);

  const data = await loadAuthor(id, requestedPage);

  if (!data?.author) {
    notFound();
  }

  const totalPages = Math.max(data.pagination?.totalPages ?? 0, 1);
  const pageData =
    requestedPage > totalPages ? await loadAuthor(id, totalPages) : data;

  return (
    <AuthorProfile
      author={pageData.author}
      posts={pageData.posts ?? []}
      pagination={pageData.pagination ?? null}
      counts={pageData.counts ?? null}
      identifier={id}
    />
  );
}
