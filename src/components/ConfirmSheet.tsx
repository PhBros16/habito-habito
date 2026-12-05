"use client";

import { Sheet } from "./Sheet";

/** Confirmação dentro do app (o confirm do navegador é feio e some em alguns PWAs). */
export function ConfirmSheet({
  open,
  title,
  message,
  confirmLabel,
  onConfirm,
  onClose,
}: {
  open: boolean;
  title: string;
  message: string;
  confirmLabel: string;
  onConfirm: () => void;
  onClose: () => void;
}) {
  return (
    <Sheet open={open} onClose={onClose} title={title}>
      <p className="text-[15px] leading-relaxed text-muted">{message}</p>
      <div className="mt-6 flex flex-col gap-2.5">
        <button
          type="button"
          onClick={() => {
            onConfirm();
            onClose();
          }}
          className="min-h-14 rounded-full text-[16px] font-medium"
          style={{ background: "var(--clay)", color: "var(--bg)" }}
        >
          {confirmLabel}
        </button>
        <button type="button" onClick={onClose} className="min-h-14 rounded-full border border-line text-[16px]">
          Manter
        </button>
      </div>
    </Sheet>
  );
}
