"use client";

import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Sheet } from "./Sheet";
import { useHabits } from "@/lib/store";
import { GUIDES } from "@/lib/guides-data";
import { EVIDENCE_LABEL, GUIDE_CATEGORIES, type Evidence, type Guide, type GuideCategory } from "@/lib/guides";
import { TEMPLATES } from "@/lib/templates";
import { trailProgress } from "@/lib/trail";
import { getNoVoices, getPtVoices, guideScriptBlocks, narrationMinutes, narrationSupported, savedVoice, subscribeVoices, useNarration, voiceLabel, voiceQuality } from "@/lib/narrate";
import { DAY_NAMES, WEEK_ORDER, addToDay, emptyPlanner } from "@/lib/planner";
import { GuideArt } from "./GuideArt";
import { GuideFigure } from "./GuideFigure";
import { quizFor, type Question } from "@/lib/quiz";

const EVIDENCE_COLOR: Record<Evidence, string> = {
  forte: "var(--sage)",
  moderada: "var(--water)",
  preliminar: "var(--sand)",
  debatida: "var(--clay)",
};

const norm = (s: string) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");

function EvidenceBadge({ evidence, withHint = false }: { evidence: Evidence; withHint?: boolean }) {
  const e = EVIDENCE_LABEL[evidence];
  return (
    <span className="inline-flex flex-col gap-0.5">
      <span className="inline-flex items-center gap-1.5 text-[12px] text-muted">
        <i className="block h-2 w-2 rounded-full" style={{ background: EVIDENCE_COLOR[evidence] }} />
        {e.name}
      </span>
      {withHint && <span className="text-[12px] text-muted">{e.hint}</span>}
    </span>
  );
}

