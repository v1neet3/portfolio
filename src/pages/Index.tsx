import { useState, useEffect } from 'react'
import CustomCursor from '../components/CustomCursor'
import LandingSection from '../components/LandingSection'
import VisionSection from '../components/VisionSection'
import PhilosophySection from '../components/PhilosophySection'
import ExperienceSection from '../components/ExperienceSection'
import ProjectsSection from '../components/ProjectsSection'
import ContactSection from '../components/ContactSection'

export default function Index() {
  const [isLoaded, setIsLoaded] = useState(false)
  const [showMainSite, setShowMainSite] = useState(false)

  useEffect(() => {
    document.body.style.cursor = 'none'
    const t = setTimeout(() => setIsLoaded(true), 1200)
    return () => {
      clearTimeout(t)
      document.body.style.cursor = ''
    }
  }, [])

  const handleEnter = () => {
    setShowMainSite(true)
    setTimeout(() => {
      document.getElementById('vision')?.scrollIntoView({ behavior: 'smooth' })
    }, 100)
  }

  return (
    <>
      <CustomCursor />

      {/* Loading screen */}
      {!isLoaded && (
        <div className="fixed inset-0 z-50 bg-[#08060f] flex items-center justify-center">
          <p className="font-display text-mystic-pink text-lg tracking-[0.4em] uppercase animate-pulse-slow">
            Loading...
          </p>
        </div>
      )}

      {/* Landing */}
      {isLoaded && !showMainSite && (
        <div className="animate-fade-in">
          <LandingSection onEnter={handleEnter} />
        </div>
      )}

      {/* Main site */}
      {showMainSite && (
        <main className="animate-fade-in">
          <section id="vision">
            <VisionSection />
          </section>
          <section id="philosophy">
            <PhilosophySection />
          </section>
          <section id="experience">
            <ExperienceSection />
          </section>
          <section id="projects">
            <ProjectsSection />
          </section>
          <section id="contact">
            <ContactSection />
          </section>
        </main>
      )}
    </>
  )
}
