"use client";

import AuthorErrorState from "@/components/author/AuthorErrorState";

const AuthorError = ({ retry }) => {
  return <AuthorErrorState retry={retry} />;
};

export default AuthorError;
