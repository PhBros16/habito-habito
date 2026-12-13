"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import * as store from "./db";
import { pausedFn } from "./pauses";
import type { HabitTemplate } from "./templates";
import {
  defaultSettings,
  entryId,
  type Checkin,
  type Energy,
  type Entry,
  type Habit,
  type Mood,
  type Pause,
  type Settings,
} from "./types";

interface Ctx {
  ready: boolean;
  habits: Habit[]; // ativos, em ordem
  getValue: (habitId: string, date: string) => number;
  setValue: (habitId: string, date: string, value: number) => void;
  addHabit: (t: HabitTemplate) => void;
  removeHabit: (id: string) => void;
  /** Define a ordem dos hábitos ativos (ids na ordem desejada). */
  reorderHabits: (ids: string[]) => void;
  updateHabit: (id: string, patch: Partial<Habit>) => void;
  settings: Settings;
  updateSettings: (patch: Partial<Settings>) => void;
  exportJson: () => string;
  getCheckin: (date: string) => Checkin | undefined;
  /** `null` apaga o campo; omitir deixa como está. */
  setCheckin: (date: string, patch: { mood?: Mood | null; energy?: Energy | null; note?: string | null }) => void;
  allCheckins: Checkin[];
  /** Dia dentro de uma pausa planejada. */
  isPaused: (date: string) => boolean;
  addPause: (p: Omit<Pause, "id">) => void;
  /** Encerra a pausa ontem (ou a remove, se ainda nem começou). */
  endPause: (id: string, today: string) => void;
  removePause: (id: string) => void;
}

const HabitsContext = createContext<Ctx | null>(null);

const uid = () =>
  typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : Math.random().toString(36).slice(2) + Date.now().toString(36);

