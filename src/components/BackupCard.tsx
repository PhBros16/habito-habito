"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { useHabits } from "@/lib/store";
import { dateKey } from "@/lib/dates";

const DAY = 86_400_000;

/**
 * Os dados ficam só no aparelho; se o navegador limpar o armazenamento, tudo some.
 * Depois de uma semana de prática, lembra de baixar uma cópia (e de novo a cada 30 dias).
 */
export function BackupCard({ ready, onOpenSettings }: { ready: boolean; onOpenSettings: () => void }) {
  const { settings, updateSettings } = useHabits();
  const [now] = useState(() => Date.now());
  const stale = !settings.lastBackup || now - new Date(settings.lastBackup).getTime() > 30 * DAY;
  const snoozed = !!settings.backupSnoozeUntil && settings.backupSnoozeUntil > dateKey();
  const show = ready && stale && !snoozed;

  return (
    <AnimatePresence initial={false}>
      {show && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: "auto" }}
          exit={{ opacity: 0, height: 0 }}
          transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
          className="overflow-hidden"
        >
          <div className="mt-5 rounded-3xl border border-line px-4 py-3.5">
            <p className="text-sm font-medium">Guarde uma cópia da sua jornada</p>
            <p className="mt-1 text-[13px] leading-snug text-muted">Seus dados ficam só neste aparelho. Um arquivo de backup protege o que você construiu.</p>
            <div className="mt-2 flex items-center justify-end gap-1">
              <button
                type="button"
                onClick={() => updateSettings({ backupSnoozeUntil: dateKey(new Date(Date.now() + 14 * DAY)) })}
                className="min-h-11 rounded-full px-4 text-sm text-muted"
              >
                Depois
              </button>
              <button
                type="button"
                onClick={onOpenSettings}
                className="min-h-11 rounded-full px-5 text-sm font-medium"
                style={{ background: "var(--ink)", color: "var(--bg)" }}
              >
                Fazer backup
              </button>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