export function LearnPage({ onTry, onPlanned, onOpenAbout, initialOpenId = null }: { initialOpenId?: string | null; onTry: (templateKey: string, days?: number) => void; onPlanned: (title: string) => void; onOpenAbout: () => void }) {
  const { settings, updateSettings } = useHabits();
  const [query, setQuery] = useState("");
  const [cat, setCat] = useState<GuideCategory | "all">("all");
  const [openId, setOpenId] = useState<string | null>(initialOpenId);
  const read = settings.guidesRead;

  const list = useMemo(() => {
    const q = norm(query.trim());
    return GUIDES.filter((g) => (cat === "all" || g.category === cat) && (!q || norm(`${g.title} ${g.subtitle} ${g.tldr}`).includes(q)));
  }, [query, cat]);

  const guide = GUIDES.find((g) => g.id === openId) ?? null;
  const trail = useMemo(() => trailProgress(read), [read]);
  const next = trail.next ?? GUIDES.find((g) => !read.includes(g.id));

  const toggleRead = (id: string) =>
    updateSettings({ guidesRead: read.includes(id) ? read.filter((x) => x !== id) : [...read, id] });

  return (
    <div className="flex flex-col gap-5">
      <header>
        <h1 className="font-display text-[clamp(1.85rem,9vw,2.25rem)] leading-tight">Aprender</h1>
        <p className="mt-2 text-[15px] leading-relaxed text-muted">
          Guias curtos baseados em pesquisa. Cada um mostra o quanto a evidência é forte, o que fazer na prática e as fontes para você conferir.
        </p>
      </header>

      <div className="flex items-center justify-between gap-3 text-[13px] text-muted">
        <span>
          {read.length} de {GUIDES.length} lidos
        </span>
        <button type="button" onClick={onOpenAbout} className="inline-flex min-h-11 items-center underline underline-offset-2">
          Como o Enso usa a ciência
        </button>
      </div>
      <span className="-mt-3 block h-1.5 overflow-hidden rounded-full bg-surface-2" aria-hidden>
        <motion.span
          className="block h-full rounded-full"
          style={{ background: "var(--sage)" }}
          initial={false}
          animate={{ width: `${(read.length / GUIDES.length) * 100}%` }}
          transition={{ type: "spring", stiffness: 120, damping: 20 }}
        />
      </span>

      {next && read.length < GUIDES.length && cat === "all" && !query && (
        <button
          type="button"
          onClick={() => setOpenId(next.id)}
          className="card flex flex-col gap-1.5 p-4 text-left"
          style={{ borderRadius: 24 }}
        >
          <GuideArt id={next.id} category={next.category} height={96} />
          <span className="mt-1.5 text-[12px] uppercase tracking-wide text-muted">{read.length === 0 ? "Comece por aqui" : "Próxima leitura"}</span>
          <span className="font-display text-xl leading-snug">{next.title}</span>
          <span className="text-[14px] leading-snug text-muted">{next.subtitle}</span>
        </button>
      )}

      {cat === "all" && !query && <TrailCard trail={trail} read={read} onOpen={setOpenId} />}

      <input
        type="search"
        aria-label="Buscar nos guias"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Buscar: sono, foco, memória…"
        className="w-full rounded-2xl border border-line bg-transparent px-4 py-3 outline-none focus:border-sage"
      />

      <div className="-mx-5 flex gap-2 overflow-x-auto px-5 pb-1" role="group" aria-label="Categorias">
        {(["all", ...GUIDE_CATEGORIES] as const).map((c) => (
          <button
            key={c}
            type="button"
            aria-pressed={cat === c}
            onClick={() => setCat(c)}
            className="shrink-0 rounded-full border px-3.5 py-3 text-[13px] transition-colors"
            style={{
              borderColor: cat === c ? "var(--sage)" : "var(--line)",
              background: cat === c ? "color-mix(in srgb, var(--sage) 16%, transparent)" : "transparent",
              color: cat === c ? "var(--ink)" : "var(--muted)",
            }}
          >
            {c === "all" ? "Todos" : c}
          </button>
        ))}
      </div>

      <ul className="flex flex-col gap-3">
        <AnimatePresence initial={false}>
          {list.map((g) => {
            const done = read.includes(g.id);
            return (
              <motion.li key={g.id} layout initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
                <button
                  type="button"
                  onClick={() => setOpenId(g.id)}
                  className="card flex w-full flex-col gap-3 p-3 text-left"
                  style={{ borderRadius: 22 }}
                >
                  <GuideArt id={g.id} category={g.category} height={72} />
                  <span className="flex w-full items-start gap-3 px-1.5 pb-1">
                  <span className="min-w-0 flex-1">
                    <span className="text-[12px] text-muted">
                      {g.category} · {g.minutes} min
                    </span>
                    <span className="font-display mt-0.5 block text-lg leading-snug">{g.title}</span>
                    <span className="mt-1 block text-[14px] leading-snug text-muted">{g.subtitle}</span>
                    <span className="mt-2.5 block">
                      <EvidenceBadge evidence={g.evidence} />
                    </span>
                  </span>
                  <span
                    aria-label={done ? "Lido" : "Não lido"}
                    className="mt-1 grid h-6 w-6 shrink-0 place-items-center rounded-full border text-[12px]"
                    style={{
                      borderColor: done ? "var(--sage)" : "var(--line)",
                      background: done ? "var(--sage)" : "transparent",
                      color: "var(--bg)",
                    }}
                  >
                    {done ? "✓" : ""}
                  </span>
                  </span>
                </button>
              </motion.li>
            );
          })}
        </AnimatePresence>
      </ul>
      {list.length === 0 && <p className="text-sm text-muted">Nenhum guia encontrado. Tente outra palavra.</p>}

      <p className="text-[12px] leading-relaxed text-muted">
        Conteúdo informativo, não substitui orientação de profissionais de saúde. Os textos são originais do Enso, baseados nas fontes citadas em cada guia.
      </p>

      <GuideSheet
        guide={guide}
        read={guide ? read.includes(guide.id) : false}
        onToggleRead={() => guide && toggleRead(guide.id)}
        onClose={() => setOpenId(null)}
        onTry={(key, days) => {
          setOpenId(null);
          onTry(key, days);
        }}
        onPlanned={(title) => {
          setOpenId(null);
          onPlanned(title);
        }}
      />
    </div>
  );
}

