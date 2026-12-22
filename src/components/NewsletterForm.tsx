"use client";

import { useState } from "react";
import type { FormEvent } from "react";

/** The newsletter line: a demo form that just thanks you, in the styles of .news. */
export function NewsletterForm({ label, ok }: { label: string; ok: string }) {
  const [done, setDone] = useState(false);
  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setDone(true);
  };
  return (
    <form className={done ? "news done" : "news"} onSubmit={submit}>
      <label htmlFor="newsEmail">{label}</label>
      <div className="news-row">
        <input id="newsEmail" type="email" placeholder="Email address" required />
        <button type="submit">Sign up</button>
      </div>
      <p className="news-ok">{ok}</p>
    </form>
  );
}
