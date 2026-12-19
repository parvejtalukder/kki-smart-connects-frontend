"use client";

import useAuth from "@/hooks/useAuth";
import { useRouter } from "next/navigation";
import { useState } from "react";
import toast from "react-hot-toast";
import {
  FiMail,
  FiLock,
  FiEye,
  FiEyeOff,
  FiArrowRight,
  FiFeather,
} from "react-icons/fi";

const LoginPage = () => {
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const { signInUser } = useAuth();
  const router = useRouter();

  const handleLogin = async (event) => {
    event.preventDefault();
    setLoading(true);

    try {
      await signInUser(email.trim(), password);
      toast.success("Logged In!");
      router.replace("/");
    } catch {
      toast.error("Invalid email or password.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="flex min-h-screen items-center justify-center p-4 sm:p-6 lg:p-10">
      <div className="w-full max-w-md rounded-3xl border border-base-300 bg-base-100 p-6 shadow-lg sm:p-8 lg:max-w-lg lg:p-10">
        <div className="mb-8 flex items-center gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-ink text-brand-200">
            <FiFeather size={22} />
          </div>
          <div>
            <p className="text-sm font-black tracking-tight">
              KKI Smart Connects
            </p>
            <p className="text-xs text-base-content/50">
              Publication · Collaboration · Community
            </p>
          </div>
        </div>

        <div className="mb-8">
          <p className="mb-3 text-sm font-bold uppercase tracking-[0.2em] text-brand-700">
            Welcome back
          </p>
          <h2 className="text-3xl font-black tracking-tight text-base-content sm:text-4xl">
            Sign in to your account
          </h2>
          <p className="mt-3 text-sm leading-6 text-base-content/60">
            Enter your details below to access your workspace.
          </p>
        </div>

        <form onSubmit={handleLogin} className="space-y-5">
          <div className="form-control">
            <label htmlFor="email" className="label pb-2">
              <span className="label-text font-semibold">Email address</span>
            </label>
            <div className="relative">
              <FiMail
                className="absolute left-4 top-1/2 -translate-y-1/2 text-base-content/40"
                size={18}
              />
              <input
                id="email"
                type="email"
                placeholder="you@example.com"
                autoComplete="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="input input-bordered h-14 w-full rounded-xl pl-11 focus:border-royal-500 focus:outline-none focus:ring-2 focus:ring-royal-500/25"
              />
            </div>
          </div>

          <div className="form-control">
            <div className="flex items-center justify-between">
              <label htmlFor="password" className="label pb-2">
                <span className="label-text font-semibold">Password</span>
              </label>
              <a
                href="/forgot-password"
                className="text-xs font-semibold text-royal-700 hover:underline"
              >
                Forgot password?
              </a>
            </div>

            <div className="relative">
              <FiLock
                className="absolute left-4 top-1/2 -translate-y-1/2 text-base-content/40"
                size={18}
              />
              <input
                id="password"
                type={showPassword ? "text" : "password"}
                placeholder="Enter your password"
                autoComplete="current-password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="input input-bordered h-14 w-full rounded-xl pl-11 pr-12 focus:border-royal-500 focus:outline-none focus:ring-2 focus:ring-royal-500/25"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-base-content/50 transition hover:text-base-content"
              >
                {showPassword ? <FiEyeOff size={18} /> : <FiEye size={18} />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="btn h-14 min-h-14 w-full rounded-xl border-0 bg-ink text-base font-bold text-white shadow-lg transition hover:bg-royal-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? "Signing in..." : "Sign in"}
            {!loading && <FiArrowRight size={18} />}
          </button>
        </form>

        <div className="divider my-7 text-xs text-base-content/40">
          NEW TO KKI?
        </div>

        <p className="text-center text-sm text-base-content/70">
          Don&apos;t have an account?{" "}
          <a href="/register" className="font-bold text-royal-700 hover:underline">
            Create an account
          </a>
        </p>

        <p className="mt-10 text-center text-xs leading-5 text-base-content/50">
          By continuing, you agree to our{" "}
          <a href="/terms" className="underline underline-offset-2">
            Terms of Service
          </a>{" "}
          and{" "}
          <a href="/privacy" className="underline underline-offset-2">
            Privacy Policy
          </a>
          .
        </p>
      </div>
    </main>
  );
};

export default LoginPage;