function GuideSheet({
  guide,
  read,
  onToggleRead,
  onClose,
  onTry,
  onPlanned,
}: {
  guide: Guide | null;
  read: boolean;
  onToggleRead: () => void;
  onClose: () => void;
  onTry: (key: string, days?: number) => void;
  onPlanned: (title: string) => void;
}) {
  // mantém o último guia durante a animação de saída
  const [last, setLast] = useState<Guide | null>(guide);
  if (guide && guide !== last) setLast(guide);
  const g = guide ?? last;
  const tpl = g?.tryHabit ? TEMPLATES.find((t) => t.key === g.tryHabit) : null;

  return (
    <Sheet open={guide !== null} onClose={onClose} title={g ? g.category : "Guia"}>
      {g && (
        <article className="flex flex-col gap-6 pb-2">
          <GuideArt id={g.id} category={g.category} height={132} />
          <header className="flex flex-col gap-2">
            <p className="text-[12px] text-muted">{g.minutes} min de leitura</p>
            <h2 className="font-display text-[1.65rem] leading-tight">{g.title}</h2>
            <EvidenceBadge evidence={g.evidence} withHint />
          </header>

          <Listen guide={g} />

          <p
            data-narr="tldr"
            className="font-display rounded-3xl p-4 text-[1.15rem] leading-snug"
            style={{ background: "color-mix(in srgb, var(--sage) 12%, transparent)" }}
          >
            {g.tldr}
          </p>

          <section className="flex flex-col gap-3">
            <h3 className="text-sm text-muted">O que a ciência mostra</h3>
            {g.science.map((p, i) =>
              typeof p === "string" ? (
                <p key={i} data-narr={`sci-${i}`} className="text-[15px] leading-relaxed">
                  {p}
                </p>
              ) : (
                <div key={i} data-narr={`sci-${i}`} className="flex flex-col gap-1">
                  <h4 className="font-display text-[1.05rem] leading-snug">{p.heading}</h4>
                  <p className="text-[15px] leading-relaxed">{p.text}</p>
                </div>
              )
            )}
          </section>

          {g.deep && (
            <section className="flex flex-col gap-5" aria-label="Aprofundar">
              <h3 className="text-sm text-muted">Aprofundar</h3>
              {g.deep.map((d, di) => (
                <div key={d.heading} data-narr={`deep-${di}`} className="flex flex-col gap-2">
                  <h4 className="font-display text-[1.15rem] leading-snug">{d.heading}</h4>
                  {d.figure && <GuideFigure k={d.figure} />}
                  {d.text.map((t, i) => (
                    <p key={i} className="text-[15px] leading-relaxed">
                      {t}
                    </p>
                  ))}
                  {d.example && (
                    <p className="rounded-2xl border border-line p-3 text-[14px] leading-relaxed">
                      <span className="block text-[12px] uppercase tracking-wide text-muted">Na prática</span>
                      {d.example}
                    </p>
                  )}
                </div>
              ))}
            </section>
          )}

          {g.myth && (
            <section data-narr="myth" className="flex flex-col gap-2 rounded-3xl border border-line p-4">
              <p className="text-[12px] uppercase tracking-wide text-muted">Se diz por aí</p>
              <p className="text-[15px] italic leading-snug">{g.myth.claim}</p>
              <p className="mt-1 text-[12px] uppercase tracking-wide text-muted">O que se sabe</p>
              <p className="text-[15px] leading-relaxed">{g.myth.truth}</p>
            </section>
          )}

          <section className="flex flex-col gap-3">
            <h3 className="text-sm text-muted">Como aplicar</h3>
            <ol className="flex flex-col gap-3.5">
              {g.steps.map((s, i) => (
                <li key={s.title} data-narr={`step-${i}`} className="flex gap-3">
                  <span
                    className="mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full text-[12px] font-medium"
                    style={{ background: "color-mix(in srgb, var(--sage) 18%, transparent)" }}
                  >
                    {i + 1}
                  </span>
                  <span className="text-[15px] leading-relaxed">
                    <b className="font-medium">{s.title}.</b> {s.text}
                  </span>
                </li>
              ))}
            </ol>
          </section>

          {tpl && <PracticePanel tplKey={tpl.key} onTry={onTry} onPlanned={onPlanned} />}

          <Fixar key={g.id} guide={g} />

          {g.enso && (
            <p className="rounded-3xl border border-line p-4 text-[14px] leading-relaxed">
              <span className="block text-[12px] uppercase tracking-wide text-muted">No Enso</span>
              {g.enso}
            </p>
          )}

          <section className="flex flex-col gap-2">
            <h3 className="text-sm text-muted">Cuidados e limites</h3>
            <ul className="flex flex-col gap-2">
              {g.limits.map((l, li) => (
                <li key={l} data-narr={`limit-${li}`} className="flex gap-2.5 text-[14px] leading-relaxed text-muted">
                  <span aria-hidden>•</span>
                  <span>{l}</span>
                </li>
              ))}
            </ul>
          </section>

          <section className="flex flex-col gap-2">
            <h3 className="text-sm text-muted">Fontes</h3>
            <ul className="flex flex-col gap-2">
              {g.sources.map((s) => {
                const cite = typeof s === "string" ? s : s.cite;
                const url = typeof s === "string" ? undefined : s.url;
                return (
                  <li key={cite} className="text-[12px] leading-snug text-muted">
                    {url ? (
                      <a href={url} target="_blank" rel="noreferrer noopener" className="underline underline-offset-2">
                        {cite}
                      </a>
                    ) : (
                      cite
                    )}
                  </li>
                );
              })}
            </ul>
          </section>

          <button
            type="button"
            onClick={onToggleRead}
            aria-pressed={read}
            className="rounded-full border px-5 py-3 text-sm font-medium transition-colors"
            style={{
              borderColor: read ? "var(--sage)" : "var(--line)",
              background: read ? "color-mix(in srgb, var(--sage) 16%, transparent)" : "transparent",
            }}
          >
            {read ? "✓ Lido" : "Marcar como lido"}
          </button>
        </article>
      )}
    </Sheet>
  );
}

