import Hero from './sections/hero/Hero';
import AboutMe from './sections/aboutme/AboutMe';
import Philosophy from './sections/philosophy/Philosophy';
import Projects from './sections/projects/Projects';
import SocialDock from './SocialDock';
import './landing.css';

function Landing() {
  return (
    <main className="landing">
      <Hero />
      <AboutMe />
      <Philosophy />
      <Projects />
      <SocialDock />
    </main>
  );
}

export default Landing;
