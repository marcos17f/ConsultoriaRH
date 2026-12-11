"use client";

import { CheckCircle2, XCircle } from "lucide-react";
import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";

type Kind = "success" | "error";
interface Item {
  id: number;
  kind: Kind;
  text: string;
}

const Ctx = createContext<(text: string, kind?: Kind) => void>(() => {});
export const useToast = () => useContext(Ctx);

export function ToastProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<Item[]>([]);
  const timers = useRef<Set<ReturnType<typeof setTimeout>>>(new Set());

  useEffect(() => {
    const active = timers.current;
    return () => {
      active.forEach((t) => clearTimeout(t));
      active.clear();
    };
  }, []);

  const toast = useCallback((text: string, kind: Kind = "success") => {
    const id = Date.now() + Math.random();
    setItems((l) => [...l, { id, kind, text }]);
    const t = setTimeout(() => {
      timers.current.delete(t);
      setItems((l) => l.filter((i) => i.id !== id));
    }, 4500);
    timers.current.add(t);
  }, []);

  return (
    <Ctx.Provider value={toast}>
      {children}
      <div aria-live="polite" className="fixed bottom-4 right-4 z-50 flex w-80 max-w-[calc(100vw-2rem)] flex-col gap-2">
        {items.map((i) => (
          <div key={i.id} role={i.kind === "error" ? "alert" : "status"} className="flex items-start gap-2 rounded-xl border border-line bg-white p-3 shadow-lg">
            {i.kind === "success" ? <CheckCircle2 className="mt-0.5 size-5 shrink-0 text-brand-600" /> : <XCircle className="mt-0.5 size-5 shrink-0 text-[#b42318]" />}
            <span className="text-sm">{i.text}</span>
          </div>
        ))}
      </div>
    </Ctx.Provider>
  );
}