const DAY_CHIPS: { dow: number; label: string }[] = WEEK_ORDER.map((d) => ({ dow: d, label: DAY_NAMES[d].slice(0, 3) }));

/** Do artigo para a prática: criar o hábito, começar com um desafio ou pôr na semana do Organizador. */
function PracticePanel({ tplKey, onTry, onPlanned }: { tplKey: string; onTry: (key: string, days?: number) => void; onPlanned: (title: string) => void }) {
  const tpl = TEMPLATES.find((t) => t.key === tplKey);
  const { habits, settings, updateSettings } = useHabits();
  const [days, setDays] = useState<number[]>([1, 2, 3, 4, 5]);
  const [plan, setPlan] = useState(false);
  if (!tpl) return null;
  const name = tpl.habit.name;
  const has = habits.some((h) => h.name.trim().toLowerCase() === name.trim().toLowerCase());
  const toggle = (d: number) => setDays((cur) => (cur.includes(d) ? cur.filter((x) => x !== d) : [...cur, d]));
  const save = () => {
    if (!days.length) return;
    let p = settings.planner ?? emptyPlanner();
    for (const d of days) p = addToDay(p, name, d);
    updateSettings({ planner: p });
    onPlanned(name);
  };
  return (
    <section aria-label="Pôr em prática" className="flex flex-col gap-3 rounded-3xl p-4" style={{ background: "var(--ink)", color: "var(--bg)" }}>
      <div>
        <p className="text-[12px] uppercase tracking-wide opacity-70">Pôr em prática</p>
        <h3 className="font-display text-lg leading-snug">{has ? `Você já tem “${name}”` : `Comece com “${name}”`}</h3>
        <p className="text-[13px] opacity-80">{has ? "Que tal reservar um horário fixo para ele na semana?" : "Pequeno e testável: você ajusta nome, metas e frequência antes de salvar."}</p>
      </div>
      {!has && (
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={() => onTry(tpl.key)} className="min-h-11 rounded-full px-4 text-[14px]" style={{ background: "var(--bg)", color: "var(--ink)" }}>
            Criar o hábito
          </button>
          <button type="button" onClick={() => onTry(tpl.key, 7)} className="min-h-11 rounded-full border px-4 text-[14px]" style={{ borderColor: "color-mix(in srgb, var(--bg) 40%, transparent)" }}>
            Com desafio de 7 dias
          </button>
        </div>
      )}
      <div className="flex flex-col gap-2">
        <button type="button" aria-expanded={plan} onClick={() => setPlan((v) => !v)} className="min-h-11 self-start rounded-full border px-4 text-[14px]" style={{ borderColor: "color-mix(in srgb, var(--bg) 40%, transparent)" }}>
          {plan ? "Fechar" : "Pôr na minha semana"}
        </button>
        {plan && (
          <div className="flex flex-col gap-3">
            <div className="grid grid-cols-7 gap-1" role="group" aria-label="Dias da semana">
              {DAY_CHIPS.map(({ dow, label }) => (
                <button
                  key={dow}
                  type="button"
                  aria-pressed={days.includes(dow)}
                  onClick={() => toggle(dow)}
                  className="min-h-11 rounded-full px-0 text-[12.5px]"
                  style={days.includes(dow) ? { background: "var(--bg)", color: "var(--ink)" } : { border: "1px solid color-mix(in srgb, var(--bg) 40%, transparent)" }}
                >
                  {label}
                </button>
              ))}
            </div>
            <button type="button" disabled={!days.length} onClick={save} className="min-h-11 self-start rounded-full px-5 text-[14px] disabled:opacity-40" style={{ background: "var(--bg)", color: "var(--ink)" }}>
              Adicionar ao Organizador
            </button>
          </div>
        )}
      </div>
    </section>
  );
}

