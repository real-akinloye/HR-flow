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
  Select,
  Textarea,
  useToast,
} from "@/components/ui";
import { leaveRequestSchema } from "@/modules/leave/schemas";
import type { LeaveType } from "@/types";

export default function NewLeavePage() {
  const router = useRouter();
  const { toast } = useToast();
  const [type, setType] = React.useState<LeaveType>("ANNUAL");
  const [startDate, setStartDate] = React.useState("2026-12-21");
  const [endDate, setEndDate] = React.useState("2026-12-23");
  const [reason, setReason] = React.useState("");
  const [errors, setErrors] = React.useState<Record<string, string>>({});
  const [saving, setSaving] = React.useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const parsed = leaveRequestSchema.safeParse({
      type,
      startDate,
      endDate,
      reason,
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
    await new Promise((r) => setTimeout(r, 350));
    setSaving(false);
    toast("Leave request submitted.", "success");
    router.push("/leave");
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Request Leave</CardTitle>
        <CardDescription>
          Submit a time-off request for HR review.
        </CardDescription>
      </CardHeader>
      <form onSubmit={handleSubmit} noValidate>
        <CardContent className="space-y-4">
          <Select
            label="Leave Type"
            value={type}
            onChange={(e) => setType(e.target.value as LeaveType)}
            options={[
              { value: "ANNUAL", label: "Annual Leave" },
              { value: "SICK", label: "Sick Leave" },
              { value: "PARENTAL", label: "Parental Leave" },
              { value: "UNPAID", label: "Unpaid Leave" },
              { value: "OTHER", label: "Other" },
            ]}
          />
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Input
              label="Start Date"
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              error={errors.startDate}
              required
            />
            <Input
              label="End Date"
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              error={errors.endDate}
              required
            />
          </div>
          <Textarea
            label="Reason"
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            error={errors.reason}
            placeholder="Briefly explain your leave request..."
            required
          />
        </CardContent>
        <CardFooter>
          <Link href="/leave">
            <Button variant="outline">Cancel</Button>
          </Link>
          <Button type="submit" loading={saving}>
            Submit Request
          </Button>
        </CardFooter>
      </form>
    </Card>
  );
}
