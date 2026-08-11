import Hero from './sections/hero/Hero';
import AboutMe from './sections/aboutme/AboutMe';
import SocialDock from './SocialDock';
import './landing.css';

function Landing() {
  return (
    <main className="landing">
      <Hero />
      <AboutMe />
      <SocialDock />
    </main>
  );
}

export default Landing;
