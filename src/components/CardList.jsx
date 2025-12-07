import React, { useState, useEffect } from 'react'
import { BASE_URL } from '../config';
import Card from './Card'
import Button from './Button'
import Search from './Search'

const CardList = () => {
  // page size
  const limit = 10;

  const [offset, setOffset] = useState(0);
  
  const [products, setProducts] = useState([]);
  
  const [loading, setLoading] = useState(false);
 
  const [filter, setFilter] = useState('');

  const fetchProducts = async (opts = {}) => {
    try {
      setLoading(true);
      const { offset = 0, limit = 10, filter = '' } = opts;
      
      const params = new URLSearchParams();
      params.set('offset', offset);
      params.set('limit', limit);
      if (filter) params.set('filter', filter);

      const res = await fetch(`${BASE_URL}/products?${params.toString()}`);
      if (!res.ok) throw new Error('Failed to fetch products');
      const data = await res.json();

      
      setProducts(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error('fetchProducts error', err);
      setProducts([]);
    } finally {
      setLoading(false);
    }
  };

  
  useEffect(() => {
    fetchProducts({ offset, limit, filter });
  }, [offset, filter]);

  const handlePrevious = () => {
    setOffset((prev) => Math.max(0, prev - limit));
  }

  const handleNext = () => {
    setOffset((prev) => prev + limit);
  }

  const handleSearch = (tagQuery) => {
    setFilter(tagQuery || '');
    setOffset(0);
  }

  return (
    <div className="cf pa2">
      <Search handleSearch={handleSearch}/>
      <div className="mt2 mb2">
        {loading && <div className="pa3">Loading...</div>}
        {!loading && products && products.length === 0 && (
          <div className="pa3">No products found.</div>
        )}
        {!loading && products && products.map((product) => (
          
          <Card key={product._id ?? product.id} {...product} />
        ))}
      </div>

      <div className="flex items-center justify-center pa4">
        <Button text="Previous" handleClick={handlePrevious} />
        <Button text="Next" handleClick={handleNext} />
      </div>
    </div>
  )
}

export default CardList;
