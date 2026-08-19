import Hero from './sections/hero/Hero';
import AboutMe from './sections/aboutme/AboutMe';
import Philosophy from './sections/philosophy/Philosophy';
import Projects from './sections/projects/Projects';
import CaseStudies from './sections/caseStudies/CaseStudies';
import SocialDock from './SocialDock';
import './landing.css';

function Landing() {
  return (
    <main className="landing">
      <Hero />
      <AboutMe />
      <Philosophy />
      <Projects />
      <CaseStudies />
      <SocialDock />
    </main>
  );
}

export default Landing;
