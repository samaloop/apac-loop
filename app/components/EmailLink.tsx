"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { event } from "@/app/data/event";

// Every email address / "Contact us" on the site goes through this. A plain
// mailto: link opens a blank page on devices with no email app set up, so a
// click offers Gmail, the email app or copying the address instead. Without
// JavaScript it is still a normal mailto: link.
export default function EmailLink({
  email = event.email,
  subject,
  className = "",
  children,
}: {
  email?: string;
  subject?: string;
  className?: string;
  children: ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const mailto = `mailto:${email}${subject ? `?subject=${encodeURIComponent(subject)}` : ""}`;

  return (
    <>
      <a
        href={mailto}
        aria-haspopup="dialog"
        onClick={(e) => {
          e.preventDefault();
          setOpen(true);
        }}
        className={className}
      >
        {children}
      </a>
      {open &&
        // In <body>, so the link can sit inside a paragraph.
        createPortal(
          <EmailDialog email={email} subject={subject} mailto={mailto} onClose={() => setOpen(false)} />,
          document.body
        )}
    </>
  );
}

const optionClass =
  "flex h-12 w-full items-center justify-center rounded-full border-2 border-(--brand-blue) px-6 text-sm font-bold text-(--brand-ink) transition-colors hover:bg-(--brand-tint)";

function EmailDialog({
  email,
  subject,
  mailto,
  onClose,
}: {
  email: string;
  subject?: string;
  mailto: string;
  onClose: () => void;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [copyStatus, setCopyStatus] = useState<"idle" | "copied" | "failed">("idle");
  const gmail = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(email)}${
    subject ? `&su=${encodeURIComponent(subject)}` : ""
  }`;

  useEffect(() => {
    const dialog = dialogRef.current;
    if (dialog && !dialog.open) dialog.showModal();
  }, []);

  const close = () => dialogRef.current?.close();

  async function copy() {
    try {
      await navigator.clipboard.writeText(email);
      setCopyStatus("copied");
    } catch {
      setCopyStatus("failed");
    }
  }

  return (
    <dialog
      ref={dialogRef}
      aria-label="Email options"
      onClose={onClose}
      onClick={(e) => {
        // A click on the backdrop lands on the dialog element itself.
        if (e.target === e.currentTarget) close();
      }}
      className="m-auto w-[calc(100%-2rem)] max-w-sm border-2 border-(--brand-blue) bg-white p-0 text-(--brand-ink) backdrop:bg-(--brand-night)/60"
    >
      <div className="flex flex-col gap-3 p-6 text-center">
        <p className="text-lg font-bold">Send us an email</p>
        <p className="mb-1 text-sm break-all select-all">{email}</p>
        <a
          href={gmail}
          target="_blank"
          rel="noopener noreferrer"
          onClick={close}
          className="btn-yellow flex h-12 w-full items-center justify-center rounded-full bg-(--brand-yellow) px-6 text-sm font-bold"
        >
          Open in Gmail
        </a>
        <a href={mailto} onClick={close} className={optionClass}>
          Open email app
        </a>
        <button type="button" onClick={copy} className={optionClass}>
          {copyStatus === "copied" ? "Address copied ✓" : "Copy address"}
        </button>
        <p aria-live="polite" className={copyStatus === "failed" ? "text-sm" : "sr-only"}>
          {copyStatus === "failed" && "Couldn’t copy. Select the address above and copy it."}
          {copyStatus === "copied" && "Address copied"}
        </p>
        <button type="button" onClick={close} className="py-1 text-sm font-bold underline">
          Close
        </button>
      </div>
    </dialog>
  );
}
