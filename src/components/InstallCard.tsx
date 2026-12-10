"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { useHabits } from "@/lib/store";

type InstallEvent = Event & { prompt: () => Promise<void> };

/** Convite discreto para instalar: no iPhone o app instalado mantém o som e os lembretes mais estáveis. */
export function InstallCard({ ready }: { ready: boolean }) {
  const { settings, updateSettings } = useHabits();
  const [ev, setEv] = useState<InstallEvent | null>(null);
  const [mode, setMode] = useState<"ios" | "other" | null>(null);

  useEffect(() => {
    const standalone =
      window.matchMedia("(display-mode: standalone)").matches || (navigator as unknown as { standalone?: boolean }).standalone === true;
    if (standalone) return;
    const ios = /iphone|ipad|ipod/i.test(navigator.userAgent);
    // só no cliente (matchMedia/userAgent): precisa rodar depois da hidratação
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setMode(ios ? "ios" : "other");
    const onPrompt = (e: Event) => {
      e.preventDefault();
      setEv(e as InstallEvent);
    };
    window.addEventListener("beforeinstallprompt", onPrompt);
    return () => window.removeEventListener("beforeinstallprompt", onPrompt);
  }, []);

  const show = ready && !settings.installDismissed && (mode === "ios" || (mode === "other" && !!ev));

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
            <p className="text-sm font-medium">Deixe o Enso na tela inicial</p>
            <p className="mt-1 text-[13px] leading-snug text-muted">
              {mode === "ios"
                ? "Toque em Compartilhar (o quadrado com a seta) e depois em Adicionar à Tela de Início. Assim o som e os lembretes ficam mais estáveis."
                : "Instalado, abre como app, funciona offline e o som fica mais estável."}
            </p>
            <div className="mt-2 flex items-center justify-end gap-1">
              <button
                type="button"
                onClick={() => updateSettings({ installDismissed: true })}
                className="min-h-11 rounded-full px-4 text-sm text-muted"
              >
                {mode === "ios" ? "Entendi" : "Agora não"}
              </button>
              {mode === "other" && ev && (
                <button
                  type="button"
                  onClick={async () => {
                    await ev.prompt();
                    updateSettings({ installDismissed: true });
                  }}
                  className="min-h-11 rounded-full px-5 text-sm font-medium"
                  style={{ background: "var(--ink)", color: "var(--bg)" }}
                >
                  Instalar
                </button>
              )}
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
