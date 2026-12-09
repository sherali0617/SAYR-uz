"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, ShieldCheck, Sparkles, User } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import { useAppState } from "@/context/AppStateContext";

export default function AuthPage() {
  const router = useRouter();
  const { t } = useLanguage();
  const { supabaseConnected, loginAsDemo, loginWithForm, loginWithGoogle } =
    useAppState();

  const [mode, setMode] = useState<"login" | "signup" | "forgot">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [username, setUsername] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [resetMsg, setResetMsg] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    if (mode === "forgot") {
      setResetMsg(true);
      return;
    }
    setLoading(true);
    const res = await loginWithForm(email, password, mode, fullName, username);
    setLoading(false);
    if (!res.ok) {
      setErrorMsg(res.error || "Xatolik yuz berdi");
      return;
    }
    router.push("/me");
  };

  return (
    <div className="mx-auto max-w-md px-4 py-10 space-y-6">
      <div className="hava-card rounded-[28px] p-6 sm:p-8 space-y-6 shadow-xl">
        <div className="text-center space-y-1">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-[#0e1e2e] text-sky-400 font-extrabold text-xl">
            H
          </div>
          <h1 className="text-2xl font-bold">
            {mode === "login"
              ? t.auth.loginTitle
              : mode === "signup"
              ? t.auth.signupTitle
              : t.auth.forgotTitle}
          </h1>
          <p className="text-[11px] opacity-60">
            {supabaseConnected ? t.controls.liveDbBadge : t.controls.demoBadge}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3.5">
          {mode === "signup" && (
            <>
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder={t.auth.fullName}
                className="w-full rounded-xl border border-[var(--hava-border)] bg-[var(--hava-bg)] px-4 py-3 text-sm outline-none focus:border-sky-500"
              />
              <input
                type="text"
                required
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder={t.auth.username}
                className="w-full rounded-xl border border-[var(--hava-border)] bg-[var(--hava-bg)] px-4 py-3 text-sm outline-none focus:border-sky-500"
              />
            </>
          )}

          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder={t.auth.email}
            className="w-full rounded-xl border border-[var(--hava-border)] bg-[var(--hava-bg)] px-4 py-3 text-sm outline-none focus:border-sky-500"
          />

          {mode !== "forgot" && (
            <input
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder={t.auth.password}
              className="w-full rounded-xl border border-[var(--hava-border)] bg-[var(--hava-bg)] px-4 py-3 text-sm outline-none focus:border-sky-500"
            />
          )}

          {errorMsg && (
            <p className="rounded-xl bg-rose-500/15 px-3 py-2 text-xs text-rose-500 font-semibold">
              {errorMsg}
            </p>
          )}

          {resetMsg && (
            <p className="rounded-xl bg-sky-500/15 px-3 py-2 text-xs text-sky-600 dark:text-sky-300">
              {t.auth.resetSent}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#0e1e2e] py-3 text-sm font-bold text-white shadow-lg hover:bg-slate-800 transition"
          >
            {loading && <Loader2 className="h-4 w-4 animate-spin" />}
            {mode === "login"
              ? t.auth.loginBtn
              : mode === "signup"
              ? t.auth.signupBtn
              : t.auth.forgotTitle}
          </button>
        </form>

        {mode !== "forgot" && (
          <button
            type="button"
            onClick={async () => {
              await loginWithGoogle();
              if (!supabaseConnected) router.push("/me");
            }}
            className="w-full rounded-full border border-[var(--hava-border)] py-2.5 text-xs font-semibold hover:bg-sky-500/10"
          >
            {t.auth.googleBtn}
          </button>
        )}

        <div className="flex flex-col items-center gap-2 text-xs opacity-75">
          {mode === "login" && (
            <button
              type="button"
              onClick={() => setMode("forgot")}
              className="hover:text-sky-500"
            >
              {t.auth.forgotLink}
            </button>
          )}
          <button
            type="button"
            onClick={() => setMode(mode === "login" ? "signup" : "login")}
            className="hover:text-sky-500"
          >
            {mode === "login" ? t.auth.switchToSignup : t.auth.switchToLogin}
          </button>
        </div>
      </div>

      {/* Demo Quick-Switch (only when testing without live Supabase account) */}
      <div className="hava-card rounded-[24px] p-5 space-y-3 border-amber-400/35">
        <div className="flex items-center gap-2 text-xs font-bold text-amber-500">
          <Sparkles className="h-4 w-4" />
          {t.auth.demoPanelTitle}
        </div>
        <div className="grid gap-2 sm:grid-cols-2">
          <button
            type="button"
            onClick={() => {
              loginAsDemo("user");
              router.push("/me");
            }}
            className="flex items-center justify-center gap-2 rounded-2xl border border-[var(--hava-border)] px-3 py-2.5 text-xs font-semibold hover:bg-sky-500/10"
          >
            <User className="h-4 w-4 text-sky-500" />
            {t.auth.demoUserBtn}
          </button>
          <button
            type="button"
            onClick={() => {
              loginAsDemo("admin");
              router.push("/admin");
            }}
            className="flex items-center justify-center gap-2 rounded-2xl border border-amber-400/40 px-3 py-2.5 text-xs font-semibold text-amber-600 dark:text-amber-300 hover:bg-amber-400/10"
          >
            <ShieldCheck className="h-4 w-4" />
            {t.auth.demoAdminBtn}
          </button>
        </div>
      </div>
    </div>
  );
}
