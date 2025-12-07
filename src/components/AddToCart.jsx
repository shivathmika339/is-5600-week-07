import React from 'react';
import { useCart } from '../state/CartProvider';

export default function AddToCart({ product }) {
  const { addToCart } = useCart();

  const handleClick = () => {
    // ensure product has _id (CartProvider uses _id as the key)
    const normalized = { ...product, _id: product._id ?? product.id };
    addToCart(normalized);
  };

  return (
    <button
      className="f6 link dim br3 ba bw1 ph3 pv2 mb2 dib black"
      onClick={handleClick}
      type="button"
    >
      Add to Cart
    </button>
  );
}
