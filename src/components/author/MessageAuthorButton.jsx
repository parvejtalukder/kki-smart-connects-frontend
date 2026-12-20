"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { MessageCircle } from "lucide-react";
import toast from "react-hot-toast";
import useAuth from "@/hooks/useAuth";
import apiFetch from "@/utils/apiFetch";
import { getId } from "@/utils/chatHelpers";

const MessageAuthorButton = ({ authorId }) => {
  const router = useRouter();
  const { user, loading } = useAuth();
  const [busy, setBusy] = useState(false);

  const handleMessage = async () => {
    if (loading || busy) return;

    if (!user) {
      router.push("/login");
      return;
    }

    setBusy(true);

    try {
      const data = await apiFetch(
        `/messages/author/${encodeURIComponent(authorId)}`
      );
      const targetId = getId(data?.user);

      if (!targetId) {
        toast.error("This author cannot be messaged at the moment.");
        return;
      }

      router.push(`/chat?user=${encodeURIComponent(targetId)}`);
    } catch (error) {
      if (error?.status === 400) {
        toast.error(error.message || "You cannot message yourself.");
      } else if (error?.status === 403 || error?.status === 404) {
        toast.error(error.message || "This author cannot be contacted.");
      } else {
        toast.error(error.message || "Could not open the conversation.");
      }
    } finally {
      setBusy(false);
    }
  };

  return (
    <button
      type="button"
      onClick={handleMessage}
      disabled={busy}
      className="inline-flex items-center justify-center gap-2 rounded-xl bg-brand-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-brand-700 disabled:cursor-not-allowed disabled:opacity-60"
    >
      <MessageCircle className="size-4" />
      {busy ? "Opening..." : "Message Author"}
    </button>
  );
};

export default MessageAuthorButton;