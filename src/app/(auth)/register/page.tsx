"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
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
import { registerSchema } from "@/modules/auth/schemas";

export default function RegisterPage() {
  const router = useRouter();
  const { toast } = useToast();
  const [token, setToken] = React.useState("");
  const [invitedEmail, setInvitedEmail] = React.useState<string | null>(null);
  const [invitedName, setInvitedName] = React.useState<string | null>(null);
  const [password, setPassword] = React.useState("");
  const [confirmPassword, setConfirmPassword] = React.useState("");
  const [errors, setErrors] = React.useState<Record<string, string>>({});
  const [serverError, setServerError] = React.useState<string | null>(null);
  const [saving, setSaving] = React.useState(false);

  React.useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const t = params.get("token");
    if (!t) return;
    setToken(t);

    let cancelled = false;
    fetch(`/api/auth/register?token=${encodeURIComponent(t)}`)
      .then(async (res) => {
        const data = (await res.json()) as {
          email?: string;
          fullName?: string;
          error?: string;
        };
        if (cancelled) return;
        if (!res.ok) {
          setServerError(data.error ?? "Invite link is invalid or has expired.");
          return;
        }
        if (data.email) setInvitedEmail(data.email);
        if (data.fullName) setInvitedName(data.fullName);
      })
      .catch(() => {
        // Keep manual token fallback if lookup fails
      });
    return () => {
      cancelled = true;
    };
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setServerError(null);
    const parsed = registerSchema.safeParse({
      token,
      password,
      confirmPassword,
    });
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
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(parsed.data),
      });
      const data = (await res.json()) as { error?: string; email?: string };
      if (!res.ok) {
        setServerError(data.error ?? "Activation failed.");
        return;
      }
      toast("Account activated. You can now sign in.", "success");
      const targetEmail = data.email ?? invitedEmail;
      router.push(
        targetEmail
          ? `/login?email=${encodeURIComponent(targetEmail)}`
          : "/login",
      );
    } catch {
      setServerError("Network error while activating account.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <Card className="border-t-2 border-t-[var(--copper)]">
      <CardHeader>
        <CardTitle>Activate your account</CardTitle>
        <CardDescription>
          {invitedName
            ? `Welcome, ${invitedName}. Set your password to activate your account.`
            : "Set a password using your organization invite."}
        </CardDescription>
      </CardHeader>
      <form onSubmit={handleSubmit} noValidate>
        <CardContent className="space-y-4">
          {serverError && (
            <div
              role="alert"
              className="rounded-[6px] border border-[color-mix(in_oklab,var(--destructive)_45%,transparent)] bg-[color-mix(in_oklab,var(--destructive)_16%,transparent)] px-3 py-2 text-xs text-[#FCA5A5]"
            >
              {serverError}
            </div>
          )}
          {invitedEmail ? (
            <Input
              label="Work Email"
              type="email"
              value={invitedEmail}
              readOnly
              hint="Verified from your invitation."
            />
          ) : (
            <Input
              label="Invite Token"
              value={token}
              onChange={(e) => setToken(e.target.value)}
              error={errors.token}
              hint="Paste the invite token from your invitation."
              required
            />
          )}
          <Input
            label="New Password"
            type="password"
            autoComplete="new-password"
            placeholder="At least 8 characters"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            error={errors.password}
            required
          />
          <Input
            label="Confirm Password"
            type="password"
            autoComplete="new-password"
            placeholder="Re-enter password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            error={errors.confirmPassword}
            required
          />
        </CardContent>
        <CardFooter className="flex-col items-stretch gap-3">
          <Button type="submit" loading={saving} className="w-full rounded-[8px]">
            Set password &amp; activate
          </Button>
          <div className="text-center text-xs text-[var(--muted-foreground)]">
            Already activated?{" "}
            <Link
              href="/login"
              className="font-medium text-[var(--copper)] hover:underline"
            >
              Sign in
            </Link>
          </div>
        </CardFooter>
      </form>
    </Card>
  );
}
