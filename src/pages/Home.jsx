import { useEffect } from 'react';
import Hero from '../components/Hero';
import Categories from '../components/Categories';
import Featured from '../components/Featured';
import Gifting from '../components/Gifting';
import Tradition from '../components/Tradition';
import './Home.css';

const Home = () => {
  useEffect(() => {
    document.title = 'Malva Sweets & Bakers — Classic Baking Tradition';
  }, []);

  return (
    <div className="home-page">
      <Hero />
      <Categories />
      <Featured />
      <Gifting />
      <Tradition />
    </div>
  );
};

export default Home;
