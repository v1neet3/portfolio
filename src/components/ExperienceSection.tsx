import { Briefcase, GraduationCap, Rocket } from 'lucide-react'
import { getScrollTiltStyle, useInView } from '../hooks/useInView'

const experience = [
  {
    org: 'Qwiksta',
    role: 'Technical Department Specialist',
    period: 'Feb 2025 – Mar 2025',
    icon: Briefcase,
    points: [
      'Implemented CRM process improvements that reduced operational delays by 18% and improved agency coordination',
      'Analysed website traffic and KPI metrics to surface growth opportunities for marketing and operations',
      'Optimised internal reporting workflows so leadership could track performance and decide faster',
    ],
  },
  {
    org: 'DigiGoat',
    role: 'Web Development Intern',
    period: 'Jun 2024 – Sep 2024',
    icon: Briefcase,
    points: [
      'Delivered client projects on time and within scope as part of a cross-functional Agile team',
      'Improved user engagement metrics by 25% through front-end performance optimisation',
      'Contributed to UI problem-solving that improved customer retention and satisfaction',
    ],
  },
  {
    org: 'Entrepreneur & Founder',
    role: 'Independent commercial venture',
    period: 'Dec 2024 – Jan 2025',
    icon: Rocket,
    points: [
      'Founded a profitable 10-day commercial venture independently: end-to-end operations, budgeting, and client delivery',
      'Achieved 100% client satisfaction through pricing strategy and cost optimisation',
      'Ran the business solo under time pressure: leadership, people management, ownership',
    ],
  },
]

const education = [
  {
    degree: 'MSc Business Analytics',
    school: 'University of Galway, Ireland',
    period: '2025–2026 (in progress) · Expected 1:1',
    detail: 'Business Intelligence, Predictive Analytics, Strategic Management, Financial Analysis',
  },
  {
    degree: 'BE Artificial Intelligence & Data Science',
    school: 'Terna Engineering College, Mumbai University',
    period: '2021–2025 · Grade: 2:1',
    detail: null as string | null,
  },
]

const skillGroups = [
  {
    label: 'Technical',
    skills: ['Python', 'SQL', 'R', 'Power BI', 'Tableau', 'Excel (Advanced)', 'SPSS', 'Git'],
  },
  {
    label: 'Business & Leadership',
    skills: [
      'Stakeholder Communication',
      'CRM',
      'KPI Tracking',
      'Process Improvement',
      'Agile',
      'Business Development',
      'P&L Management',
    ],
  },
  {
    label: 'Strategic Frameworks',
    skills: [
      'SWOT Analysis',
      "Porter's Five Forces",
      'Customer Segmentation',
      'Design Thinking',
      'Financial Modelling',
      'Forecasting',
    ],
  },
]

export default function ExperienceSection() {
  const { ref, hasEnteredView, viewProgress } = useInView<HTMLDivElement>()

  return (
    <div ref={ref} className="relative bg-gradient-to-b from-background via-[#0d0a24] to-background py-14 md:py-16 px-6 overflow-hidden">
      <div className="absolute inset-0 grid-overlay opacity-20 pointer-events-none" />

      {/* Scroll-tilt wrapper — same continuous scroll-linked 3D transform as every other
          section (Experience previously opted out of 3D canvas emblems for a calmer beat;
          this round's sitewide scroll-tilt applies uniformly, no per-section exception). */}
      <div className="relative z-10 max-w-6xl mx-auto w-full" style={getScrollTiltStyle(viewProgress)}>
        <div className="text-center mb-10">
          <p className="font-inter text-mystic-pink/70 text-sm tracking-[0.3em] uppercase mb-4">
            Track record
          </p>
          <h2 className="font-display font-bold text-5xl md:text-6xl text-white text-shadow-glow">
            Experience
          </h2>
        </div>

        {/* Work experience */}
        <div className="grid md:grid-cols-3 gap-6 mb-10">
          {experience.map((job, i) => (
            <div
              key={job.org}
              className={`glass-effect rounded-2xl p-6 flex flex-col gap-4 hover:border-mystic-pink/30 transition-all duration-300 hover:-translate-y-1 ${hasEnteredView ? 'animate-fade-in-up' : ''}`}
              style={{ animationDelay: `${i * 0.15}s`, opacity: hasEnteredView ? undefined : 0 }}
            >
              <div className="w-10 h-10 rounded-xl bg-mystic-pink/15 flex items-center justify-center">
                <job.icon className="w-5 h-5 text-mystic-pink" strokeWidth={1.5} />
              </div>
              <div>
                <h3 className="font-display font-bold text-lg text-white">{job.org}</h3>
                <p className="font-inter text-white/50 text-xs mt-0.5">{job.role}</p>
                <p className="font-inter text-white/30 text-xs mt-0.5">{job.period}</p>
              </div>
              <ul className="space-y-2">
                {job.points.map(pt => (
                  <li key={pt} className="font-inter text-white/60 text-sm leading-relaxed flex gap-2">
                    <span className="text-mystic-pink/60 mt-1.5">•</span>
                    <span>{pt}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Education + Skills */}
        <div className="grid md:grid-cols-2 gap-8">
          <div
            className={`glass-effect rounded-2xl p-8 space-y-6 ${hasEnteredView ? 'animate-fade-in-up' : ''}`}
            style={{ animationDelay: '0.45s', opacity: hasEnteredView ? undefined : 0 }}
          >
            <div className="flex items-center gap-3">
              <GraduationCap className="w-5 h-5 text-sunset-purple" strokeWidth={1.5} />
              <h3 className="font-display font-bold text-xl text-white">Education</h3>
            </div>
            <div className="space-y-5">
              {education.map(ed => (
                <div key={ed.degree}>
                  <p className="font-display font-semibold text-white text-sm">{ed.degree}</p>
                  <p className="font-inter text-white/50 text-xs mt-0.5">{ed.school}</p>
                  <p className="font-inter text-white/30 text-xs mt-0.5">{ed.period}</p>
                  {ed.detail && (
                    <p className="font-inter text-white/40 text-xs mt-1 italic">{ed.detail}</p>
                  )}
                </div>
              ))}
            </div>
          </div>

          <div
            className={`glass-effect rounded-2xl p-8 space-y-6 ${hasEnteredView ? 'animate-fade-in-up' : ''}`}
            style={{ animationDelay: '0.6s', opacity: hasEnteredView ? undefined : 0 }}
          >
            <h3 className="font-display font-bold text-xl text-white">Skills</h3>
            <div className="space-y-4">
              {skillGroups.map(group => (
                <div key={group.label}>
                  <p className="font-inter text-white/40 text-xs tracking-widest uppercase mb-2">
                    {group.label}
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {group.skills.map(skill => (
                      <span
                        key={skill}
                        className="font-inter text-xs text-white/60 border border-white/10 rounded-full px-3 py-1"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
