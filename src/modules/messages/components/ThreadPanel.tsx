"use client";

import * as React from "react";
import Link from "next/link";
import { Download, ExternalLink, Eye, Paperclip, Send } from "lucide-react";
import { useDevRole } from "@/components/layout/DevRoleContext";
import {
  Badge,
  Button,
  Dialog,
  EmptyState,
  UploadProgress,
  useToast,
} from "@/components/ui";
import { canSendAsDepartment } from "@/lib/permissions/visibility";
import { sendMessageSchema } from "@/modules/messages/schemas";
import type { AttachmentView, ConversationView, MessageView } from "@/types";

export function ThreadPanel({
  conversation,
  initialMessages,
  headedDepartments,
}: {
  conversation: ConversationView;
  initialMessages: MessageView[];
  headedDepartments: { id: string; name: string }[];
}) {
  const { viewer } = useDevRole();
  const { toast } = useToast();

  const [messages, setMessages] = React.useState<MessageView[]>(initialMessages);
  const [content, setContent] = React.useState("");
  const [error, setError] = React.useState<string | undefined>();
  const [sendAsDeptId, setSendAsDeptId] = React.useState("");
  const [uploadPct, setUploadPct] = React.useState<number | null>(null);
  const [pendingFile, setPendingFile] = React.useState<File | null>(null);
  const [uploadedAttachment, setUploadedAttachment] = React.useState<{
    fileName: string;
    mimeType: string;
    size: number;
    storageKey: string;
  } | null>(null);
  const [sending, setSending] = React.useState(false);
  const [previewAtt, setPreviewAtt] = React.useState<AttachmentView | null>(
    null,
  );
  const [localObjectUrls, setLocalObjectUrls] = React.useState<
    Record<string, string>
  >({});
  const localUrlsRef = React.useRef<Record<string, string>>({});

  React.useEffect(() => {
    localUrlsRef.current = localObjectUrls;
  }, [localObjectUrls]);

  React.useEffect(() => {
    return () => {
      Object.values(localUrlsRef.current).forEach((url) =>
        URL.revokeObjectURL(url),
      );
    };
  }, []);

  function getAttachmentUrl(
    att: AttachmentView,
    download = false,
  ): string | null {
    const localUrl = localObjectUrls[att.id];
    if (localUrl) return localUrl;
    if (/^[0-9a-fA-F]{24}$/.test(att.id)) {
      return `/api/attachments/${att.id}${download ? "?download=1" : ""}`;
    }
    return null;
  }

  function handleDownload(att: AttachmentView) {
    const url = getAttachmentUrl(att, true);
    if (!url) {
      toast(
        "Demo attachment — upload a file in the composer to download it.",
        "info",
      );
      return;
    }
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = att.fileName;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
  }

  React.useEffect(() => {
    setMessages(initialMessages);
  }, [initialMessages]);

  const sendableDepartments = headedDepartments.filter((d) =>
    canSendAsDepartment(
      {
        id: viewer.id,
        departmentId: viewer.departmentId,
        headedIds: viewer.headedIds,
      },
      d.id,
    ),
  );

  async function handleFileSelect(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setPendingFile(file);
    setUploadedAttachment(null);
    setUploadPct(30);

    try {
      const formData = new FormData();
      formData.append("file", file);
      const res = await fetch("/api/attachments/upload", {
        method: "POST",
        body: formData,
      });
      const data = (await res.json()) as {
        fileName?: string;
        mimeType?: string;
        size?: number;
        storageKey?: string;
        error?: string;
      };
      if (!res.ok || !data.storageKey) {
        setPendingFile(null);
        setUploadPct(null);
        toast(data.error ?? "File upload failed.", "error");
        return;
      }
      setUploadedAttachment({
        fileName: data.fileName ?? file.name,
        mimeType: data.mimeType ?? (file.type || "application/octet-stream"),
        size: data.size ?? file.size,
        storageKey: data.storageKey,
      });
      setUploadPct(100);
      await new Promise((r) => setTimeout(r, 200));
    } catch {
      setPendingFile(null);
      toast("Network error while uploading file.", "error");
    } finally {
      setUploadPct(null);
    }
  }

  async function handleSend(e: React.FormEvent) {
    e.preventDefault();
    if (sending) return;
    const parsed = sendMessageSchema.safeParse({
      content,
      senderDepartmentId: sendAsDeptId || null,
      attachment: uploadedAttachment,
    });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message);
      return;
    }
    setError(undefined);
    setSending(true);

    try {
      const res = await fetch(
        `/api/messages/conversations/${encodeURIComponent(conversation.id)}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(parsed.data),
        },
      );
      const data = (await res.json()) as {
        message?: MessageView;
        error?: string;
      };
      if (!res.ok || !data.message) {
        setError(data.error ?? "Unable to send message.");
        return;
      }

      if (pendingFile && data.message.attachments[0]) {
        const objectUrl = URL.createObjectURL(pendingFile);
        setLocalObjectUrls((prev) => ({
          ...prev,
          [data.message!.attachments[0]!.id]: objectUrl,
        }));
      }

      setMessages((prev) => [...prev, data.message!]);
      setContent("");
      setPendingFile(null);
      setUploadedAttachment(null);
      toast("Message sent.", "success");
    } catch {
      setError("Network error while sending message.");
    } finally {
      setSending(false);
    }
  }

  return (
    <div className="flex h-full min-h-[540px] flex-col">
      {/* Thread Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border)] px-5 py-4">
        <div>
          <Link
            href="/messages"
            className="mb-1 inline-block text-xs font-medium text-[var(--copper)] hover:underline md:hidden"
          >
            ← All Conversations
          </Link>
          <h2 className="text-sm font-bold text-[var(--foreground)]">
            {conversation.title}
          </h2>
          <p className="mt-0.5 text-[11px] text-[var(--muted-foreground)]">
            {conversation.type === "DIRECT"
              ? "Private — visible only to the 2 participants"
              : "Department channel — visible to department members & heads"}
          </p>
        </div>
        <Badge tone={conversation.type === "DIRECT" ? "neutral" : "info"}>
          {conversation.type === "DIRECT" ? "Private" : "Department"}
        </Badge>
      </div>

      {/* WhatsApp-style Chat Bubbles */}
      <div className="flex flex-1 flex-col gap-3 overflow-y-auto p-5">
        {messages.length === 0 ? (
          <EmptyState
            title="No messages yet"
            description="Send the first message in this thread."
          />
        ) : (
          messages.map((msg) => {
            const isOwn = msg.senderId === viewer.id;
            return (
              <div
                key={msg.id}
                className={`flex flex-col ${
                  isOwn ? "items-end" : "items-start"
                }`}
              >
                <div
                  className={`max-w-[85%] rounded-[10px] border px-3.5 py-2.5 sm:max-w-[75%] ${
                    isOwn
                      ? "rounded-br-[2px] border-[var(--glass-border)] bg-[color-mix(in_oklab,var(--copper)_14%,var(--secondary))]"
                      : "rounded-bl-[2px] border-[var(--border)] bg-[var(--secondary)]/80"
                  }`}
                >
                  <div className="flex items-center justify-between gap-4 text-[10px] text-[var(--muted-foreground)]">
                    <span className="font-semibold text-[var(--foreground)]/90">
                      {isOwn ? "You" : msg.senderName}
                      {msg.senderDepartmentName
                        ? ` · ${msg.senderDepartmentName}`
                        : ""}
                    </span>
                    <span>{msg.createdAt.slice(11, 16)}</span>
                  </div>
                  <p className="mt-1.5 text-xs leading-relaxed text-[var(--foreground)]">
                    {msg.content}
                  </p>

                  {msg.attachments.length > 0 && (
                    <div className="mt-2.5 flex flex-wrap gap-2">
                      {msg.attachments.map((att) => (
                        <div
                          key={att.id}
                          className="flex items-center gap-2 rounded-[6px] border border-[var(--border)] bg-[var(--background)]/70 px-2.5 py-1.5 text-[11px]"
                        >
                          <Paperclip className="h-3.5 w-3.5 text-[var(--copper)]" />
                          <span className="font-medium text-[var(--foreground)]">
                            {att.fileName}
                          </span>
                          <span className="text-[var(--muted-foreground)]">
                            ({Math.max(1, Math.round(att.size / 1024))} KB)
                          </span>
                          {(att.mimeType.startsWith("image/") ||
                            att.mimeType === "application/pdf") && (
                            <button
                              type="button"
                              onClick={() => setPreviewAtt(att)}
                              className="inline-flex items-center gap-1 font-medium text-[var(--copper)] hover:underline"
                            >
                              <Eye className="h-3 w-3" />
                              Preview
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => handleDownload(att)}
                            className="inline-flex items-center gap-1 font-medium text-[var(--copper)] hover:underline"
                          >
                            <Download className="h-3 w-3" />
                            Download
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Bottom Composer */}
      <form
        onSubmit={handleSend}
        className="space-y-2.5 border-t border-[var(--border)] p-4"
        noValidate
      >
        {uploadPct !== null && pendingFile && (
          <UploadProgress fileName={pendingFile.name} progress={uploadPct} />
        )}
        {error && <p className="text-[11px] text-[#F87171]">{error}</p>}

        {conversation.type !== "DIRECT" && sendableDepartments.length > 0 && (
          <div className="flex items-center gap-2">
            <label
              htmlFor="send-as-select"
              className="text-[11px] font-semibold text-[var(--muted-foreground)]"
            >
              Send as:
            </label>
            <select
              id="send-as-select"
              value={sendAsDeptId}
              onChange={(e) => setSendAsDeptId(e.target.value)}
              className="h-7 rounded-[6px] border border-[var(--input)] bg-[var(--card)] px-2 text-xs text-[var(--foreground)]"
            >
              <option value="">Yourself ({viewer.fullName})</option>
              {sendableDepartments.map((d) => (
                <option key={d.id} value={d.id}>
                  Department: {d.name}
                </option>
              ))}
            </select>
          </div>
        )}

        <div className="flex items-center gap-2">
          <label
            title="Attach file"
            className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-[8px] border border-[var(--border)] bg-[var(--card)]/70 text-[var(--muted-foreground)] hover:text-[var(--foreground)]"
          >
            <Paperclip className="h-4 w-4" />
            <input
              type="file"
              className="sr-only"
              onChange={handleFileSelect}
            />
          </label>
          <input
            aria-label="Write a message"
            placeholder={
              pendingFile
                ? `Attached: ${pendingFile.name} — write a message…`
                : "Write a message…"
            }
            value={content}
            onChange={(e) => setContent(e.target.value)}
            className="h-9 flex-1 rounded-[8px] border border-[var(--input)] bg-[var(--card)]/70 px-3 text-sm text-[var(--foreground)] placeholder:text-[var(--muted-foreground)]/60 focus:border-[var(--ring)] focus:outline-none"
          />
          <Button type="submit" loading={sending} className="rounded-[8px]">
            <Send className="h-3.5 w-3.5" />
            Send
          </Button>
        </div>
      </form>

      <Dialog
        open={Boolean(previewAtt)}
        onClose={() => setPreviewAtt(null)}
        maxWidthClass="max-w-3xl"
        title={previewAtt?.fileName ?? "Attachment Preview"}
        description={
          previewAtt
            ? `${previewAtt.mimeType} · ${Math.max(1, Math.round(previewAtt.size / 1024))} KB`
            : undefined
        }
        footer={
          <>
            {previewAtt && getAttachmentUrl(previewAtt, false) && (
              <a
                href={getAttachmentUrl(previewAtt, false) ?? "#"}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-9 items-center gap-1.5 rounded-[8px] border border-[var(--border)] px-3 text-xs font-medium text-[var(--foreground)] hover:bg-[var(--accent)]"
              >
                <ExternalLink className="h-3.5 w-3.5" />
                Open in tab
              </a>
            )}
            {previewAtt && (
              <Button
                variant="outline"
                onClick={() => handleDownload(previewAtt)}
              >
                <Download className="h-3.5 w-3.5" />
                Download
              </Button>
            )}
            <Button variant="outline" onClick={() => setPreviewAtt(null)}>
              Close
            </Button>
          </>
        }
      >
        {(() => {
          if (!previewAtt) return null;
          const previewUrl = getAttachmentUrl(previewAtt, false);

          if (!previewUrl) {
            return (
              <div className="rounded-[8px] border border-dashed border-[var(--border)] bg-[var(--secondary)]/40 p-6 text-center text-xs text-[var(--muted-foreground)]">
                <strong>{previewAtt.fileName}</strong> is a seeded sample
                attachment without a stored file. Attach any PDF or image in
                the composer below to preview it live.
              </div>
            );
          }

          if (previewAtt.mimeType.startsWith("image/")) {
            return (
              <div className="flex justify-center rounded-[8px] border border-[var(--border)] bg-[var(--secondary)]/30 p-3">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={previewUrl}
                  alt={previewAtt.fileName}
                  className="max-h-[62vh] w-auto rounded-[6px] object-contain"
                />
              </div>
            );
          }

          if (previewAtt.mimeType === "application/pdf") {
            return (
              <iframe
                src={previewUrl}
                title={previewAtt.fileName}
                className="h-[62vh] w-full rounded-[8px] border border-[var(--border)] bg-white"
              />
            );
          }

          return (
            <div className="rounded-[8px] border border-dashed border-[var(--border)] bg-[var(--secondary)]/40 p-6 text-center text-xs text-[var(--muted-foreground)]">
              Inline preview is not available for{" "}
              <strong>{previewAtt.mimeType}</strong>. Use{" "}
              <strong>Download</strong> below to open the file.
            </div>
          );
        })()}
      </Dialog>
    </div>
  );
}
