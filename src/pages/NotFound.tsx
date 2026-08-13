import { Link } from 'react-router-dom'

export default function NotFound() {
  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center gap-8 px-6">
      <p className="font-display font-bold text-8xl text-cosmic-purple/30 text-shadow-glow">404</p>
      <h1 className="font-display font-bold text-3xl text-white text-center">
        This page doesn't exist yet.
      </h1>
      <p className="font-inter text-white/50 text-center max-w-md">
        You've wandered into the void between the contours. Return to the threshold.
      </p>
      <Link
        to="/"
        className="px-8 py-3 border border-mystic-pink/60 text-mystic-pink font-display font-semibold text-sm tracking-widest uppercase rounded-full hover:bg-mystic-pink hover:text-white transition-all duration-300"
      >
        Return
      </Link>
    </div>
  )
}
