"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useDevRole } from "@/components/layout/DevRoleContext";
import {
  Button,
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
  Select,
  Textarea,
  useToast,
} from "@/components/ui";
import { canSendAsDepartment } from "@/lib/permissions/visibility";
import { listMessageRecipients } from "@/modules/messages/queries";
import { newConversationSchema } from "@/modules/messages/schemas";
import type { DepartmentView, EmployeeView } from "@/types";

export default function NewMessagePage() {
  const router = useRouter();
  const { viewer } = useDevRole();
  const { toast } = useToast();

  const [employees, setEmployees] = React.useState<EmployeeView[]>([]);
  const [departments, setDepartments] = React.useState<DepartmentView[]>([]);
  const [targetType, setTargetType] = React.useState<"EMPLOYEE" | "DEPARTMENT">(
    "EMPLOYEE",
  );
  const [targetId, setTargetId] = React.useState("");
  const [sendAsDepartmentId, setSendAsDepartmentId] = React.useState("");
  const [content, setContent] = React.useState("");
  const [errors, setErrors] = React.useState<Record<string, string>>({});
  const [saving, setSaving] = React.useState(false);

  React.useEffect(() => {
    listMessageRecipients().then((res) => {
      setEmployees(res.employees);
      setDepartments(res.departments);
    });
  }, []);

  const headedDepts = departments.filter((d) =>
    canSendAsDepartment(
      {
        id: viewer.id,
        departmentId: viewer.departmentId,
        headedIds: viewer.headedIds,
      },
      d.id,
    ),
  );

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const parsed = newConversationSchema.safeParse({
      targetType,
      targetId,
      sendAsDepartmentId: sendAsDepartmentId || null,
      content,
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
      const res = await fetch("/api/messages/conversations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(parsed.data),
      });
      const data = (await res.json()) as {
        conversationId?: string;
        error?: string;
      };
      if (!res.ok || !data.conversationId) {
        toast(data.error ?? "Unable to start conversation.", "error");
        return;
      }
      toast("Conversation started.", "success");
      router.push(`/messages/${data.conversationId}`);
      router.refresh();
    } catch {
      toast("Network error while starting conversation.", "error");
    } finally {
      setSaving(false);
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>New Message</CardTitle>
        <CardDescription>
          Message a colleague privately or start a department conversation.
        </CardDescription>
      </CardHeader>
      <form onSubmit={handleSubmit} noValidate>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Select
              label="Recipient Type"
              value={targetType}
              onChange={(e) => {
                setTargetType(e.target.value as "EMPLOYEE" | "DEPARTMENT");
                setTargetId("");
              }}
              options={[
                { value: "EMPLOYEE", label: "Employee (Private)" },
                { value: "DEPARTMENT", label: "Department" },
              ]}
            />
            <Select
              label={
                targetType === "EMPLOYEE"
                  ? "Select Employee"
                  : "Select Department"
              }
              placeholder="Choose recipient..."
              value={targetId}
              onChange={(e) => setTargetId(e.target.value)}
              error={errors.targetId}
              options={
                targetType === "EMPLOYEE"
                  ? employees
                      .filter((e) => e.id !== viewer.id)
                      .map((e) => ({
                        value: e.id,
                        label: `${e.fullName} (${e.position})`,
                      }))
                  : departments.map((d) => ({ value: d.id, label: d.name }))
              }
              required
            />
          </div>

          {headedDepts.length > 0 && (
            <Select
              label="Send On Behalf Of"
              value={sendAsDepartmentId}
              onChange={(e) => setSendAsDepartmentId(e.target.value)}
              options={[
                { value: "", label: `Yourself (${viewer.fullName})` },
                ...headedDepts.map((d) => ({
                  value: d.id,
                  label: `Department: ${d.name}`,
                })),
              ]}
              hint="Available because you are a department head."
            />
          )}

          <Textarea
            label="Message"
            value={content}
            onChange={(e) => setContent(e.target.value)}
            error={errors.content}
            placeholder="Write your message..."
            required
          />
        </CardContent>
        <CardFooter>
          <Link href="/messages">
            <Button variant="outline">Cancel</Button>
          </Link>
          <Button type="submit" loading={saving}>
            Send Message
          </Button>
        </CardFooter>
      </form>
    </Card>
  );
}