/** A trilha ideal em etapas: a etapa atual abre sozinha, as outras se abrem com um toque. */
function TrailCard({ trail, read, onOpen }: { trail: ReturnType<typeof trailProgress>; read: readonly string[]; onOpen: (id: string) => void }) {
  const [openStage, setOpenStage] = useState<number | null>(null);
  const shown = openStage ?? (trail.current >= 0 ? trail.current : null);
  const total = trail.stages.reduce((n, s) => n + s.guides.length, 0);
  return (
    <section aria-label="Sua trilha" className="card flex flex-col gap-3 p-4" style={{ borderRadius: 24 }}>
      <div>
        <p className="text-[12px] uppercase tracking-wide text-muted">Sua trilha</p>
        <h2 className="font-display text-xl leading-snug">{trail.current >= 0 ? "Do corpo à visão de longo prazo" : "Trilha completa"}</h2>
        <p className="text-[13px] text-muted">
          {read.length} de {total} guias lidos · uma ordem pensada para um apoiar o outro
        </p>
      </div>
      <ol className="flex flex-col gap-1.5">
        {trail.stages.map((s, i) => {
          const open = shown === i;
          const isCurrent = i === trail.current;
          return (
            <li key={s.stage.id} className="rounded-2xl border border-line">
              <button
                type="button"
                aria-expanded={open}
                onClick={() => setOpenStage(open ? -1 : i)}
                className="flex min-h-11 w-full items-center gap-3 px-3 py-2 text-left"
              >
                <span
                  aria-hidden
                  className="grid h-6 w-6 shrink-0 place-items-center rounded-full border text-[12px]"
                  style={{
                    borderColor: s.complete || isCurrent ? "var(--sage)" : "var(--line)",
                    background: s.complete ? "var(--sage)" : "transparent",
                    color: s.complete ? "var(--bg)" : "var(--muted)",
                  }}
                >
                  {s.complete ? "✓" : i + 1}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[14px]">{s.stage.title.replace(/^\d+ · /, "")}</span>
                  <span className="block text-[12px] text-muted">
                    {s.done} de {s.guides.length}
                    {isCurrent ? " · você está aqui" : ""}
                  </span>
                </span>
                <motion.span aria-hidden animate={{ rotate: open ? 90 : 0 }} className="text-muted">
                  ›
                </motion.span>
              </button>
              <AnimatePresence initial={false}>
                {open && (
                  <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.25 }} className="overflow-hidden">
                    <p className="px-3 pb-2 text-[13px] leading-snug text-muted">{s.stage.why}</p>
                    <ul className="flex flex-col pb-1.5">
                      {s.guides.map((g) => {
                        const done = read.includes(g.id);
                        return (
                          <li key={g.id}>
                            <button type="button" onClick={() => onOpen(g.id)} className="flex min-h-11 w-full items-center gap-3 px-3 text-left text-[14px]">
                              <span aria-hidden className="h-2 w-2 shrink-0 rounded-full" style={{ background: done ? "var(--sage)" : "var(--line)" }} />
                              <span className="min-w-0 flex-1 truncate" style={{ color: done ? "var(--muted)" : "var(--ink)" }}>
                                {g.title}
                              </span>
                              <span className="text-[12px] text-muted">{g.minutes} min</span>
                            </button>
                          </li>
                        );
                      })}
                    </ul>
                  </motion.div>
                )}
              </AnimatePresence>
            </li>
          );
        })}
      </ol>
    </section>
  );
}

