"use client";

import AuthorErrorState from "@/components/author/AuthorErrorState";

const AuthorError = ({ reset }) => {
  return <AuthorErrorState reset={reset} />;
};

export default AuthorError;
