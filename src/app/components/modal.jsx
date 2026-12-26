"use client";

import { useEffect, useId, useRef } from "react";

// A pop-up that's open for as long as it's shown. onClose is for when the person
// presses Escape. It puts the keyboard focus back where it was.
export default function Modal({ title, onClose, children }) {
  const dialog = useRef(null);
  const titleId = useId();

  useEffect(() => {
    const opener = document.activeElement;
    dialog.current.showModal();
    return () => opener.focus();
  }, []);

  return (
    <dialog
      ref={dialog}
      onClose={onClose}
      aria-labelledby={titleId}
      className="m-auto w-[calc(100%-2rem)] max-w-lg rounded-lg bg-white p-6 text-gray-900 shadow-lg backdrop:bg-black/60"
    >
      <h2 id={titleId} className="mb-4 text-2xl font-bold">{title}</h2>
      {children}
    </dialog>
  );
}
