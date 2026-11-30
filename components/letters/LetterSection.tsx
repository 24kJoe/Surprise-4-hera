import { CONFIG } from "@/lib/config/site";
import { Rose } from "lucide-react";
import { Amiri } from "next/font/google";

const amiri = Amiri({
  subsets: ["arabic", "latin"],
  weight: ["400", "700"],
  style: ["normal", "italic"],
  display: "swap",
});

export default function LetterSection() {
  return (
    <section id="letter" aria-labelledby="letter-title" className="relative isolate scroll-mt-24 !px-4 !pb-12 !pt-24 sm:!px-8 sm:!pb-16 sm:!pt-28">
      <article className="relative mx-auto max-w-3xl rounded-[1.75rem] border border-[#efd1de] bg-gradient-to-b from-[#fff2f7] via-[#fffdfb] to-[#fffdfb] px-6 pb-8 pt-10 text-[var(--cream)] shadow-lg shadow-rose-950/5 sm:rounded-[2rem] sm:px-14 sm:pb-11 sm:pt-12">
        <div aria-hidden="true" className="pointer-events-none absolute inset-2 rounded-[1.25rem] border border-white sm:inset-3 sm:rounded-[1.5rem]" />

        <header className="relative text-center">
          <div aria-hidden="true" className="mb-4 flex items-center justify-center gap-3 text-[#ac4d73]">
            <span className="h-px w-8 bg-[#eac1d3]" />
            <Rose className="size-4" strokeWidth={1.7} />
            <span className="h-px w-8 bg-[#eac1d3]" />
          </div>
          <p dir="auto" className="text-sm font-semibold text-[#913e60]">{CONFIG.toLine}</p>
          <h1 id="letter-title" dir="auto" className={amiri.className + " mt-3 text-balance break-words text-3xl font-bold leading-[1.5] sm:text-5xl"}>
            {CONFIG.heroTitle}
          </h1>
        </header>

        <div className="relative mx-auto mt-6 max-w-xl border-t border-[#efd1de] pt-5 sm:mt-8 sm:pt-7">
          <p dir="auto" className={amiri.className + " whitespace-pre-wrap text-pretty break-words text-start text-lg leading-[1.9] text-[#593044] sm:text-xl sm:leading-[2]"}>
            {CONFIG.letterText}
          </p>
          <p dir="auto" className={amiri.className + " mt-5 text-right text-lg italic text-[#913e60] sm:mt-7 sm:text-xl"}>
            {CONFIG.signOff}
          </p>
        </div>
      </article>
    </section>
  );
}
