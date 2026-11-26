"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { LEAD_STATUS_LABEL, type LeadStatus } from "@/lib/types";

export function Skeleton({ className = "h-6 w-full" }: { className?: string }) {
  return <div aria-hidden="true" className={`animate-pulse rounded-lg bg-line ${className}`} />;
}

export function Empty({ title, text }: { title: string; text?: string }) {
  return (
    <div className="rounded-card border border-dashed border-line p-10 text-center">
      <p className="font-semibold">{title}</p>
      {text && <p className="mt-1 text-sm text-muted">{text}</p>}
    </div>
  );
}

const STATUS_STYLE: Record<LeadStatus, string> = {
  NEW: "bg-[#e0f2fe] text-[#075985]",
  CONTACTED: "bg-[#fef3c7] text-[#92400e]",
  PROPOSAL_SENT: "bg-[#ede9fe] text-[#5b21b6]",
  WON: "bg-brand-100 text-brand-700",
  LOST: "bg-[#fee2e2] text-[#991b1b]",
};

export function StatusBadge({ status }: { status: LeadStatus }) {
  return <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${STATUS_STYLE[status]}`}>{LEAD_STATUS_LABEL[status]}</span>;
}

/** Modal nativo (<dialog>): foco preso e Esc fechando, sem biblioteca. */
export function Modal({ open, onClose, title, children }: { open: boolean; onClose: () => void; title: string; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);
  return (
    <dialog ref={ref} onClose={onClose} className="m-auto w-full max-w-md rounded-card p-0 backdrop:bg-black/40">
      <div className="p-6">
        <h2 className="text-lg font-bold">{title}</h2>
        <div className="mt-4">{children}</div>
      </div>
    </dialog>
  );
}

export function ConfirmDialog({
  open,
  title,
  text,
  confirmLabel = "Excluir",
  onConfirm,
  onCancel,
}: {
  open: boolean;
  title: string;
  text: string;
  confirmLabel?: string;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  return (
    <Modal open={open} onClose={onCancel} title={title}>
      <p className="text-muted">{text}</p>
      <div className="mt-6 flex justify-end gap-2">
        <button type="button" onClick={onCancel} className="btn btn-outline !py-2">Cancelar</button>
        <button type="button" onClick={onConfirm} className="btn !bg-[#b42318] !py-2 text-white">{confirmLabel}</button>
      </div>
    </Modal>
  );
}

export function FieldError({ message }: { message?: string }) {
  return message ? <p role="alert" className="mt-1 text-sm text-[#b42318]">{message}</p> : null;
}

export function Label({ htmlFor, children }: { htmlFor: string; children: ReactNode }) {
  return <label htmlFor={htmlFor} className="mb-1.5 block text-sm font-semibold">{children}</label>;
}
