import { type FormEvent, useEffect, useId, useRef, useState } from "react";
import { Button, useFocusTrap } from "../../../lib/ui/index.ts";

type SaveDialogProps = {
  open: boolean;
  initialName: string;
  /** True when overwriting an already-stored recipe. */
  isUpdate: boolean;
  onSave: (name: string) => Promise<void> | void;
  onClose: () => void;
};

/** Modal to name a recipe before saving (spec §4.3 actions). */
export function SaveDialog({ open, initialName, isUpdate, onSave, onClose }: SaveDialogProps) {
  const id = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const [name, setName] = useState(initialName);
  // Re-seed the field whenever the dialog opens (or its seed changes while
  // open) — during render, so the first open frame already shows the name.
  const seed = open ? initialName : null;
  const [seededWith, setSeededWith] = useState(seed);
  if (seed !== seededWith) {
    setSeededWith(seed);
    if (seed !== null) setName(seed);
  }
  const [busy, setBusy] = useState(false);
  // Mirrors `busy` for the Escape listener without re-running the open effect.
  const busyRef = useRef(false);
  const setBusyBoth = (value: boolean) => {
    busyRef.current = value;
    setBusy(value);
  };
  // No dismissal while an async save/delete runs, so a stale completion can't
  // close a dialog that was reopened in the meantime.
  const dismiss = () => {
    if (!busyRef.current) onClose();
  };

  useFocusTrap(formRef, open);

  useEffect(() => {
    if (!open) return;
    const t = setTimeout(() => inputRef.current?.focus(), 0);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !busyRef.current) onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      clearTimeout(t);
      window.removeEventListener("keydown", onKey);
    };
  }, [open, onClose]);

  if (!open) return null;

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed || busyRef.current) return;
    // Guard against double submits while IndexedDB is writing.
    setBusyBoth(true);
    try {
      await onSave(trimmed);
    } finally {
      setBusyBoth(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center p-4 sm:items-center">
      <button
        type="button"
        aria-label="Schließen"
        onClick={dismiss}
        className="absolute inset-0 animate-fade-in cursor-default bg-black/40 backdrop-blur-sm"
      />
      <form
        ref={formRef}
        onSubmit={submit}
        className="relative z-10 w-full max-w-sm animate-pop-in rounded-2xl border border-border bg-surface p-5 shadow-warm"
        role="dialog"
        aria-modal="true"
        aria-labelledby={`${id}-title`}
      >
        <h2 id={`${id}-title`} className="text-base font-semibold">
          {isUpdate ? "Rezept aktualisieren" : "Rezept speichern"}
        </h2>
        <label htmlFor={`${id}-name`} className="mt-4 mb-1 block text-sm font-medium text-fg-muted">
          Name
        </label>
        <input
          id={`${id}-name`}
          ref={inputRef}
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="z. B. Napoletana 65 %"
          className="w-full rounded-lg border border-border bg-surface-muted px-3 py-2 text-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-500"
        />
        <div className="mt-5 flex justify-end gap-2">
          <Button type="button" variant="ghost" onClick={dismiss} disabled={busy}>
            Abbrechen
          </Button>
          <Button type="submit" disabled={!name.trim() || busy}>
            Speichern
          </Button>
        </div>
      </form>
    </div>
  );
}
