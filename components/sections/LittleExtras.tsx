"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import MemoryMap from "@/components/gallery/MemoryMap";
import { CalendarHeart, Heart, Music2, Pause, Play, Volume2, VolumeX } from "lucide-react";
import { hiddenVoiceNote, nextDate, soundtrack, type NextDateText } from "@/lib/config/extras";

import styles from "./LittleExtras.module.css";

const sliderFill = (percent: number) => ({ "--fill": percent + "%" }) as CSSProperties;

const revealKey = "hidden-voice-note-found";

function trackTime(seconds: number) {
  const whole = Math.floor(seconds);
  return `${Math.floor(whole / 60)}:${String(whole % 60).padStart(2, "0")}`;
}

export default function LittleExtras() {
  const song = useRef<HTMLAudioElement>(null);
  const note = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(false);
  const [volume, setVolume] = useState(1);
  const [useDeviceVolume, setUseDeviceVolume] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [duration, setDuration] = useState(0);
  const [playError, setPlayError] = useState(false);
  const [revealed, setRevealed] = useState(false);
  const [foundBefore, setFoundBefore] = useState(false);
  const [plan, setPlan] = useState(nextDate);

  useEffect(() => {
    let request: AbortController;
    async function refreshDate() {
      request?.abort();
      const controller = new AbortController();
      request = controller;
      try {
        const response = await fetch("/api/next-date", { signal: controller.signal });
        if (!response.ok) return;
        const saved: NextDateText = await response.json();
        if (!controller.signal.aborted && typeof saved.title === "string" && typeof saved.content === "string") setPlan(saved);
      } catch {
        // Keep the displayed plan if the saved date can’t be refreshed.
      }
    }
    void refreshDate();
    window.addEventListener("focus", refreshDate);
    return () => {
      window.removeEventListener("focus", refreshDate);
      request?.abort();
    };
  }, []);

  async function toggleSong() {
    const audio = song.current;
    if (!audio) return;
    if (!audio.paused) {
      audio.pause();
      return;
    }

    setPlayError(false);
    try {
      await audio.play();
    } catch {
      setPlayError(true);
    }
  }

  function changeVolume(value: number) {
    const audio = song.current;
    if (!audio) return;
    audio.volume = value;
    const applied = Math.abs(audio.volume - value) < 0.01;
    setUseDeviceVolume(!applied);
    setVolume(audio.volume);
    if (applied) audio.muted = false;
  }

  function revealNote() {
    setRevealed(true);
    setFoundBefore(true);
    try { localStorage.setItem(revealKey, "true"); } catch { /* Storage is optional. */ }
  }

  useEffect(() => {
    const timer = window.setTimeout(() => {
      try { setFoundBefore(localStorage.getItem(revealKey) === "true"); } catch { /* Storage is optional. */ }
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  return (
    <div role="region" aria-label="Next date, memories, and music" className="relative z-[3] mx-auto grid max-w-5xl items-start gap-4 px-4 py-8 sm:grid-cols-2 sm:gap-5">
      <article className="rounded-3xl border border-rose-200 bg-gradient-to-br from-white to-rose-50 p-5 shadow-sm sm:p-6">
        <h2 className="flex items-center gap-2 font-serif text-2xl text-[#4a2036]"><CalendarHeart aria-hidden="true" className="size-5 text-[#a73a62]" /> Next Date</h2>
        <h3 dir="auto" className="mt-4 break-words text-lg font-medium text-[#4a2036]">{plan.title}</h3>
        {plan.content && <p dir="auto" className="mt-1 whitespace-pre-wrap break-words text-sm leading-6 text-[#83465f]">{plan.content}</p>}
      </article>
      <MemoryMap />
      <article className="col-span-full grid gap-4 rounded-3xl border border-rose-200 bg-gradient-to-br from-white to-[#fff4f8] p-5 shadow-sm sm:grid-cols-[minmax(0,1fr)_minmax(0,21rem)] sm:items-center sm:p-6">
        <div className="flex items-center gap-3">
          <span aria-hidden="true" className="grid size-11 shrink-0 place-items-center rounded-full border border-rose-200 bg-rose-50 text-[#a83c66]"><Music2 className="size-5" /></span>
          <div>
            <h2 className="font-serif text-2xl text-[#4a2036]">Something That Reminds Me of You</h2>
            <p className="mt-1.5 text-sm text-[#83465f]">{soundtrack.title} · {soundtrack.artist}</p>
          </div>
        </div>
        <div className="min-w-0 rounded-2xl border border-rose-200/80 bg-white/90 px-3 pb-1 pt-2.5 shadow-sm">
          <audio ref={song} src={soundtrack.src} preload="none"
            onPlay={() => { setPlaying(true); note.current?.pause(); }}
            onPause={() => setPlaying(false)} onEnded={() => setPlaying(false)}
            onTimeUpdate={event => setElapsed(event.currentTarget.currentTime)}
            onDurationChange={event => {
              const length = event.currentTarget.duration;
              setDuration(Number.isFinite(length) ? length : 0);
            }}
            onVolumeChange={event => {
              setMuted(event.currentTarget.muted);
              setVolume(event.currentTarget.volume);
            }}
            onError={() => { setPlaying(false); setPlayError(true); }} />
          <div className="flex items-center gap-3">
            <button type="button" aria-label={playing ? "Pause soundtrack" : "Play soundtrack"}
              onClick={() => void toggleSong()}
              className="grid size-12 shrink-0 place-items-center rounded-full bg-[#a83c66] text-white transition-colors hover:bg-[#893153] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#a83c66]">
              {playing ? <Pause aria-hidden="true" className="size-5 fill-current" /> : <Play aria-hidden="true" className="ml-0.5 size-5 fill-current" />}
            </button>
            <div className="min-w-0 flex-1">
              {duration > 0 ? (
                <>
                  <input type="range" aria-label="Soundtrack position" max={duration} step="any"
                    value={Math.min(elapsed, duration)} aria-valuetext={trackTime(elapsed)}
                    onChange={event => {
                      if (song.current) song.current.currentTime = event.currentTarget.valueAsNumber;
                      setElapsed(event.currentTarget.valueAsNumber);
                    }} style={sliderFill(Math.min(100, elapsed / duration * 100))}
                    className={styles.slider + " block w-full cursor-pointer"} />
                  <div aria-hidden="true" className="-mt-0.5 flex justify-between text-xs tabular-nums text-[#83465f]">
                    <span>{trackTime(elapsed)}</span><span>{trackTime(duration)}</span>
                  </div>
                </>
              ) : (
                <span className="flex items-center gap-1.5 text-sm text-[#83465f]">
                  <Music2 aria-hidden="true" className="size-4 shrink-0" /> {playing ? "Loading…" : "Tap to play"}
                </span>
              )}
            </div>
          </div>
          <div className="mb-1 mt-2 flex items-center gap-2 rounded-xl bg-[#fff4f8] px-1.5">
            <button type="button" aria-label={muted ? "Unmute soundtrack" : "Mute soundtrack"}
              onClick={() => { if (song.current) song.current.muted = !song.current.muted; }}
              className="grid size-11 shrink-0 place-items-center rounded-full text-[#a83c66] transition-colors hover:bg-rose-100 focus-visible:outline-2 focus-visible:outline-[#a83c66]">
              {muted || volume === 0 ? <VolumeX aria-hidden="true" className="size-4" /> : <Volume2 aria-hidden="true" className="size-4" />}
            </button>
            <label className="flex min-h-11 min-w-0 flex-1 items-center gap-2 text-xs font-medium text-[#83465f]">
              Volume
              <input type="range" min={0} max={100} step={1} value={Math.round(volume * 100)}
                aria-valuetext={`${Math.round(volume * 100)}%`}
                onChange={event => changeVolume(event.currentTarget.valueAsNumber / 100)}
                style={sliderFill(volume * 100)}
                className={styles.slider + " min-w-0 flex-1 cursor-pointer"} />
            </label>
            <span aria-hidden="true" className="min-w-[3.25rem] rounded-full bg-white px-2 py-1 text-center text-xs font-medium tabular-nums text-[#83465f]">{Math.round(volume * 100)}%</span>
          </div>
          {useDeviceVolume && <p role="status" className="px-1 pb-1 text-xs text-[#83465f]">Use your device’s volume controls.</p>}
          {playError && <p role="status" className="mt-2 px-1 text-xs text-[#83465f]">Couldn’t play this track. Tap play to try again.</p>}
        </div>
      </article>
      <div className="col-span-full flex flex-col items-center">
        <button type="button" aria-expanded={revealed} aria-controls="hidden-voice-note"
          aria-label={foundBefore ? "Open the voice note again" : "Open the hidden heart"}
          onClick={() => revealed ? setRevealed(false) : revealNote()}
          className="grid size-11 place-items-center rounded-full text-[#a73a62] hover:bg-rose-100">
          <Heart aria-hidden="true" className="size-4" />
        </button>
        <div id="hidden-voice-note" hidden={!revealed} className="w-full max-w-sm rounded-2xl border border-rose-200 bg-white p-4 text-center">
          {revealed && <>
            <p className="mb-2 font-serif text-lg text-[#4a2036]">A little note for you</p>
            <audio ref={note} aria-label="Voice note" src={hiddenVoiceNote} controls preload="none"
              onPlay={() => song.current?.pause()} className="w-full" />
          </>}
        </div>
      </div>
    </div>
  );
}
