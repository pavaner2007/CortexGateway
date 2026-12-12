import { lazy, Suspense } from 'react'
import LandingNavbar from '../components/landing/LandingNavbar'
import HeroSection from '../components/landing/HeroSection'

const ProblemSolutionSection = lazy(
  () => import('../components/landing/ProblemSolutionSection'),
)
const FeatureGridSection = lazy(() => import('../components/landing/FeatureGridSection'))
const PipelineSection = lazy(() => import('../components/landing/PipelineSection'))
const StatsSection = lazy(() => import('../components/landing/StatsSection'))
const CodeSnippetSection = lazy(() => import('../components/landing/CodeSnippetSection'))
const FinalCtaFooter = lazy(() => import('../components/landing/FinalCtaFooter'))

function SectionFallback() {
  return <div className="py-16" aria-hidden="true" />
}

export default function Landing() {
  return (
    <div className="relative min-h-screen bg-canvas text-fg overflow-x-hidden">
      {/* Background texture + ambient glows */}
      <div className="pointer-events-none fixed inset-0 bg-grid-surface opacity-75" aria-hidden="true" />
      <div
        className="pointer-events-none fixed -top-56 left-1/3 w-[44rem] h-[44rem] rounded-full blur-3xl opacity-80"
        style={{ background: 'radial-gradient(circle, var(--glow-indigo), transparent 70%)' }}
        aria-hidden="true"
      />
      <div
        className="pointer-events-none fixed top-1/3 -right-40 w-[34rem] h-[34rem] rounded-full blur-3xl opacity-75"
        style={{ background: 'radial-gradient(circle, var(--glow-cyan), transparent 70%)' }}
        aria-hidden="true"
      />

      <div className="relative z-10">
        <LandingNavbar />
        <main>
          <HeroSection />
          <Suspense fallback={<SectionFallback />}>
            <ProblemSolutionSection />
            <FeatureGridSection />
            <PipelineSection />
            <StatsSection />
            <CodeSnippetSection />
            <FinalCtaFooter />
          </Suspense>
        </main>
      </div>
    </div>
  )
}
