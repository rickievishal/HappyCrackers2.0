"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Script from "next/script";
import { useRouter } from "next/navigation";
import { getApiError } from "@/lib/api";
import { useAuth } from "@/lib/auth-context";

export default function AccountForm({ mode }) {
  const isRegister = mode === "register";
  const router = useRouter();
  const { user, isChecking, signIn, signUp, signInWithGoogle } = useAuth();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [googleScriptLoaded, setGoogleScriptLoaded] = useState(false);
  const googleButton = useRef(null);
  const googleHandler = useRef(null);
  const googleClientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;

  useEffect(() => {
    if (user) router.replace("/account/orders");
  }, [router, user]);

  useEffect(() => {
    googleHandler.current = async (credential) => {
      setIsSubmitting(true);
      setError("");
      try {
        await signInWithGoogle(credential);
        router.push("/account/orders");
      } catch (requestError) {
        setError(getApiError(requestError, "Google sign-in failed."));
      } finally {
        setIsSubmitting(false);
      }
    };
  }, [router, signInWithGoogle]);

  useEffect(() => {
    if (!googleScriptLoaded || !googleClientId || !googleButton.current || !window.google?.accounts?.id) {
      return;
    }

    googleButton.current.replaceChildren();
    window.google.accounts.id.initialize({
      client_id: googleClientId,
      callback: (response) => {
        if (response.credential) {
          googleHandler.current?.(response.credential);
        } else {
          setError("Google did not return a sign-in credential. Please try again.");
        }
      },
    });
    window.google.accounts.id.renderButton(googleButton.current, {
      theme: "outline",
      size: "large",
      text: "continue_with",
      shape: "rectangular",
      width: 300,
    });
  }, [googleClientId, googleScriptLoaded]);

  async function handleSubmit(event) {
    event.preventDefault();
    setIsSubmitting(true);
    setError("");
    try {
      if (isRegister) {
        await signUp({ name, email, password });
      } else {
        await signIn({ email, password });
      }
      router.push("/account/orders");
    } catch (requestError) {
      setError(getApiError(requestError, "Could not sign in. Please try again."));
    } finally {
      setIsSubmitting(false);
    }
  }

  if (isChecking || user) {
    return <p className="text-sm text-center py-16">Checking your account...</p>;
  }

  return (
    <section className="max-w-md mx-auto px-4 py-16">
      <div className="border border-black p-6 sm:p-8">
        <h1 className="text-2xl font-bold tracking-tight">
          {isRegister ? "Create your account" : "Sign in"}
        </h1>
        <p className="text-sm mt-2">
          {isRegister
            ? "Create an account to keep your orders together."
            : "Sign in to view your account and orders."}
        </p>

        <form className="mt-6 flex flex-col gap-4" onSubmit={handleSubmit}>
          {isRegister && (
            <label className="text-sm">
              Name
              <input
                autoComplete="name"
                className="mt-1 w-full border border-black p-2 outline-none"
                maxLength={120}
                onChange={(event) => setName(event.target.value)}
                required
                value={name}
              />
            </label>
          )}
          <label className="text-sm">
            Email
            <input
              autoComplete="email"
              className="mt-1 w-full border border-black p-2 outline-none"
              onChange={(event) => setEmail(event.target.value)}
              required
              type="email"
              value={email}
            />
          </label>
          <label className="text-sm">
            Password
            <input
              autoComplete={isRegister ? "new-password" : "current-password"}
              className="mt-1 w-full border border-black p-2 outline-none"
              maxLength={72}
              minLength={isRegister ? 8 : undefined}
              onChange={(event) => setPassword(event.target.value)}
              required
              type="password"
              value={password}
            />
          </label>
          {error && <p className="text-sm text-red-700" role="alert">{error}</p>}
          <button
            className="border border-black bg-[#BBFF27] px-4 py-2 text-sm font-bold hover:bg-[#bdf448] disabled:opacity-60"
            disabled={isSubmitting}
            type="submit"
          >
            {isSubmitting ? "Please wait..." : isRegister ? "Create account" : "Sign in"}
          </button>
        </form>

        <div className="my-5 flex items-center gap-3 text-xs">
          <span className="h-px flex-1 bg-black" />
          <span>OR</span>
          <span className="h-px flex-1 bg-black" />
        </div>

        {googleClientId ? (
          <>
            <Script
              src="https://accounts.google.com/gsi/client"
              strategy="afterInteractive"
              onReady={() => setGoogleScriptLoaded(true)}
            />
            <div className="flex min-h-10 justify-center" ref={googleButton} />
          </>
        ) : (
          <p className="border border-black p-3 text-center text-xs">
            Google sign-in will be available after the Google client ID is configured.
          </p>
        )}

        <p className="mt-6 text-sm">
          {isRegister ? "Already have an account? " : "New here? "}
          <Link
            className="underline"
            href={isRegister ? "/account/login" : "/account/register"}
          >
            {isRegister ? "Sign in" : "Create an account"}
          </Link>
        </p>
      </div>
    </section>
  );
}
