import React, { useEffect, useRef, useState } from "react";
import { Sun, Moon, X } from "lucide-react";

export function ThemeToggle() {
  const [dark, setDark] = useState(
    () => document.documentElement.dataset.theme === "dark",
  );
  const label = dark ? "Use light theme" : "Use dark theme";
  return (
    <button
      className="theme iconBtn"
      title={label}
      aria-label={label}
      onClick={() => {
        const value = dark ? "light" : "dark";
        document.documentElement.dataset.theme = value;
        try {
          localStorage.setItem("abi-theme", value);
        } catch {
          // Browsers can block storage while still allowing a theme switch.
        }
        setDark(!dark);
      }}
    >
      {dark ? <Sun /> : <Moon />}
    </button>
  );
}

export function Brand() {
  return (
    <svg
      aria-hidden="true"
      className="mark"
      viewBox="0 0 78 54"
      fill="currentColor"
    >
      <path d="M0 51 27 4h10l28 47H51L32 18 13 51zm23-8 6-10h6l6 10zM41 4h37v11H66v30L54 25V15h-6z" />
    </svg>
  );
}

export function NexMark() {
  return (
    <svg
      aria-hidden="true"
      width="34"
      height="32"
      viewBox="0 0 36 32"
      fill="currentColor"
    >
      <path d="M2 28V4h7l18 15V4h7v24h-7L9 13v15z" />
    </svg>
  );
}

export function Modal({
  title,
  children,
  close,
  wide = false,
}: {
  title: string;
  children: React.ReactNode;
  close: () => void;
  wide?: boolean;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current!;
    dialog.showModal();
    const old = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      dialog.close();
      document.body.style.overflow = old;
    };
  }, []);
  return (
    <dialog
      ref={ref}
      className={wide ? "wide" : ""}
      aria-label={title}
      onCancel={(event) => {
        event.preventDefault();
        close();
      }}
      onClick={(e) => {
        if (e.currentTarget === e.target) close();
      }}
    >
      <div className="modalPad">
        <header className="modalHeader">
          <h2>{title}</h2>
          <button
            type="button"
            className="iconBtn"
            onClick={close}
            aria-label="Close"
          >
            <X />
          </button>
        </header>
        {children}
      </div>
    </dialog>
  );
}
