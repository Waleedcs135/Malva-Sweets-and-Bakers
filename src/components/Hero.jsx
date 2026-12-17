import { Link } from 'react-router-dom';
import './Hero.css';

const Hero = () => {
  return (
    <section className="hero">
      <div
        className="hero-bg"
        aria-hidden="true"
        style={{ backgroundImage: 'url(/images/hero-tea-cake.webp)' }}
      ></div>
      <div className="hero-content">
        <p className="hero-subtitle animate-fade-in">Signature</p>
        <h1 className="hero-title animate-fade-in">Plain Tea Cake</h1>
        <p className="hero-desc animate-fade-in">
          Perfectly moist and light, our signature tea cake is the perfect companion for your afternoon tea.
        </p>
        <div className="hero-actions animate-fade-in">
          <Link to="/menu" className="btn-primary">Order Now</Link>
        </div>
      </div>
    </section>
  );
};

export default Hero;
