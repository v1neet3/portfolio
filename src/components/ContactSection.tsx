import { Code2, ExternalLink, Mail } from 'lucide-react'
import { getScrollTiltStyle, useInView } from '../hooks/useInView'

const links = [
  {
    label: 'vineet.hankare10@gmail.com',
    href: 'mailto:vineet.hankare10@gmail.com',
    icon: Mail,
  },
  {
    label: 'linkedin.com/in/v1neet3',
    href: 'https://www.linkedin.com/in/v1neet3',
    icon: ExternalLink,
  },
  {
    label: 'github.com/v1neet3',
    href: 'https://github.com/v1neet3',
    icon: Code2,
  },
]

export default function ContactSection() {
  const { ref, hasEnteredView, viewProgress } = useInView<HTMLDivElement>()

  return (
    <div ref={ref} className="relative bg-gradient-to-b from-background to-[#0a0720] flex items-center justify-center py-14 md:py-16 px-6 overflow-hidden">
      {/* Background orb */}
      <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-[600px] h-[300px] bg-cosmic-purple/10 blur-3xl rounded-full pointer-events-none" />

      {/* Scroll-tilt wrapper — a separate outer div from the one below, since that one
          already carries the one-shot animate-fade-in-up reveal + its own inline opacity;
          nesting instead of merging keeps the continuous tilt and the sticky reveal from
          fighting over the same transform/opacity style. */}
      <div className="relative z-10 max-w-3xl mx-auto w-full" style={getScrollTiltStyle(viewProgress)}>
        <div
          className={`text-center space-y-7 ${hasEnteredView ? 'animate-fade-in-up' : ''}`}
          style={{ opacity: hasEnteredView ? undefined : 0 }}
        >
        <div>
          <p className="font-inter text-mystic-pink/70 text-sm tracking-[0.3em] uppercase mb-4">
            Get in touch
          </p>
          <h2 className="font-display font-bold text-5xl md:text-6xl text-white text-shadow-glow">
            Connect
          </h2>
          <p className="font-inter text-white/60 leading-relaxed mt-6 max-w-lg mx-auto">
            Open to graduate Business Analyst / Data Analyst roles in Ireland. Reach out directly:
            email is fastest, or find me on LinkedIn and GitHub.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
          {links.map(({ label, href, icon: Icon }) => (
            <a
              key={href}
              href={href}
              target={href.startsWith('mailto:') ? undefined : '_blank'}
              rel={href.startsWith('mailto:') ? undefined : 'noopener noreferrer'}
              className="
                glass-effect flex items-center gap-3 px-6 py-3 rounded-full
                text-white/70 hover:text-mystic-pink hover:border-mystic-pink/40
                border border-white/10 transition-all duration-300
              "
            >
              <Icon className="w-4 h-4" strokeWidth={1.5} />
              <span className="font-inter text-sm">{label}</span>
            </a>
          ))}
        </div>

        {/* Wordmark */}
        <div className="pt-8 border-t border-white/5">
          <p className="font-display font-bold text-4xl text-white/20 text-shadow-glow">aलg</p>
          <p className="font-inter text-white/30 text-xs mt-2">Vineet Hankare</p>
        </div>
        </div>
      </div>
    </div>
  )
}
