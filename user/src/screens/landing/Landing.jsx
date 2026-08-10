import Hero from './sections/hero/Hero';
import SocialDock from './SocialDock';
import './landing.css';

function Landing() {
  return (
    <main className="landing">
      <Hero />
      <SocialDock />
    </main>
  );
}

export default Landing;
