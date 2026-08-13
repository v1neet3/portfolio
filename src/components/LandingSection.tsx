import HeroScene from './HeroScene'

interface LandingSectionProps {
  onEnter: () => void
}

export default function LandingSection({ onEnter }: LandingSectionProps) {
  return (
    <div className="relative w-full h-screen overflow-hidden bg-[#08060f]">
      {/* Coded Three.js hero — see HeroScene.tsx for why this replaced the Spline embed */}
      <div className="absolute inset-0 z-0">
        <HeroScene />
      </div>

      {/* Dark overlay for legibility */}
      <div className="absolute inset-0 z-10 bg-gradient-to-b from-black/40 via-transparent to-black/70" />

      {/* Content */}
      <div className="relative z-20 flex flex-col items-center justify-center h-full gap-5 px-4 text-center">
        {/* Wordmark */}
        <h1
          className="font-display font-bold text-8xl md:text-9xl text-white text-shadow-glow tracking-tight animate-fade-in"
          style={{ animationDelay: '0.3s', opacity: 0 }}
        >
          aलg
        </h1>

        <p
          className="font-inter text-white/70 text-lg tracking-[0.2em] animate-fade-in"
          style={{ animationDelay: '0.55s', opacity: 0 }}
        >
          Vineet Hankare
        </p>

        <p
          className="font-inter text-white/45 text-xs md:text-sm tracking-[0.25em] uppercase max-w-md animate-fade-in"
          style={{ animationDelay: '0.75s', opacity: 0 }}
        >
          AI &amp; Data Science → Business Analytics
        </p>

        {/* CTA */}
        <button
          onClick={onEnter}
          className="
            mt-4 px-10 py-4 font-display font-semibold text-sm tracking-[0.25em] uppercase
            border border-mystic-pink/60 text-mystic-pink
            hover:bg-mystic-pink hover:text-white
            transition-all duration-300 rounded-full
            animate-fade-in
          "
          style={{ animationDelay: '1s', opacity: 0 }}
        >
          View My Work
        </button>
      </div>

      {/* Scroll hint */}
      <div className="absolute bottom-8 left-1/2 -translate-x-1/2 z-20 animate-float">
        <div className="w-px h-12 bg-gradient-to-b from-transparent via-mystic-pink/60 to-transparent mx-auto" />
      </div>
    </div>
  )
}
