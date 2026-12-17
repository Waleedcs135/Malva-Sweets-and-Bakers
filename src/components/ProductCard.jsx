import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useCart } from '../context/useCart';
import './ProductCard.css';

const ProductCard = ({ product, headingLevel = 'h3' }) => {
  const { addToCart } = useCart();
  const [isAdded, setIsAdded] = useState(false);
  const addedTimerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (addedTimerRef.current) {
        clearTimeout(addedTimerRef.current);
      }
    };
  }, []);

  const handleAddToCart = () => {
    addToCart(product);
    setIsAdded(true);
    if (addedTimerRef.current) {
      clearTimeout(addedTimerRef.current);
    }
    addedTimerRef.current = setTimeout(() => {
      setIsAdded(false);
    }, 1200);
  };

  const Heading = headingLevel;
  const productUrl = `/product/${product.id}`;

  return (
    <article className="product-card">
      <div className="product-img-wrapper">
        <Link
          to={productUrl}
          className="product-image-link"
          aria-label={`View ${product.name}`}
        >
          <img
            src={product.image}
            alt={product.name}
            className="product-image"
            loading="lazy"
          />
        </Link>
        <div className="product-overlay">
          <button
            type="button"
            className={`add-to-cart-btn ${isAdded ? 'added' : ''}`}
            onClick={handleAddToCart}
          >
            {isAdded ? '✓ Added' : 'Add to Cart'}
            <span className="visually-hidden"> — {product.name}</span>
          </button>
        </div>
      </div>
      <div className="product-info">
        <Heading className="product-name">
          <Link to={productUrl}>{product.name}</Link>
        </Heading>
        <p className="product-price">{product.price}</p>
      </div>
    </article>
  );
};

export default ProductCard;
