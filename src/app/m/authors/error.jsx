"use client";

import AuthorErrorState from "@/components/author/AuthorErrorState";

const AuthorsError = ({ retry }) => {
  return <AuthorErrorState retry={retry} />;
};

export default AuthorsError;