export function HabitsProvider({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false);
  const [habits, setHabits] = useState<Habit[]>([]);
  const [entries, setEntries] = useState<Record<string, Entry>>({});
  const [settings, setSettings] = useState<Settings>(defaultSettings);
  const [checkins, setCheckins] = useState<Record<string, Checkin>>({});

  // Carrega do IndexedDB (e semeia os hábitos iniciais na primeira abertura).
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const data = await store.loadAll();
        const loadedHabits = data.habits;
        let loadedSettings = { ...defaultSettings, ...(data.settings ?? {}) };

        // Quem já tem hábitos não passa pela apresentação inicial.
        if (!loadedSettings.onboarded && loadedHabits.length > 0) {
          loadedSettings = { ...loadedSettings, onboarded: true };
          store.saveSettings(loadedSettings).catch(() => {});
        }

        if (cancelled) return;
        setHabits(loadedHabits);
        setEntries(Object.fromEntries(data.entries.map((e) => [e.id, e])));
        setCheckins(Object.fromEntries(data.checkins.map((c) => [c.date, c])));
        setSettings(loadedSettings);
      } catch {
        /* IndexedDB indisponível (modo privado em alguns navegadores): segue em memória */
      }
      if (!cancelled) setReady(true);
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  // Tema: espelha no <html> e no localStorage (lido pelo script anti-flash).
  useEffect(() => {
    if (!ready) return;
    const apply = () => {
      const dark =
        settings.theme === "dark" ||
        (settings.theme === "system" &&
          window.matchMedia("(prefers-color-scheme: dark)").matches);
      const root = document.documentElement;
      const next = dark ? "dark" : "light";
      if (root.getAttribute("data-theme") !== next) {
        root.classList.add("theme-anim");
        window.setTimeout(() => root.classList.remove("theme-anim"), 500);
      }
      root.setAttribute("data-theme", next);
    };
    apply();
    try {
      localStorage.setItem("enso:theme", JSON.stringify(settings.theme));
    } catch {}
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    mq.addEventListener("change", apply);
    return () => mq.removeEventListener("change", apply);
  }, [ready, settings.theme]);

  const getValue = useCallback(
    (habitId: string, date: string) => entries[entryId(habitId, date)]?.value ?? 0,
    [entries]
  );

  const setValue = useCallback((habitId: string, date: string, value: number) => {
    const id = entryId(habitId, date);
    const v = Math.max(0, Math.round(value * 100) / 100);
    setEntries((prev) => {
      const next = { ...prev };
      if (v === 0) delete next[id];
      else next[id] = { id, habitId, date, value: v };
      return next;
    });
    if (v === 0) store.deleteEntry(id).catch(() => {});
    else store.saveEntry({ id, habitId, date, value: v }).catch(() => {});
  }, []);

  const addHabit = useCallback(
    (t: HabitTemplate) => {
      // Criado fora do updater para não duplicar no StrictMode.
      const habit: Habit = {
        ...t,
        id: uid(),
        createdAt: new Date().toISOString(),
        order: habits.length,
      };
      setHabits([...habits, habit]);
      store.saveHabit(habit).catch(() => {});
    },
    [habits]
  );

  const updateHabit = useCallback(
    (id: string, patch: Partial<Habit>) => {
      const cur = habits.find((h) => h.id === id);
      if (!cur) return;
      const next: Habit = { ...cur, ...patch, id: cur.id, createdAt: cur.createdAt, order: cur.order };
      setHabits(habits.map((h) => (h.id === id ? next : h)));
      store.saveHabit(next).catch(() => {});
    },
    [habits]
  );

  const reorderHabits = useCallback(
    (ids: string[]) => {
      const pos = new Map(ids.map((id, i) => [id, i]));
      const next = habits.map((h) => (pos.has(h.id) ? { ...h, order: pos.get(h.id)! } : h));
      setHabits(next);
      next.forEach((h, i) => {
        if (h.order !== habits[i].order) store.saveHabit(h).catch(() => {});
      });
    },
    [habits]
  );

  const removeHabit = useCallback((id: string) => {
    setHabits((prev) => prev.filter((h) => h.id !== id));
    setEntries((prev) =>
      Object.fromEntries(Object.entries(prev).filter(([, e]) => e.habitId !== id))
    );
    store.deleteHabit(id).catch(() => {});
  }, []);

  const updateSettings = useCallback((patch: Partial<Settings>) => {
    setSettings((prev) => {
      const next = { ...prev, ...patch };
      store.saveSettings(next).catch(() => {});
      return next;
    });
  }, []);

  const getCheckin = useCallback((date: string) => checkins[date], [checkins]);

  const setCheckin = useCallback(
    (date: string, patch: { mood?: Mood | null; energy?: Energy | null; note?: string | null }) => {
      setCheckins((prev) => {
        const next: Checkin = { ...(prev[date] ?? { date }) };
        if ("mood" in patch) {
          if (patch.mood == null) delete next.mood;
          else next.mood = patch.mood;
        }
        if ("energy" in patch) {
          if (patch.energy == null) delete next.energy;
          else next.energy = patch.energy;
        }
        if ("note" in patch) {
          const t = patch.note?.slice(0, 1000);
          if (!t || !t.trim()) delete next.note;
          else next.note = t;
        }
        const out = { ...prev };
        if (next.mood === undefined && next.energy === undefined && next.note === undefined) {
          delete out[date];
          store.deleteCheckin(date).catch(() => {});
        } else {
          out[date] = next;
          store.saveCheckin(next).catch(() => {});
        }
        return out;
      });
    },
    []
  );

  const isPaused = useMemo(() => pausedFn(settings.pauses), [settings.pauses]);

  const addPause = useCallback(
    (p: Omit<Pause, "id">) => updateSettings({ pauses: [...settings.pauses, { ...p, id: uid() }] }),
    [settings.pauses, updateSettings]
  );

  const removePause = useCallback(
    (id: string) => updateSettings({ pauses: settings.pauses.filter((p) => p.id !== id) }),
    [settings.pauses, updateSettings]
  );

  const endPause = useCallback(
    (id: string, today: string) => {
      const yesterday = (() => {
        const [y, m, d] = today.split("-").map(Number);
        const dt = new Date(y, m - 1, d - 1);
        return `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, "0")}-${String(dt.getDate()).padStart(2, "0")}`;
      })();
      updateSettings({
        pauses: settings.pauses.flatMap((p) =>
          p.id !== id ? [p] : p.start > yesterday ? [] : [{ ...p, end: yesterday }]
        ),
      });
    },
    [settings.pauses, updateSettings]
  );

  const exportJson = useCallback(
    () =>
      JSON.stringify(
        {
          app: "enso",
          exportedAt: new Date().toISOString(),
          habits,
          entries: Object.values(entries),
          checkins: Object.values(checkins),
          settings,
        },
        null,
        2
      ),
    [habits, entries, checkins, settings]
  );

  const sorted = useMemo(
    () => [...habits].filter((h) => !h.archived).sort((a, b) => a.order - b.order),
    [habits]
  );

  const value = useMemo<Ctx>(
    () => ({
      ready,
      habits: sorted,
      getValue,
      setValue,
      addHabit,
      removeHabit,
      reorderHabits,
      updateHabit,
      settings,
      updateSettings,
      exportJson,
      getCheckin,
      setCheckin,
      allCheckins: Object.values(checkins),
      isPaused,
      addPause,
      endPause,
      removePause,
    }),
    [ready, sorted, getValue, setValue, addHabit, removeHabit, reorderHabits, updateHabit, checkins, settings, updateSettings, exportJson, getCheckin, setCheckin, isPaused, addPause, endPause, removePause]
  );

  return <HabitsContext.Provider value={value}>{children}</HabitsContext.Provider>;
}

export function useHabits() {
  const ctx = useContext(HabitsContext);
  if (!ctx) throw new Error("useHabits fora do HabitsProvider");
  return ctx;
}
