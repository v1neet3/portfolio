import { Lightbulb, Target, Users, Zap } from 'lucide-react'
import { getScrollTiltStyle, useInView } from '../hooks/useInView'
import PhilosophyEmblems from './PhilosophyEmblems'

const pillars = [
  {
    icon: Lightbulb,
    title: 'Data → decisions',
    body: 'I translate complex data into insights a business can actually act on, not just a chart, the "so what" behind it.',
    delay: '0.1s',
  },
  {
    icon: Target,
    title: 'End-to-end ownership',
    body: 'I founded and ran a commercial venture solo, pricing to client handoff, under real time pressure, alongside two degrees.',
    delay: '0.25s',
  },
  {
    icon: Users,
    title: 'Cross-functional communication',
    body: 'I work comfortably with engineers and with clients. Most graduate analysts lean one way; I\'ve had to do both.',
    delay: '0.4s',
  },
  {
    icon: Zap,
    title: 'Fast execution',
    body: 'From idea to measurable outcome, quickly: 18% fewer operational delays at Qwiksta, 25% higher engagement at DigiGoat.',
    delay: '0.55s',
  },
]

export default function PhilosophySection() {
  const { ref, isIntersecting, hasEnteredView, viewProgress } = useInView<HTMLDivElement>()

  return (
    <div ref={ref} className="relative bg-background flex items-center justify-center py-14 md:py-16 px-6 overflow-hidden">
      {/* Background grid */}
      <div className="absolute inset-0 grid-overlay opacity-30 pointer-events-none" />

      {/* Scroll-tilt wrapper — continuous 3D transform driven by viewProgress, kept
          separate from the one-shot animate-fade-in-up reveal on the children below. */}
      <div className="relative z-10 max-w-6xl mx-auto w-full" style={getScrollTiltStyle(viewProgress)}>
        <div className="text-center mb-10">
          <p className="font-inter text-mystic-pink/70 text-sm tracking-[0.3em] uppercase mb-4">
            How I work
          </p>
          <h2 className="font-display font-bold text-5xl md:text-6xl text-white text-shadow-glow">
            Philosophy
          </h2>
        </div>

        <div className="relative grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {/* Shared canvas behind the card grid — four small rotating 3D emblems, one per
              card. Confined to the icon-row band (not the full card) so they sit near each
              card's icon rather than drifting over the body copy; the icon box's own
              translucent tint helps them read as associated with it. */}
          <div className="absolute inset-x-0 top-0 h-24 z-0 pointer-events-none">
            <PhilosophyEmblems active={isIntersecting} />
          </div>

          {pillars.map(({ icon: Icon, title, body, delay }) => (
            <div
              key={title}
              className={`relative z-10 glass-effect rounded-2xl p-6 flex flex-col gap-4 hover:border-cosmic-purple/40 transition-all duration-300 hover:-translate-y-1 ${hasEnteredView ? 'animate-fade-in-up' : ''}`}
              style={{ animationDelay: delay, opacity: hasEnteredView ? undefined : 0 }}
            >
              <div className="w-12 h-12 rounded-xl bg-cosmic-purple/20 flex items-center justify-center">
                <Icon className="w-6 h-6 text-sunset-purple" strokeWidth={1.5} />
              </div>
              <h3 className="font-display font-bold text-lg text-white">{title}</h3>
              <p className="font-inter text-white/60 text-sm leading-relaxed">{body}</p>
            </div>
          ))}
        </div>
      </div>
      {/* end scroll-tilt wrapper */}
    </div>
  )
}
