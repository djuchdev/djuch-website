'use client'

import { useEffect, useRef, useState } from 'react'

function formatTime(seconds: number) {
  if (!Number.isFinite(seconds) || seconds <= 0) return '0:00'
  const s = Math.floor(seconds)
  const h = Math.floor(s / 3600)
  const m = Math.floor((s % 3600) / 60)
  const sec = (s % 60).toString().padStart(2, '0')
  return h > 0 ? `${h}:${m.toString().padStart(2, '0')}:${sec}` : `${m}:${sec}`
}

type Props = {
  title: string
  audioSrc: string
  durationLabel: string
  durationSeconds: number
  fileSizeLabel: string
}

export default function PrivateMixPlayer({ title, audioSrc, durationLabel, durationSeconds, fileSizeLabel }: Props) {
  const audioRef = useRef<HTMLAudioElement>(null)
  const [isPlaying, setIsPlaying] = useState(false)
  const [currentTime, setCurrentTime] = useState(0)
  const [duration, setDuration] = useState(durationSeconds)
  const [hasError, setHasError] = useState(!audioSrc)

  useEffect(() => {
    const player = audioRef.current
    if (!player) return
    const onTime = () => setCurrentTime(player.currentTime)
    const onMeta = () => { if (Number.isFinite(player.duration)) setDuration(player.duration) }
    const onPlay = () => setIsPlaying(true)
    const onPause = () => setIsPlaying(false)
    const onError = () => { setHasError(true); setIsPlaying(false) }
    player.addEventListener('timeupdate', onTime)
    player.addEventListener('loadedmetadata', onMeta)
    player.addEventListener('play', onPlay)
    player.addEventListener('pause', onPause)
    player.addEventListener('ended', onPause)
    player.addEventListener('error', onError)
    return () => {
      player.removeEventListener('timeupdate', onTime)
      player.removeEventListener('loadedmetadata', onMeta)
      player.removeEventListener('play', onPlay)
      player.removeEventListener('pause', onPause)
      player.removeEventListener('ended', onPause)
      player.removeEventListener('error', onError)
    }
  }, [])

  async function toggle() {
    const audio = audioRef.current
    if (!audio || !audioSrc) return
    if (audio.paused) {
      setHasError(false)
      await audio.play().catch(() => setHasError(true))
    } else {
      audio.pause()
    }
  }

  function seek(value: string) {
    const audio = audioRef.current
    if (!audio) return
    audio.currentTime = Number(value)
    setCurrentTime(Number(value))
  }

  function skip(delta: number) {
    const audio = audioRef.current
    if (!audio) return
    audio.currentTime = Math.min(Math.max(audio.currentTime + delta, 0), duration || audio.duration || 0)
  }

  const max = duration > 0 ? duration : 1

  return (
    <div className="bg-brand-dark border border-gold/30 p-6 sm:p-8">
      {audioSrc && <audio ref={audioRef} src={audioSrc} preload="metadata" />}

      <div className="flex items-center gap-5">
        <button
          type="button"
          onClick={() => void toggle()}
          disabled={!audioSrc}
          className="shrink-0 w-16 h-16 rounded-full bg-gold hover:bg-gold-light flex items-center justify-center transition-colors focus:outline-none focus:ring-2 focus:ring-gold/70 focus:ring-offset-2 focus:ring-offset-black disabled:opacity-40"
          aria-label={`${isPlaying ? 'Pause' : 'Play'} ${title}`}
        >
          {isPlaying ? (
            <svg width={20} height={20} viewBox="0 0 10 10" fill="#0A0A0A" aria-hidden="true">
              <rect x="2" y="1" width="2" height="8" />
              <rect x="6" y="1" width="2" height="8" />
            </svg>
          ) : (
            <svg width={20} height={20} viewBox="0 0 10 10" fill="#0A0A0A" aria-hidden="true">
              <polygon points="2.5,1 9,5 2.5,9" />
            </svg>
          )}
        </button>

        <div className="flex-1 min-w-0">
          <p className="font-display font-bold uppercase text-white text-sm sm:text-base tracking-widest truncate">
            {title}
          </p>
          <input
            type="range"
            min="0"
            max={max}
            step="1"
            value={Math.min(currentTime, max)}
            onChange={(e) => seek(e.target.value)}
            disabled={!audioSrc}
            aria-label={`Seek ${title}`}
            className="mt-3 h-1 w-full appearance-none bg-white/10 accent-gold cursor-pointer disabled:opacity-50"
          />
          <div className="mt-2 flex items-center justify-between text-[11px] uppercase tracking-[0.16em] text-zinc-500 tabular-nums">
            <span>{formatTime(currentTime)}</span>
            <span>{duration > 0 ? formatTime(duration) : durationLabel}</span>
          </div>
        </div>
      </div>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => skip(-30)}
            disabled={!audioSrc}
            className="px-3 py-2 border border-white/10 hover:border-gold/40 text-zinc-300 text-[11px] uppercase tracking-[0.16em] transition-colors disabled:opacity-40"
          >
            − 30s
          </button>
          <button
            type="button"
            onClick={() => skip(30)}
            disabled={!audioSrc}
            className="px-3 py-2 border border-white/10 hover:border-gold/40 text-zinc-300 text-[11px] uppercase tracking-[0.16em] transition-colors disabled:opacity-40"
          >
            + 30s
          </button>
        </div>

        {audioSrc && (
          <a
            href={audioSrc}
            download
            className="inline-flex items-center gap-2 px-6 py-3 bg-gold hover:bg-gold-light text-brand-black font-semibold text-xs uppercase tracking-[0.2em] transition-colors"
          >
            Download MP3 <span className="font-normal normal-case tracking-normal">({fileSizeLabel})</span>
          </a>
        )}
      </div>

      {hasError && (
        <p className="mt-4 text-xs text-red-400">
          Playback isn&apos;t available right now. Please try again shortly or contact DJ UCH.
        </p>
      )}
    </div>
  )
}
