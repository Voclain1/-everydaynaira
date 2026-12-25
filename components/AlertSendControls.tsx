"use client";
import { useState, useTransition } from "react";
import { approveReminderSend, testReminderEmail } from "@/app/admin/alerts/actions";

export function AlertSendControls({ reminderKey, alreadyEmail, alreadyPush }: { reminderKey: string; alreadyEmail: boolean; alreadyPush: boolean }) {
  const [confirm, setConfirm] = useState("");
  const [msg, setMsg] = useState("");
  const [pending, start] = useTransition();
  const run = (fn: () => Promise<{ ok: boolean; message: string }>) =>
    start(async () => { const r = await fn(); setMsg(r.message); });
  return (
    <div className="mt-4 space-y-3">
      <div className="flex flex-wrap items-center gap-2">
        <button type="button" disabled={pending} className="btn btn-ghost !py-2 !px-3 text-sm"
          onClick={() => run(() => testReminderEmail(reminderKey))}>Send test email to me</button>
        <label className="text-sm text-ink-2">Type SEND to approve:
          <input value={confirm} onChange={(e) => setConfirm(e.target.value)} placeholder="SEND"
            className="ml-2 w-24 border border-line bg-card px-2 py-1.5 text-sm" aria-label="Type SEND to approve sending" />
        </label>
        <button type="button" disabled={pending || confirm !== "SEND" || alreadyEmail} className="btn !py-2 !px-3 text-sm"
          onClick={() => run(() => approveReminderSend({ key: reminderKey, channel: "email", confirmation: confirm }))}>
          {alreadyEmail ? "Email already sent" : "Send email"}</button>
        <button type="button" disabled={pending || confirm !== "SEND" || alreadyPush} className="btn !py-2 !px-3 text-sm"
          onClick={() => run(() => approveReminderSend({ key: reminderKey, channel: "push", confirmation: confirm }))}>
          {alreadyPush ? "Notification already sent" : "Send notification"}</button>
      </div>
      {msg && <p role="status" className="text-sm font-medium">{msg}</p>}
    </div>
  );
}
