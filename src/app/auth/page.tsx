"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { ShieldCheck, Sparkles, User } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import { useAppState } from "@/context/AppStateContext";

export default function AuthPage() {
  const router = useRouter();
  const { t } = useLanguage();
  const { loginAsDemo, loginWithForm } = useAppState();

  const [mode, setMode] = useState<"login" | "signup" | "forgot">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [username, setUsername] = useState("");
  const [resetMsg, setResetMsg] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (mode === "forgot") {
      setResetMsg(true);
      return;
    }
    loginWithForm(email, fullName, username);
    router.push("/me");
  };

  return (
    <div className="mx-auto max-w-md px-4 py-10 space-y-6">
      {/* Main Auth Card */}
      <div className="frost-glass rounded-[2rem] p-6 sm:p-8 space-y-6 shadow-2xl">
        <div className="text-center space-y-1">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-br from-sky-400 to-amber-300 text-slate-950 font-extrabold text-xl">
            H
          </div>
          <h1 className="font-display text-2xl font-extrabold">
            {mode === "login"
              ? t.auth.loginTitle
              : mode === "signup"
              ? t.auth.signupTitle
              : t.auth.forgotTitle}
          </h1>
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

          {resetMsg && (
            <p className="rounded-xl bg-sky-400/15 px-3 py-2 text-xs text-sky-200">
              {t.auth.resetSent}
            </p>
          )}

          <button
            type="submit"
            className="w-full rounded-full bg-[#0e1e2e] py-3 text-sm font-bold text-white shadow-lg hover:bg-slate-800 transition"
          >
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
            onClick={() => {
              loginAsDemo("user");
              router.push("/me");
            }}
            className="frost-glass w-full rounded-full py-2.5 text-xs font-semibold hover:border-sky-300/50"
          >
            {t.auth.googleBtn}
          </button>
        )}

        <div className="flex flex-col items-center gap-2 text-xs opacity-75">
          {mode === "login" && (
            <button
              type="button"
              onClick={() => setMode("forgot")}
              className="hover:text-sky-300"
            >
              {t.auth.forgotLink}
            </button>
          )}
          <button
            type="button"
            onClick={() => setMode(mode === "login" ? "signup" : "login")}
            className="hover:text-amber-300"
          >
            {mode === "login" ? t.auth.switchToSignup : t.auth.switchToLogin}
          </button>
        </div>
      </div>

      {/* Clearly Separated Demo Role Switcher */}
      <div className="frost-glass rounded-3xl p-5 space-y-3 border-amber-400/25">
        <div className="flex items-center gap-2 text-xs font-bold text-amber-300">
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
            className="frost-glass flex items-center justify-center gap-2 rounded-2xl px-3 py-2.5 text-xs font-semibold hover:border-sky-300/50"
          >
            <User className="h-4 w-4 text-sky-300" />
            {t.auth.demoUserBtn}
          </button>
          <button
            type="button"
            onClick={() => {
              loginAsDemo("admin");
              router.push("/admin");
            }}
            className="frost-glass flex items-center justify-center gap-2 rounded-2xl px-3 py-2.5 text-xs font-semibold text-amber-300 hover:border-amber-400/50"
          >
            <ShieldCheck className="h-4 w-4" />
            {t.auth.demoAdminBtn}
          </button>
        </div>
      </div>
    </div>
  );
}
