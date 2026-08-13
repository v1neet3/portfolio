import { Suspense, useRef } from 'react'
import EyeScene from './EyeScene'
import { getScrollTiltStyle, useInView } from '../hooks/useInView'

export default function VisionSection() {
  const sectionRef = useRef<HTMLDivElement>(null)
  // hasEnteredView drives the one-time text reveal, isIntersecting gates EyeScene's
  // render loop while the section is scrolled off-screen, viewProgress (-1 approaching,
  // 0 centered, +1 past) drives the scroll-tilt wrapper below. EyeScene itself is no
  // longer scroll-driven — it's a self-contained idle construct (breathing, blinking,
  // cursor parallax), not a convergence/split narrative tied to scroll position.
  const { isIntersecting, hasEnteredView, viewProgress } = useInView<HTMLDivElement>({}, sectionRef)

  return (
    <div
      ref={sectionRef}
      className="relative bg-gradient-to-br from-deep-blue via-[#2d1b69] to-deep-blue flex items-center justify-center py-14 md:py-16 px-6 overflow-hidden"
    >
      {/* Background orbs */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 rounded-full bg-cosmic-purple/10 blur-3xl pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 w-64 h-64 rounded-full bg-mystic-pink/10 blur-3xl pointer-events-none" />

      <div
        className="relative z-10 max-w-5xl mx-auto w-full grid md:grid-cols-2 gap-10 items-center"
        style={getScrollTiltStyle(viewProgress)}
      >
        {/* The eye construct — always resolved, never a scroll narrative. Breathes,
            blinks periodically, and drifts with the cursor. */}
        <div className="relative w-full h-72 md:h-[26rem]">
          <Suspense fallback={null}>
            <EyeScene active={isIntersecting} />
          </Suspense>
        </div>

        {/* Content */}
        <div className="glass-effect grid-overlay rounded-2xl p-8 space-y-6">
          <p className="font-inter text-mystic-pink/70 text-sm tracking-[0.3em] uppercase">
            The Vision
          </p>

          <h2
            className={`font-display font-bold text-4xl text-white text-shadow-glow ${hasEnteredView ? 'animate-fade-in-up' : ''}`}
            style={{ animationDelay: '0.2s', opacity: hasEnteredView ? undefined : 0 }}
          >
            Dual-degree, one throughline
          </h2>

          <p
            className={`font-inter text-white/80 leading-relaxed ${hasEnteredView ? 'animate-fade-in-up' : ''}`}
            style={{ animationDelay: '0.4s', opacity: hasEnteredView ? undefined : 0 }}
          >
            I trained as an AI &amp; Data Science engineer, then went back for an MSc in Business
            Analytics, because a technical answer only matters once it changes a decision someone
            actually makes.
          </p>

          <p
            className={`font-inter text-white/70 leading-relaxed ${hasEnteredView ? 'animate-fade-in-up' : ''}`}
            style={{ animationDelay: '0.6s', opacity: hasEnteredView ? undefined : 0 }}
          >
            In between, I founded and ran a commercial venture end-to-end: pricing, budgeting,
            client delivery, while completing both degrees at the same time. That's where the
            data instincts met business judgment.
          </p>

          <p
            className={`font-inter text-white/70 leading-relaxed ${hasEnteredView ? 'animate-fade-in-up' : ''}`}
            style={{ animationDelay: '0.8s', opacity: hasEnteredView ? undefined : 0 }}
          >
            Now I'm looking for a graduate analyst role where both sides get used.
          </p>
        </div>
      </div>
    </div>
  )
}
