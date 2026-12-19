"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  FiMail,
  FiLock,
  FiEye,
  FiEyeOff,
  FiArrowRight,
  FiUser,
  FiImage,
  FiFeather,
} from "react-icons/fi";
import useAuth from "@/hooks/useAuth";
import apiFetch from "@/utils/apiFetch";
import toast from "react-hot-toast";

const Page = () => {
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [profileImage, setProfileImage] = useState(null);
  const [imagePreview, setImagePreview] = useState("");
  const [accountCreated, setAccountCreated] = useState(false);

  const { registerUser, updateUser } = useAuth();
  const router = useRouter();

  const handleImageChange = (event) => {
    const file = event.target.files?.[0];

    if (!file) return;

    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      toast.error("Only JPEG, PNG, or WebP images are allowed.");
      event.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      toast.error("Image is too large. Maximum allowed size is 5 MB.");
      event.target.value = "";
      return;
    }

    setProfileImage(file);
    setImagePreview(URL.createObjectURL(file));
  };

  const handleRegister = async (event) => {
    event.preventDefault();
    setError("");

    if (!accountCreated) {
      if (password.length < 8) {
        setError("Password must contain at least 8 characters.");
        return;
      }

      if (password !== confirmPassword) {
        setError("Passwords do not match.");
        return;
      }

      if (!profileImage) {
        setError("Please add a profile photo.");
        return;
      }
    }

    setLoading(true);

    let created = accountCreated;

    try {
      if (!accountCreated) {
        const displayName = fullName.trim();

        const response = await registerUser(email.trim(), password);

        if (!response.user) {
          throw new Error("Account creation failed.");
        }

        await updateUser({ displayName });

        await apiFetch("/users/me", {
          method: "PUT",
          body: JSON.stringify({ displayName }),
        });

        setAccountCreated(true);
        created = true;
      }

      const formData = new FormData();
      formData.append("image", profileImage);

      const upload = await apiFetch("/uploads/profile", {
        method: "POST",
        body: formData,
      });

      const photoURL = upload?.data?.url;

      if (!photoURL) {
        throw new Error("Photo upload failed.");
      }

      await apiFetch("/users/me", {
        method: "PUT",
        body: JSON.stringify({ displayName: fullName.trim(), photoURL }),
      });

      toast.success("Account Created!");
      router.replace("/");
    } catch (error) {
      console.error("Registration error:", error);

      if (error.code === "auth/email-already-in-use") {
        setError("This email is already registered.");
        toast.error("Email already registered!");
      } else if (created) {
        setError("Photo upload failed. Please try again.");
        toast.error("Photo upload failed!");
      } else {
        setError("Registration failed. Please try again.");
        toast.error("Registration failed!");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="flex min-h-screen items-center justify-center p-4 sm:p-6 lg:p-10">
      <div className="w-full max-w-4xl rounded-3xl border border-base-300 bg-base-100 p-6 shadow-lg sm:p-8 lg:p-10">
        <div className="grid gap-8 lg:grid-cols-[0.9fr_1.1fr] lg:gap-12">
          <div className="lg:pr-4">
            <div className="mb-6 flex items-center gap-3 lg:mb-8">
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

            <p className="mb-3 text-sm font-bold uppercase tracking-[0.2em] text-brand-700">
              Join our community
            </p>

            <h2 className="text-3xl font-black tracking-tight text-base-content sm:text-4xl">
              Create your account
            </h2>

            <p className="mt-3 text-sm leading-6 text-base-content/60">
              Start as a reader. You can complete your author profile later.
            </p>

            <ul className="mt-8 hidden space-y-4 lg:block">
              {[
                "Explore published literary works",
                "Follow your favorite authors",
                "Build your own reading journey",
              ].map((feature) => (
                <li key={feature} className="flex items-center gap-3">
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-brand-100 text-brand-800">
                    <FiArrowRight size={14} />
                  </span>
                  <span className="text-sm font-medium text-ink-700">
                    {feature}
                  </span>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:border-l lg:border-base-300 lg:pl-10">
            <form onSubmit={handleRegister} className="space-y-4">
              <div className="form-control">
                <label htmlFor="fullName" className="label pb-2">
                  <span className="label-text font-semibold">Full name</span>
                </label>

                <div className="relative">
                  <FiUser
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-base-content/40"
                    size={18}
                  />
                  <input
                    id="fullName"
                    type="text"
                    placeholder="Your full name"
                    autoComplete="name"
                    required
                    maxLength={100}
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="input input-bordered h-14 w-full rounded-xl pl-11 focus:border-royal-500 focus:outline-none focus:ring-2 focus:ring-royal-500/25"
                  />
                </div>
              </div>

              <div className="form-control">
                <div className="label pb-1">
                  <span className="label-text font-semibold">
                    Profile photo
                  </span>
                </div>

                <div className="flex items-center gap-4">
                  <div className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-full border border-base-300 bg-base-200">
                    {imagePreview ? (
                      <img
                        src={imagePreview}
                        alt="Profile preview"
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <FiImage size={28} className="text-base-content/40" />
                    )}
                  </div>

                  <div className="flex-1">
                    <input
                      id="profileImage"
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      onChange={handleImageChange}
                      required
                      className="file-input file-input-bordered h-12 w-full rounded-xl"
                    />
                    <p className="mt-2 text-xs text-base-content/50">
                      Required. JPG, PNG, or WebP, max 5 MB.
                    </p>
                  </div>
                </div>
              </div>

              <div className="form-control">
                <label htmlFor="email" className="label pb-2">
                  <span className="label-text font-semibold">
                    Email address
                  </span>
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
                    maxLength={254}
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="input input-bordered h-14 w-full rounded-xl pl-11 focus:border-royal-500 focus:outline-none focus:ring-2 focus:ring-royal-500/25"
                  />
                </div>
              </div>

              <div className="form-control">
                <label htmlFor="password" className="label pb-2">
                  <span className="label-text font-semibold">Password</span>
                </label>

                <div className="relative">
                  <FiLock
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-base-content/40"
                    size={18}
                  />
                  <input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    placeholder="At least 8 characters"
                    autoComplete="new-password"
                    required
                    minLength={8}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="input input-bordered h-14 w-full rounded-xl pl-11 pr-12 focus:border-royal-500 focus:outline-none focus:ring-2 focus:ring-royal-500/25"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-base-content/50 hover:text-base-content"
                  >
                    {showPassword ? <FiEyeOff size={18} /> : <FiEye size={18} />}
                  </button>
                </div>
              </div>

              <div className="form-control">
                <label htmlFor="confirmPassword" className="label pb-2">
                  <span className="label-text font-semibold">
                    Confirm password
                  </span>
                </label>

                <div className="relative">
                  <FiLock
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-base-content/40"
                    size={18}
                  />
                  <input
                    id="confirmPassword"
                    type={showConfirmPassword ? "text" : "password"}
                    placeholder="Re-enter your password"
                    autoComplete="new-password"
                    required
                    minLength={8}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="input input-bordered h-14 w-full rounded-xl pl-11 pr-12 focus:border-royal-500 focus:outline-none focus:ring-2 focus:ring-royal-500/25"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      setShowConfirmPassword(!showConfirmPassword)
                    }
                    aria-label={
                      showConfirmPassword ? "Hide password" : "Show password"
                    }
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-base-content/50 hover:text-base-content"
                  >
                    {showConfirmPassword ? (
                      <FiEyeOff size={18} />
                    ) : (
                      <FiEye size={18} />
                    )}
                  </button>
                </div>
              </div>

              {error && (
                <p
                  role="alert"
                  className="rounded-xl bg-error/10 p-3 text-sm text-error"
                >
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={loading}
                className="btn h-14 min-h-14 w-full rounded-xl border-0 bg-ink text-base font-bold text-white shadow-lg transition hover:bg-royal-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading
                  ? accountCreated
                    ? "Uploading photo..."
                    : "Creating account..."
                  : accountCreated
                    ? "Upload photo"
                    : "Create account"}
                {!loading && <FiArrowRight size={18} />}
              </button>
            </form>

            <div className="divider my-6 text-xs text-base-content/40">
              ALREADY A MEMBER?
            </div>

            <p className="text-center text-sm text-base-content/70">
              Already have an account?{" "}
              <Link
                href="/login"
                className="font-bold text-royal-700 hover:underline"
              >
                Sign in
              </Link>
            </p>

            <p className="mt-6 text-center text-xs leading-5 text-base-content/50">
              By creating an account, you agree to our{" "}
              <Link href="/terms" className="underline underline-offset-2">
                Terms of Service
              </Link>{" "}
              and{" "}
              <Link href="/privacy" className="underline underline-offset-2">
                Privacy Policy
              </Link>
              .
            </p>
          </div>
        </div>
      </div>
    </main>
  );
};

export default Page;