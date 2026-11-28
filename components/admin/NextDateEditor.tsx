"use client";

import { useState, useTransition } from "react";
import { CalendarHeart } from "lucide-react";
import { saveNextDate } from "@/lib/next-date/actions";
import { nextDateLimits, type NextDateText } from "@/lib/config/extras";

export default function NextDateEditor({ initialValue }: { initialValue: NextDateText }) {
  const [title, setTitle] = useState(initialValue.title);
  const [content, setContent] = useState(initialValue.content);
  const [message, setMessage] = useState("");
  const [pending, startTransition] = useTransition();

  function save() {
    startTransition(async () => {
      setMessage("");
      try {
        const updated = await saveNextDate({ title, content });
        setTitle(updated.title);
        setContent(updated.content);
        setMessage("Next Date updated.");
      } catch {
        setMessage("Couldn’t update Next Date. Try again.");
      }
    });
  }

  return (
    <form onSubmit={event => { event.preventDefault(); save(); }}
      className="mx-auto max-w-3xl rounded-3xl border border-rose-200 bg-white p-5 shadow-sm sm:p-7">
      <div className="mb-5 flex items-center gap-3 border-b border-rose-100 pb-4">
        <span aria-hidden="true" className="grid size-11 shrink-0 place-items-center rounded-2xl bg-rose-50 text-[#a83c66]"><CalendarHeart className="size-5" /></span>
        <div>
          <h2 className="font-serif text-xl">Edit your plan</h2>
          <p className="text-sm text-[#83465f]">This text appears on the homepage.</p>
        </div>
      </div>
      <label className="grid gap-2 text-sm font-medium">
        Name
        <input type="text" dir="auto" required value={title} disabled={pending} maxLength={nextDateLimits.title}
          onChange={event => { setTitle(event.currentTarget.value); setMessage(""); }}
          className="min-h-11 w-full rounded-xl border border-rose-200 px-3 py-2 text-base focus-visible:outline-2 focus-visible:outline-rose-400" />
      </label>
      <label className="mt-4 grid gap-2 text-sm font-medium">
        Message
        <textarea dir="auto" rows={4} value={content} disabled={pending} maxLength={nextDateLimits.content}
          onChange={event => { setContent(event.currentTarget.value); setMessage(""); }}
          className="w-full resize-y rounded-xl border border-rose-200 px-3 py-2 text-base focus-visible:outline-2 focus-visible:outline-rose-400" />
      </label>
      <div className="mt-5 flex flex-wrap items-center gap-3">
        <button type="submit" disabled={pending || !title.trim()}
          className="min-h-11 rounded-full bg-[#a83c66] px-4 text-sm font-semibold text-white hover:bg-[#893153] disabled:opacity-50">
          {pending ? "Saving…" : "Save changes"}
        </button>
        <p role="status" className="text-sm text-[#83465f]">{message}</p>
      </div>
    </form>
  );
}
