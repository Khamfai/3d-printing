"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { useAuthStore } from "@/store/auth-store";
import { authAPI } from "@/services/auth.service";

const MIN_PASSWORD_LENGTH = 8;

export function RegisterForm() {
  const router = useRouter();
  const t = useTranslations("auth");
  const setAuth = useAuthStore((s) => s.setAuth);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (password !== confirmPassword) {
      setError(t("register.passwordMismatch"));
      return;
    }

    if (password.length < MIN_PASSWORD_LENGTH) {
      setError(t("register.passwordTooShort", { min: MIN_PASSWORD_LENGTH }));
      return;
    }

    setIsLoading(true);

    try {
      const res = await authAPI.register({ email, name, password });
      if (res.success && res.data) {
        setAuth(res.data.user, res.data.token);
        localStorage.setItem("auth-token", res.data.token);
        router.push("/dashboard");
      } else {
        setError(res.message || t("register.failed"));
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : t("register.failed"));
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <Input label={t("fields.name")} value={name} onChange={(e) => setName(e.target.value)} required autoComplete="name" />
      <Input label={t("fields.email")} type="email" value={email} onChange={(e) => setEmail(e.target.value)} required autoComplete="email" />
      <Input label={t("fields.password")} type="password" value={password} onChange={(e) => setPassword(e.target.value)} required autoComplete="new-password" />
      <Input label={t("fields.confirmPassword")} type="password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} required autoComplete="new-password" />

      {error && (
        <p className="text-sm text-red-600 bg-red-50 p-3 rounded-lg" role="alert">{error}</p>
      )}

      <Button type="submit" className="w-full" isLoading={isLoading}>
        {t("register.submit")}
      </Button>

      <p className="text-center text-sm text-gray-500">
        {t("register.hasAccount")}{" "}
        <Link href="/login" className="text-brand-600 hover:text-brand-700 font-medium">{t("register.signInLink")}</Link>
      </p>
    </form>
  );
}
