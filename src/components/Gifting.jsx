import { Link } from 'react-router-dom';
import { giftingCategories } from '../data/mockData';
import './Gifting.css';

const Gifting = () => {
  return (
    <section className="section gifting-section" id="gifting">
      <div className="container">
        <h2 className="section-title">Gifting</h2>
        <div className="gifting-intro">
          <p>
            Our gifting collection is thoughtfully crafted to bring joy and a smile to your face. Whether it&apos;s a birthday, anniversary, or your special day, a gift from Malva Sweets &amp; Bakers is a wonderful way to express your care for your loved one.
          </p>
        </div>

        <ul className="gifting-grid">
          {giftingCategories.map((cat) => (
            <li key={cat.id}>
              <Link
                to={`/category/${cat.slug || cat.id}`}
                className="gifting-card animate-fade-in"
              >
                <div className="gifting-img">
                  <img
                    src={cat.image}
                    alt=""
                    className="gifting-img-el"
                    loading="lazy"
                  />
                </div>
                <h3>{cat.name}</h3>
              </Link>
            </li>
          ))}
        </ul>

        <div className="gifting-cta-row">
          <Link to="/gifting" className="btn-outline gifting-cta">
            Explore All Gifting
          </Link>
        </div>
      </div>
    </section>
  );
};

export default Gifting;
