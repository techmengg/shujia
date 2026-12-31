"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { FormEvent, useState, useTransition } from "react";

import { googleErrorMessage } from "./google-error";

type FieldErrors = Partial<Record<string, string[]>>;

export function RegisterForm() {
  const [name, setName] = useState("");
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [formError, setFormError] = useState<string | null>(
    googleErrorMessage(useSearchParams().get("error")),
  );
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [isPending, startTransition] = useTransition();

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFormError(null);
    setFieldErrors({});
    setSuccessMessage(null);

    startTransition(async () => {
      try {
        const response = await fetch("/api/auth/register", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            name: name.trim() || undefined,
            username: username.trim().toLowerCase(),
            email,
            password,
          }),
        });

        const data = await response.json().catch(() => ({}));

        if (!response.ok) {
          if (response.status === 422) {
            setFieldErrors((data as { errors?: FieldErrors }).errors ?? {});
            setFormError("Please fix the highlighted fields.");
          } else {
            setFormError((data as { message?: string }).message ?? "Unable to create your account.");
          }
          return;
        }

        const baseMessage =
          (data as { message?: string }).message ??
          "Check your inbox to verify your email before signing in.";
        const verificationUrl =
          typeof (data as { verificationUrl?: string }).verificationUrl === "string"
            ? (data as { verificationUrl?: string }).verificationUrl
            : null;

        setSuccessMessage(
          verificationUrl
            ? `${baseMessage}\nVerification link (development only): ${verificationUrl}`
            : baseMessage,
        );
        setName("");
        setUsername("");
        setEmail("");
        setPassword("");
        setFormError(null);
        setFieldErrors({});
      } catch (error) {
        console.error("Registration failed", error);
        setFormError("Unable to create your account. Please try again.");
      }
    });
  };

  return (
    <form className="space-y-5" onSubmit={handleSubmit}>
      <div className="space-y-4">
        <Link
          href="/api/auth/google?context=register"
          prefetch={false}
          className="flex items-center justify-center gap-2.5 border border-white/15 px-4 py-2.5 text-sm text-white transition-colors hover:border-white/30"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="none"
            aria-hidden="true"
            className="h-4 w-4 shrink-0"
          >
            <path
              d="M22 12.23c0-.79-.07-1.54-.21-2.27H12v4.29h5.62c-.24 1.37-.98 2.53-2.09 3.31v2.75h3.39c1.98-1.82 3.08-4.5 3.08-8.08Z"
              fill="#4285F4"
            />
            <path
              d="M12 23c2.7 0 4.97-.9 6.63-2.43l-3.39-2.75c-.94.63-2.15 1-3.24 1-2.49 0-4.59-1.68-5.34-3.94H3.16v2.85C4.8 20.98 8.16 23 12 23Z"
              fill="#34A853"
            />
            <path
              d="M6.66 14.88c-.21-.63-.33-1.31-.33-2.01 0-.7.12-1.38.33-2.01V8.01H3.16A10.96 10.96 0 0 0 2 12.87c0 1.74.4 3.39 1.16 4.86l3.5-2.85Z"
              fill="#FBBC05"
            />
            <path
              d="M12 7.46c1.46 0 2.78.5 3.8 1.47l2.85-2.85C16.97 4.38 14.7 3.5 12 3.5 8.16 3.5 4.8 5.52 3.16 8.99l3.5 2.85C7.41 9.58 9.51 7.46 12 7.46Z"
              fill="#EA4335"
            />
          </svg>
          Continue with Google
        </Link>

        <div className="flex items-center gap-3 text-xs text-surface-subtle">
          <span className="h-px flex-1 bg-white/10" aria-hidden="true" />
          or
          <span className="h-px flex-1 bg-white/10" aria-hidden="true" />
        </div>
      </div>

      <div className="grid gap-5 md:grid-cols-2 md:gap-4">
        <div className="space-y-1.5">
          <label htmlFor="name" className="text-xs text-surface-subtle">
            Display name <span className="italic">(optional)</span>
          </label>
          <input
            id="name"
            type="text"
            autoComplete="name"
            value={name}
            onChange={(event) => setName(event.target.value)}
            className="w-full border border-white/15 bg-transparent px-3 py-2 text-sm text-white placeholder:text-surface-subtle focus:border-accent focus:outline-none"
          />
          {fieldErrors.name ? (
            <p className="text-xs text-red-300">{fieldErrors.name.join(" ")}</p>
          ) : null}
        </div>

        <div className="space-y-1.5">
          <label htmlFor="username" className="text-xs text-surface-subtle">
            Username
          </label>
          <input
            id="username"
            type="text"
            autoComplete="username"
            value={username}
            onChange={(event) =>
              setUsername(event.target.value.replace(/[^a-zA-Z0-9_]/g, "").toLowerCase())
            }
            className="w-full border border-white/15 bg-transparent px-3 py-2 text-sm text-white placeholder:text-surface-subtle focus:border-accent focus:outline-none"
            maxLength={32}
            required
          />
          {fieldErrors.username ? (
            <p className="text-xs text-red-300">{fieldErrors.username.join(" ")}</p>
          ) : null}
        </div>
      </div>

      <div className="space-y-1.5">
        <label htmlFor="email" className="text-xs text-surface-subtle">
          Email
        </label>
        <input
          id="email"
          type="email"
          autoComplete="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          className="w-full border border-white/15 bg-transparent px-3 py-2 text-sm text-white placeholder:text-surface-subtle focus:border-accent focus:outline-none"
          required
        />
        {fieldErrors.email ? (
          <p className="text-xs text-red-300">{fieldErrors.email.join(" ")}</p>
        ) : null}
      </div>

      <div className="space-y-1.5">
        <label htmlFor="password" className="text-xs text-surface-subtle">
          Password
        </label>
        <input
          id="password"
          type="password"
          autoComplete="new-password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          className="w-full border border-white/15 bg-transparent px-3 py-2 text-sm text-white placeholder:text-surface-subtle focus:border-accent focus:outline-none"
          required
        />
        {fieldErrors.password ? (
          <p className="text-xs text-red-300">{fieldErrors.password.join(" ")}</p>
        ) : null}
      </div>

      {formError ? (
        <p className="text-xs text-red-300">{formError}</p>
      ) : null}

      {successMessage ? (
        <p className="break-all whitespace-pre-line text-xs text-white/70">{successMessage}</p>
      ) : null}

      <button
        type="submit"
        disabled={isPending}
        className="w-full border border-white/20 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:border-white/40 disabled:opacity-50"
      >
        {isPending ? "Creating…" : "Create account"}
      </button>

      <p className="text-xs text-surface-subtle">
        Already have an account?{" "}
        <Link href="/login" className="text-accent transition-colors hover:text-white">
          Sign in
        </Link>
        .
      </p>
    </form>
  );
}
