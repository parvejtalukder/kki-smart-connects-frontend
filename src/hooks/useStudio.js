"use client";

import { useContext } from "react";
import { StudioContext } from "@/context/studio/StudioContext";

const useStudio = () => {
  const context = useContext(StudioContext);

  if (!context) {
    throw new Error("useStudio must be used inside AllowVerifiedAuthor");
  }

  return context;
};

export default useStudio;
