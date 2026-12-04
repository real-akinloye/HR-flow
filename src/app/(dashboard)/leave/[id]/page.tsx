"use client";

import * as React from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useDevRole } from "@/components/layout/DevRoleContext";
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
  Dialog,
  ErrorState,
  Skeleton,
  Textarea,
  useToast,
} from "@/components/ui";
import { getLeaveRequestById } from "@/modules/leave/queries";
import { leaveRejectSchema } from "@/modules/leave/schemas";
import type { LeaveRequestView } from "@/types";

export default function LeaveDetailsPage() {
  const params = useParams<{ id: string }>();
  const { viewer } = useDevRole();
  const { toast } = useToast();

  const [leave, setLeave] = React.useState<LeaveRequestView | null | undefined>(
    undefined,
  );
  const [rejectOpen, setRejectOpen] = React.useState(false);
  const [reviewNote, setReviewNote] = React.useState("");
  const [noteError, setNoteError] = React.useState<string | undefined>();

  const isAdminOrHr =
    viewer.role === "ADMIN" || viewer.role === "HR_MANAGER";

  React.useEffect(() => {
    getLeaveRequestById(params.id).then(setLeave);
  }, [params.id]);

  if (leave === undefined) {
    return <Skeleton className="h-48 w-full" />;
  }

  if (!leave) {
    return (
      <ErrorState
        title="Leave request not found"
        message="No leave request matches this ID."
      />
    );
  }

  const canView = isAdminOrHr || leave.requesterId === viewer.id;
  if (!canView) {
    return (
      <ErrorState
        title="Access Restricted"
        message="You can only view your own leave requests."
      />
    );
  }

  const canReview =
    isAdminOrHr &&
    leave.status === "PENDING" &&
    leave.requesterId !== viewer.id;

  return (
    <div className="space-y-5">
      <div>
        <Link
          href="/leave"
          className="text-xs font-medium text-[var(--copper)] hover:underline"
        >
          ← Back to Leave
        </Link>
        <h1 className="font-display mt-1 text-[32px] leading-none font-extrabold text-[var(--foreground)] uppercase">
          Leave Request — {leave.requesterName}
        </h1>
      </div>

      <Card>
        <CardHeader>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <CardTitle>{leave.type} Leave</CardTitle>
            <Badge
              tone={
                leave.status === "APPROVED"
                  ? "success"
                  : leave.status === "REJECTED"
                    ? "danger"
                    : "warning"
              }
            >
              {leave.status}
            </Badge>
          </div>
        </CardHeader>
        <CardContent className="grid grid-cols-1 gap-4 text-sm sm:grid-cols-2">
          <div className="rounded-[8px] border border-[var(--border)] bg-[var(--secondary)]/40 p-3.5">
            <p className="text-[10px] font-bold tracking-[0.06em] text-[var(--muted-foreground)] uppercase">
              Dates
            </p>
            <p className="mt-1 font-medium text-[var(--foreground)]">
              {leave.startDate.slice(0, 10)} → {leave.endDate.slice(0, 10)}
            </p>
          </div>
          <div className="rounded-[8px] border border-[var(--border)] bg-[var(--secondary)]/40 p-3.5">
            <p className="text-[10px] font-bold tracking-[0.06em] text-[var(--muted-foreground)] uppercase">
              Department
            </p>
            <p className="mt-1 font-medium text-[var(--foreground)]">
              {leave.requesterDepartmentName ?? "None"}
            </p>
          </div>
          <div className="rounded-[8px] border border-[var(--border)] bg-[var(--secondary)]/40 p-3.5 sm:col-span-2">
            <p className="text-[10px] font-bold tracking-[0.06em] text-[var(--muted-foreground)] uppercase">
              Reason
            </p>
            <p className="mt-1 text-[var(--foreground)]">{leave.reason}</p>
          </div>
          {leave.reviewNote && (
            <div className="rounded-[8px] border border-[var(--border)] bg-[var(--secondary)]/40 p-3.5 sm:col-span-2">
              <p className="text-[10px] font-bold tracking-[0.06em] text-[var(--muted-foreground)] uppercase">
                Review Note ({leave.reviewerName})
              </p>
              <p className="mt-1 text-[var(--foreground)]">
                {leave.reviewNote}
              </p>
            </div>
          )}
        </CardContent>
        {canReview && (
          <CardFooter>
            <Button variant="danger" onClick={() => setRejectOpen(true)}>
              Reject
            </Button>
            <Button
              onClick={() => {
                setLeave({
                  ...leave,
                  status: "APPROVED",
                  reviewerId: viewer.id,
                  reviewerName: viewer.fullName,
                });
                toast("Leave request approved.", "success");
              }}
            >
              Approve Request
            </Button>
          </CardFooter>
        )}
      </Card>

      <Dialog
        open={rejectOpen}
        onClose={() => setRejectOpen(false)}
        title="Reject Leave Request"
        description="Provide a clear reason for rejecting this leave request."
        footer={
          <>
            <Button variant="outline" onClick={() => setRejectOpen(false)}>
              Cancel
            </Button>
            <Button
              variant="danger"
              onClick={() => {
                const parsed = leaveRejectSchema.safeParse({ reviewNote });
                if (!parsed.success) {
                  setNoteError(parsed.error.issues[0]?.message);
                  return;
                }
                setNoteError(undefined);
                setLeave({
                  ...leave,
                  status: "REJECTED",
                  reviewerId: viewer.id,
                  reviewerName: viewer.fullName,
                  reviewNote,
                });
                setRejectOpen(false);
                toast("Leave request rejected.", "info");
              }}
            >
              Confirm Reject
            </Button>
          </>
        }
      >
        <Textarea
          label="Rejection Note"
          value={reviewNote}
          onChange={(e) => setReviewNote(e.target.value)}
          error={noteError}
          required
        />
      </Dialog>
    </div>
  );
}
