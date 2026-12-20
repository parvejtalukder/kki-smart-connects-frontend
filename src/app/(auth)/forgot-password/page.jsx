"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowLeft, Mail } from "lucide-react";
import useAuth from "@/hooks/useAuth";

const ForgotPasswordPage = () => {
  const { sendReset } = useAuth();
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");

    const cleanEmail = email.trim();

    if (!cleanEmail) {
      setError("Enter your account email address.");
      return;
    }

    setLoading(true);

    try {
      await sendReset(cleanEmail);
      setSent(true);
    } catch (resetError) {
      setError(resetError.message || "Could not send the password reset email.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="flex min-h-screen items-center justify-center p-4 sm:p-6 lg:p-10">
      <div className="w-full max-w-md rounded-2xl border border-paper-200 bg-white p-6 shadow-sm sm:p-8">
        <Link
          href="/login"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-ink-500 transition hover:text-royal-700"
        >
          <ArrowLeft className="size-3.5" />
          Back to sign in
        </Link>

        <div className="mt-6 flex size-12 items-center justify-center rounded-xl bg-brand-100 text-brand-700">
          <Mail className="size-6" />
        </div>

        <h1 className="mt-4 font-headline text-2xl font-bold text-ink">
          Reset your password
        </h1>

        <p className="mt-2 text-sm leading-6 text-ink-500">
          Enter the email address for your KKI Smart Connects account and
          we&apos;ll send you a password reset link.
        </p>

        {sent ? (
          <div className="mt-6 rounded-xl border border-paper-200 bg-paper-50 p-4 text-sm leading-6 text-ink-700">
            If an account exists for{" "}
            <span className="font-semibold text-ink">{email.trim()}</span>, a
            password reset link has been sent. Check your inbox and follow the
            instructions.
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <label className="block">
              <span className="mb-2 block text-sm font-semibold text-ink-700">
                Email address
              </span>
              <input
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="you@example.com"
                className="h-12 w-full rounded-xl border border-paper-200 bg-white px-4 text-sm text-ink outline-none transition focus:border-royal-500 focus:ring-2 focus:ring-royal-500/25"
              />
            </label>

            {error ? (
              <p role="alert" className="text-xs leading-5 text-red-600">
                {error}
              </p>
            ) : null}

            <button
              type="submit"
              disabled={loading}
              className="inline-flex h-12 w-full items-center justify-center rounded-xl bg-royal-600 px-4 text-sm font-semibold text-white transition hover:bg-royal-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? "Sending..." : "Send reset link"}
            </button>
          </form>
        )}
      </div>
    </section>
  );
};

export default ForgotPasswordPage;
