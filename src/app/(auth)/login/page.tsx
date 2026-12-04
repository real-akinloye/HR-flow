"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { CheckCircle2 } from "lucide-react";
import {
  Button,
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
  Input,
  useToast,
} from "@/components/ui";
import { loginSchema } from "@/modules/auth/schemas";

export default function LoginPage() {
  const router = useRouter();
  const { toast } = useToast();
  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [errors, setErrors] = React.useState<Record<string, string>>({});
  const [serverError, setServerError] = React.useState<string | null>(null);
  const [signedIn, setSignedIn] = React.useState(false);
  const [saving, setSaving] = React.useState(false);

  React.useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const e = params.get("email");
    if (e) setEmail(e);
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setServerError(null);
    const parsed = loginSchema.safeParse({ email, password });
    if (!parsed.success) {
      const nextErrors: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        const key = String(issue.path[0] ?? "form");
        if (!nextErrors[key]) nextErrors[key] = issue.message;
      }
      setErrors(nextErrors);
      return;
    }

    setErrors({});
    setSaving(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(parsed.data),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setServerError(data.error ?? "Sign in failed.");
        return;
      }
      setSignedIn(true);
      try {
        window.localStorage.removeItem("hrflow_dev_role");
      } catch {
        // Ignore storage access errors
      }
      toast("Signed in successfully.", "success");
      setTimeout(() => {
        router.push("/dashboard");
        router.refresh();
      }, 650);
    } catch {
      setServerError("Network error while signing in.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <Card className="border-t-2 border-t-[var(--copper)]">
      <CardHeader>
        <CardTitle>Sign in to HRFlow</CardTitle>
        <CardDescription>
          Enter your work email and password to access your workspace.
        </CardDescription>
      </CardHeader>
      <form onSubmit={handleSubmit} noValidate>
        <CardContent className="space-y-4">
          {signedIn && (
            <div
              role="status"
              aria-live="polite"
              className="flex items-center gap-2.5 rounded-[6px] border border-emerald-500/40 bg-emerald-500/15 px-3 py-2.5 text-xs font-semibold text-emerald-400"
            >
              <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
              <span>Signed in! Redirecting to your workspace…</span>
            </div>
          )}
          {serverError && (
            <div
              role="alert"
              className="rounded-[6px] border border-[color-mix(in_oklab,var(--destructive)_45%,transparent)] bg-[color-mix(in_oklab,var(--destructive)_16%,transparent)] px-3 py-2 text-xs text-[#FCA5A5]"
            >
              {serverError}
            </div>
          )}
          <Input
            label="Work Email"
            type="email"
            autoComplete="email"
            placeholder="you@hrflow.dev"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            error={errors.email}
            required
          />
          <Input
            label="Password"
            type="password"
            autoComplete="current-password"
            placeholder="••••••••"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            error={errors.password}
            required
          />
        </CardContent>
        <CardFooter className="flex-col items-stretch gap-3">
          <Button
            type="submit"
            loading={saving}
            disabled={signedIn}
            className="w-full rounded-[8px]"
          >
            {signedIn ? (
              <span className="inline-flex items-center gap-1.5 text-emerald-950">
                <CheckCircle2 className="h-4 w-4" />
                Signed in
              </span>
            ) : (
              "Sign in"
            )}
          </Button>
          <div className="flex items-center justify-between text-xs text-[var(--muted-foreground)]">
            <Link
              href="/register?token=demo-invite-token"
              className="font-medium text-[var(--copper)] hover:underline"
            >
              Have an invite link? Activate
            </Link>
            <Link href="/dashboard" className="hover:underline">
              Live Demo
            </Link>
          </div>
        </CardFooter>
      </form>
    </Card>
  );
}
