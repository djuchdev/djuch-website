import type { Metadata } from 'next'
import Image from 'next/image'
import PrivateMixPlayer from '@/components/mix/PrivateMixPlayer'

// Private, unlisted delivery page for a venue. Not linked from navigation and excluded from search engines.
const mixAudioBaseUrl = process.env.NEXT_PUBLIC_MIX_AUDIO_BASE_URL || ''
const audioSrc = mixAudioBaseUrl
  ? `${mixAudioBaseUrl}/mixes/private/caramella-las-vegas/dj-uch-caramella-las-vegas-mix.mp3`
  : ''

export const metadata: Metadata = {
  title: 'Caramella Las Vegas Mix — DJ UCH',
  description: 'A private mix prepared by DJ UCH for Caramella Las Vegas.',
  robots: { index: false, follow: false, nocache: true, googleBot: { index: false, follow: false } },
}

export default function CaramellaMixPage() {
  return (
    <main className="bg-brand-black">
      <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-36 pb-24">
        <div className="grid grid-cols-1 md:grid-cols-[2fr_3fr] gap-10 md:gap-14 items-center mb-12">
          <div className="relative w-full max-w-sm mx-auto md:max-w-none border border-gold/30">
            <Image
              src="/images/mixes/caramella-las-vegas.jpg"
              alt="DJ UCH in a leather jacket and sunglasses against a gold-lit backdrop"
              width={400}
              height={430}
              priority
              className="w-full h-auto"
            />
          </div>
          <div>
            <p className="text-gold text-[11px] font-semibold tracking-[0.25em] uppercase mb-6">
              Prepared for Caramella Las Vegas
            </p>
            <h1
              className="font-display font-extrabold uppercase leading-[0.9] mb-6 text-white"
              style={{ fontSize: 'clamp(2.5rem, 5.5vw, 4.25rem)' }}
            >
              Caramella <span className="text-gold">Las Vegas Mix</span>
            </h1>
            <div className="w-10 h-px bg-gold mb-8" />
            <p className="text-zinc-300 text-base leading-relaxed max-w-md">
              Stream it below or download the MP3 for playback at the venue.
            </p>
          </div>
        </div>

        <PrivateMixPlayer
          title="DJ UCH — Caramella Las Vegas"
          audioSrc={audioSrc}
          durationLabel="2:54:35"
          durationSeconds={10475}
          fileSizeLabel="419 MB"
        />

        <p className="mt-6 text-zinc-500 text-xs leading-relaxed">
          2 hours 54 minutes · MP3, 320 kbps · This page is private. Please don&apos;t share the link.
        </p>
      </section>
    </main>
  )
}