/** Ouvir o guia: voz do aparelho, com play/pausa, velocidade e progresso. Some se o aparelho não tiver voz. */
function Listen({ guide }: { guide: Guide }) {
  const script = useMemo(() => guideScriptBlocks(guide), [guide]);
  const chunks = useMemo(() => script.map((c) => c.text), [script]);
  const n = useNarration(chunks, guide.id, guide.title);
  const block = script[n.index]?.block ?? null;
  useEffect(() => {
    const all = document.querySelectorAll<HTMLElement>("[data-narr]");
    all.forEach((el) => el.setAttribute("data-on", n.status !== "idle" && el.dataset.narr === block ? "true" : "false"));
    if (n.status === "playing" && block) {
      const el = document.querySelector<HTMLElement>(`[data-narr="${block}"]`);
      const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      el?.scrollIntoView({ block: "center", behavior: calm ? "auto" : "smooth" });
    }
    return () => all.forEach((el) => el.setAttribute("data-on", "false"));
  }, [block, n.status]);
  const voices = useSyncExternalStore(subscribeVoices, getPtVoices, getNoVoices);
  const [picked, setPicked] = useState(() => savedVoice());
  const current = voices.find((v) => v.voiceURI === picked)?.voiceURI ?? voices[0]?.voiceURI ?? "";
  const ok = useSyncExternalStore(
    () => () => {},
    narrationSupported,
    () => false,
  );
  if (!ok) return null;
  const active = n.status !== "idle";
  return (
    <section aria-label="Ouvir o guia" className="flex flex-col gap-2 rounded-3xl border border-line p-3">
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={n.status === "playing" ? n.pause : n.play}
          aria-label={n.status === "playing" ? "Pausar narração" : n.status === "paused" ? "Continuar narração" : "Ouvir o guia"}
          className="grid h-11 w-11 shrink-0 place-items-center rounded-full"
          style={{ background: "var(--ink)", color: "var(--bg)" }}
        >
          {n.status === "playing" ? (
            <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden><rect x="3" y="2" width="3.4" height="12" rx="1" fill="currentColor" /><rect x="9.6" y="2" width="3.4" height="12" rx="1" fill="currentColor" /></svg>
          ) : (
            <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden><path d="M4 2.5v11l9-5.5z" fill="currentColor" /></svg>
          )}
        </button>
        <div className="min-w-0 flex-1">
          <p className="text-[14px] leading-tight">{n.status === "playing" ? "Ouvindo…" : n.status === "paused" ? "Em pausa" : "Ouvir este guia"}</p>
          <p className="text-[12px] text-muted">
            {active ? `Trecho ${n.index + 1} de ${n.total}` : `Narração · cerca de ${narrationMinutes(chunks, n.rate)} min`}
          </p>
        </div>
        <button type="button" onClick={n.cycleRate} aria-label={`Velocidade ${n.rate}x. Trocar`} className="min-h-11 min-w-11 rounded-full border border-line px-3 text-[13px] tabular-nums">
          {String(n.rate).replace(".", ",")}x
        </button>
        {active && (
          <button type="button" onClick={n.stop} aria-label="Parar narração" className="grid h-11 w-11 place-items-center rounded-full border border-line text-muted">
            <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden><rect width="12" height="12" rx="2.5" fill="currentColor" /></svg>
          </button>
        )}
      </div>
      {active && (
        <p aria-hidden className="font-display rounded-2xl px-3 py-2 text-[15px] leading-snug" style={{ background: "color-mix(in srgb, var(--sage) 12%, transparent)" }}>
          {chunks[n.index]}
        </p>
      )}
      {voices.length > 0 && voiceQuality(voices.find((v) => v.voiceURI === current) ?? voices[0]) < 2 && (
        <p className="text-[12px] leading-snug text-muted">
          Esta voz é a versão básica do aparelho e soa robótica. Para uma voz bem mais natural, baixe uma versão{" "}
          <b className="font-medium">Aprimorada ou Premium</b>:{" "}
          {typeof navigator !== "undefined" && /iPhone|iPad|iPod/.test(navigator.userAgent)
            ? "Ajustes → Acessibilidade → Conteúdo Falado → Vozes → Português (Brasil)."
            : "Configurações → Idioma → Saída de texto para fala (instale a voz de alta qualidade)."}
        </p>
      )}
      {voices.length > 1 && (
        <label className="flex items-center gap-2 text-[12px] text-muted">
          Voz
          <select
            value={current}
            onChange={(e) => {
              setPicked(e.target.value);
              n.setVoice(e.target.value);
            }}
            className="min-h-11 min-w-0 flex-1 rounded-xl border border-line bg-transparent px-2 text-[13px] text-ink"
          >
            {voices.map((v) => (
              <option key={v.voiceURI} value={v.voiceURI}>
                {voiceLabel(v)}
              </option>
            ))}
          </select>
        </label>
      )}
      {active && (
        <span className="block h-1 overflow-hidden rounded-full bg-surface-2" aria-hidden>
          <motion.span className="block h-full rounded-full" style={{ background: "var(--sage)" }} animate={{ width: `${((n.index + 1) / n.total) * 100}%` }} transition={{ duration: 0.3 }} />
        </span>
      )}
    </section>
  );
}


