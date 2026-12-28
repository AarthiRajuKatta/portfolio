import Hero from './sections/hero/Hero';
import Navbar from './Navbar';
import SocialDock from './SocialDock';
import AboutMe from './sections/aboutme/AboutMe';
import Philosophy from './sections/philosophy/Philosophy';
import TechnicalExpertise from './sections/expertise/TechnicalExpertise';
import Journey from './sections/journey/Journey';
import ConnectSection from './sections/connect/ConnectSection';
import Projects from './sections/projects/Projects';
import CaseStudies from './sections/caseStudies/CaseStudies';
import './landing.css';

function Landing() {
  return (
    <main className="landing" id="top">
      <Navbar />
      <SocialDock />
      <Hero />
      <AboutMe />
      <Philosophy />
      <Projects />
      <CaseStudies />
      <TechnicalExpertise />
      <Journey />
      <ConnectSection />
    </main>
  );
}

export default Landing;
