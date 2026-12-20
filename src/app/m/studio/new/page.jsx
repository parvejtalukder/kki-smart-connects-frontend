import AuthorPostEditor from "@/components/studio/AuthorPostEditor";

export const metadata = {
  title: "Submission | KKI Smart Connects",
};

const Page = async ({ searchParams }) => {
  const query = await searchParams;
  const rawPostId = Array.isArray(query?.postId) ? query.postId[0] : query?.postId;
  const postId = typeof rawPostId === "string" ? rawPostId.trim() : "";

  return <AuthorPostEditor postId={postId} />;
};

export default Page;
