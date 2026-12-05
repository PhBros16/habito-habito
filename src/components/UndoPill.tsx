"use client";

import { AnimatePresence, motion } from "motion/react";

/** Pílula "Desfazer": aparece por alguns segundos depois de registrar algo. */
export function UndoPill({ show, label, onUndo }: { show: boolean; label: string; onUndo: () => void }) {
  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-44 z-20 flex justify-center px-6">
      <AnimatePresence>
        {show && (
          <motion.button
            type="button"
            onClick={onUndo}
            initial={{ opacity: 0, y: 10, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 6 }}
            transition={{ type: "spring", stiffness: 340, damping: 28 }}
            className="card pointer-events-auto flex min-h-11 items-center gap-2 px-5 text-sm"
            style={{ borderRadius: 999 }}
          >
            <span className="max-w-[12rem] truncate text-muted">{label}</span>
            <span className="font-medium underline underline-offset-2">Desfazer</span>
          </motion.button>
        )}
      </AnimatePresence>
    </div>
  );
}
