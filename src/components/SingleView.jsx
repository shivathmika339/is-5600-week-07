import React, { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom';
import { BASE_URL } from '../config';
import AddToCart from './AddToCart';
import '../App.css';

export default function SingleView() {
  const { id } = useParams();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchProductById = async (productId) => {
    try {
      const res = await fetch(`${BASE_URL}/products/${productId}`);
      if (!res.ok) throw new Error('Failed to fetch product');
      const data = await res.json();
      return data;
    } catch (err) {
      console.error('fetchProductById error', err);
      return null;
    }
  };

  useEffect(() => {
    let mounted = true;
    const getProduct = async () => {
      setLoading(true);
      const data = await fetchProductById(id);
      if (mounted) setProduct(data);
      setLoading(false);
    }
    getProduct();
    return () => { mounted = false; }
  }, [id]);

  if (loading) return (<div className="pa3">Loading product...</div>);
  if (!product) return (<div className="pa3">Product not found.</div>);

 
  const pid = product._id ?? product.id ?? id;
  const user = product.user ?? {};
  const title = product.description ?? product.alt_description ?? product.title ?? 'Untitled';
  const imageUrl = (product.urls && product.urls.regular) || product.image || product.imageUrl || '';

  const style = imageUrl ? { backgroundImage: `url(${imageUrl})` } : {};

  return (
    <article className="bg-white center mw7 ba b--black-10 mv4">
      <div className="pv2 ph3">
        <div className="flex items-center">
          {user.profile_image?.medium && <img src={user.profile_image.medium} className="br-100 h3 w3 dib" alt={user.instagram_username || 'author'} />}
          <h1 className="ml3 f4">{user.first_name ?? user.name ?? ''} {user.last_name ?? ''}</h1>
        </div>
      </div>
      <div className="aspect-ratio aspect-ratio--4x3">
        <div className="aspect-ratio--object cover" style={style}></div>
      </div>
      <div className="pa3 flex justify-between">
        <div className="mw6">
          <h1 className="f6 ttu tracked">Product ID: {pid}</h1>
          <div className="link dim lh-title">{title}</div>
        </div>
        <div className="gray db pv2">&hearts;<span>{product.likes ?? product.like_count ?? 0}</span></div>
      </div>
      <div className="pa3 flex justify-end items-center">
        <span className="ma2 f4">${product.price ?? product.amount ?? 0}</span>
        <AddToCart product={product} />
      </div>
    </article>
  )
}