function Fixar({ guide }: { guide: Guide }) {
  const qs = useMemo(() => quizFor(guide, GUIDES), [guide]);
  const [i, setI] = useState(0);
  const [chosen, setChosen] = useState<number | null>(null);
  const [right, setRight] = useState(0);
  if (!qs.length) return null;
  const done = i >= qs.length;
  const q: Question | undefined = qs[i];
  const options = q ? (q.kind === "vf" ? ["Verdadeiro", "Falso"] : q.options) : [];
  const correctIdx = q ? (q.kind === "vf" ? (q.answer ? 0 : 1) : q.answer) : -1;
  return (
    <section aria-label="Fixar" className="flex flex-col gap-3 rounded-3xl border border-line p-4">
      <h3 className="text-sm text-muted">Para fixar</h3>
      {done ? (
        <div className="flex flex-col gap-2">
          <p className="font-display text-lg">
            {right === qs.length ? "Tudo certo." : "Boa revisão."} Você acertou {right} de {qs.length}.
          </p>
          <p className="text-[14px] text-muted">Errar aqui faz parte: relembrar já ajuda a memória a ficar.</p>
          <button
            type="button"
            onClick={() => {
              setI(0);
              setChosen(null);
              setRight(0);
            }}
            className="min-h-11 self-start rounded-full border border-line px-4 text-[14px]"
          >
            Refazer
          </button>
        </div>
      ) : (
        <>
          <p className="text-[15px] leading-snug">{q!.prompt}</p>
          <div className="flex flex-col gap-2" role="group" aria-label="Respostas">
            {options.map((o, k) => {
              const shown = chosen !== null;
              const isRight = shown && k === correctIdx;
              const isWrong = shown && k === chosen && k !== correctIdx;
              return (
                <button
                  key={o}
                  type="button"
                  disabled={shown}
                  onClick={() => {
                    setChosen(k);
                    if (k === correctIdx) setRight((r) => r + 1);
                  }}
                  className="min-h-11 rounded-2xl border px-3 py-2 text-left text-[14px] leading-snug"
                  style={{
                    borderColor: isRight ? "var(--sage)" : "var(--line)",
                    background: isRight ? "color-mix(in srgb, var(--sage) 16%, transparent)" : undefined,
                    opacity: isWrong ? 0.6 : 1,
                  }}
                >
                  {o}
                  {isRight && <span className="sr-only"> (resposta certa)</span>}
                </button>
              );
            })}
          </div>
          {chosen !== null && (
            <div role="status" className="flex flex-col gap-2">
              <p className="text-[14px] leading-relaxed">
                <strong>{chosen === correctIdx ? "Isso. " : "Quase. "}</strong>
                {q!.explain}
              </p>
              <button
                type="button"
                onClick={() => {
                  setI(i + 1);
                  setChosen(null);
                }}
                className="min-h-11 self-start rounded-full px-4 text-[14px]"
                style={{ background: "var(--ink)", color: "var(--bg)" }}
              >
                {i + 1 >= qs.length ? "Ver resultado" : "Próxima"}
              </button>
            </div>
          )}
        </>
      )}
    </section>
  );
}
