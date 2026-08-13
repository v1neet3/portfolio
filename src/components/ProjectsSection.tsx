import { ArrowUpRight } from 'lucide-react'
import { getScrollTiltStyle, useInView } from '../hooks/useInView'
import ProjectEmblems from './ProjectEmblems'

const projects = [
  {
    title: 'HeartSync Pro',
    subtitle: 'ML classification · Healthcare',
    description:
      'Classification model trained on 10,000+ patient records, reaching 87% prediction accuracy, with outputs translated into actionable early-intervention recommendations for non-technical stakeholders.',
    tags: ['Python', 'Machine Learning', 'Healthcare'],
    accent: 'text-mystic-pink',
    border: 'border-mystic-pink/20',
    glow: 'from-mystic-pink/10',
    url: 'https://github.com/v1neet3/HeartSync-Pro',
  },
  {
    title: 'StocKast',
    subtitle: 'Financial forecasting · Market data',
    description:
      'Forecasting model integrating real-time market and sentiment data, generating buy/sell signals by analysing volatility trends and technical indicators.',
    tags: ['Python', 'Forecasting', 'Sentiment Analysis'],
    accent: 'text-sunset-purple',
    border: 'border-sunset-purple/20',
    glow: 'from-sunset-purple/10',
    url: 'https://github.com/v1neet3/StocKast',
  },
  {
    title: 'Carbon Footprint Optimizer',
    subtitle: 'Route optimisation · Logistics',
    description:
      'AI-powered route optimisation for last-mile urban freight logistics, reducing emissions by improving delivery routing efficiency.',
    tags: ['Python', 'Optimisation', 'Sustainability'],
    accent: 'text-tribal-orange',
    border: 'border-tribal-orange/20',
    glow: 'from-tribal-orange/10',
    url: 'https://github.com/v1neet3/Carbon-Footprint-Optimizer-for-Urban-Freight-Operations',
  },
]

export default function ProjectsSection() {
  const { ref, isIntersecting, hasEnteredView, viewProgress } = useInView<HTMLDivElement>()

  return (
    <div ref={ref} className="relative bg-background flex items-center justify-center py-14 md:py-16 px-6 overflow-hidden">
      <div className="max-w-6xl mx-auto w-full" style={getScrollTiltStyle(viewProgress)}>
        <div className="text-center mb-10">
          <p className="font-inter text-mystic-pink/70 text-sm tracking-[0.3em] uppercase mb-4">
            Featured work
          </p>
          <h2 className="font-display font-bold text-5xl md:text-6xl text-white text-shadow-glow">
            Projects
          </h2>
        </div>

        <div className="relative grid md:grid-cols-3 gap-8">
          {/* Shared canvas behind the card grid — three small 3D motifs, each thematically
              tied to its project (heartbeat line / candlestick chart / route network).
              Confined to the header band (not the full card) so they sit near each card's
              accent bar/title rather than drifting over the description/tags, same
              discipline PhilosophyEmblems established for the Philosophy section. */}
          <div className="absolute inset-x-0 top-0 h-14 z-0 pointer-events-none">
            <ProjectEmblems active={isIntersecting} />
          </div>

          {projects.map((p, i) => (
            <a
              key={p.title}
              href={p.url}
              target="_blank"
              rel="noopener noreferrer"
              className={`relative z-10 glass-effect rounded-2xl p-6 border ${p.border} flex flex-col gap-4 group hover:-translate-y-2 transition-all duration-300 ${hasEnteredView ? 'animate-fade-in-up' : ''}`}
              style={{ animationDelay: `${i * 0.15}s`, opacity: hasEnteredView ? undefined : 0 }}
            >
              {/* Reserved clearance for the shared canvas above — the accent bar sits at
                  the bottom of this block so the motif has dedicated space instead of
                  rendering on top of the title below it. */}
              <div className="h-14 flex items-end">
                <div className={`h-1 w-12 rounded-full bg-gradient-to-r ${p.glow} to-transparent`} />
              </div>

              <div className="flex justify-between items-start">
                <div>
                  <h3 className={`font-display font-bold text-xl ${p.accent}`}>{p.title}</h3>
                  <p className="font-inter text-white/40 text-xs mt-1">{p.subtitle}</p>
                </div>
                <ArrowUpRight className={`w-4 h-4 ${p.accent} opacity-0 group-hover:opacity-100 transition-opacity`} />
              </div>

              <p className="font-inter text-white/65 text-sm leading-relaxed flex-1">{p.description}</p>

              <div className="flex flex-wrap gap-2">
                {p.tags.map(tag => (
                  <span
                    key={tag}
                    className="font-inter text-xs text-white/40 border border-white/10 rounded-full px-3 py-1"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </a>
          ))}
        </div>
      </div>
    </div>
  )
}
