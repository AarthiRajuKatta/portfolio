import './hero.css';
import portrait from './my_photo.png';

function Hero() {
  return (
    <section className="hero" aria-label="Hero">
      <div className="hero__glow" aria-hidden="true" />

      <div className="hero__stage">
        <div className="hero__portrait">
          <img
            src={portrait}
            alt="Aarthi Raju"
            className="hero__portrait-img"
            draggable="false"
          />
        </div>

        <h1 className="hero__title" aria-label="Aarthi Raju">
          <span className="hero__word">Aarthi</span>
          <span className="hero__word">Raju</span>
        </h1>
      </div>
    </section>
  );
}

export default Hero;
