"use client";

import { useEffect } from "react";
import { X } from "lucide-react";

const SIZES = {
  md: "sm:max-w-xl",
  lg: "sm:max-w-2xl",
  xl: "sm:max-w-4xl",
};

const StudioDialog = ({
  open,
  onClose,
  title,
  description,
  size = "lg",
  children,
  footer,
}) => {
  useEffect(() => {
    if (!open) return undefined;

    const handleKeyDown = (event) => {
      if (event.key === "Escape") onClose();
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [open, onClose]);

  if (!open) {
    return null;
  }

  return (
    <div
      className="fixed inset-0 z-[120] flex items-end justify-center bg-slate-950/50 backdrop-blur-sm sm:items-center sm:p-4"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className={`max-h-[92vh] w-full overflow-y-auto rounded-t-3xl border border-paper-200 bg-white shadow-2xl sm:rounded-2xl ${
          SIZES[size] ?? SIZES.lg
        }`}
      >
        <header className="sticky top-0 z-10 flex items-start justify-between gap-4 border-b border-paper-100 bg-white px-5 py-4 sm:px-6">
          <div>
            <h2 className="text-lg font-bold text-ink">{title}</h2>
            {description ? (
              <p className="mt-1 text-xs leading-5 text-ink-500">{description}</p>
            ) : null}
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
            className="rounded-lg p-2 text-ink-500 transition hover:bg-paper-100 hover:text-ink-700"
          >
            <X className="size-5" />
          </button>
        </header>

        <div className="px-5 py-5 sm:px-6">{children}</div>

        {footer ? (
          <footer className="sticky bottom-0 flex flex-col gap-2 border-t border-paper-100 bg-white px-5 py-4 sm:flex-row sm:justify-end sm:px-6">
            {footer}
          </footer>
        ) : null}
      </section>
    </div>
  );
};

export default StudioDialog;
