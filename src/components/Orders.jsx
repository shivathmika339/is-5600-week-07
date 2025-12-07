import React, { useEffect, useState } from 'react';
import { BASE_URL } from '../config';

const Orders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchOrders = async () => {
    try {
      setLoading(true);
      const res = await fetch(`${BASE_URL}/orders`);
      if (!res.ok) throw new Error('Failed to fetch orders');
      const data = await res.json();
      setOrders(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error('fetchOrders error', err);
      setOrders([]);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchOrders();
  }, []);

  if (loading) return <div className="pa3">Loading orders...</div>;

  return (
    <div className="center mw7 mv4">
      <div className="bg-white pa3">
        <h2 className="f2 mb2">Orders</h2>
        {orders.length === 0 && <div>No orders found.</div>}
        <ul>
          {orders.map((order) => (
            <li key={order._id ?? order.id} className="mb3 ba pa3">
              <div><strong>Order ID:</strong> {order._id ?? order.id}</div>
              <div><strong>Date:</strong> {order.date ?? order.createdAt ?? order.created_at}</div>
              <div><strong>Total:</strong> ${order.total ?? order.amount ?? 0}</div>
              <div><strong>Items:</strong></div>
              <ul>
                {(order.items ?? []).map((it) => (
                  <li key={it._id ?? it.id}>
                    {it.description ?? it.title ?? it.name} — qty: {it.quantity} — ${((it.price ?? 0) * (it.quantity ?? 0)).toFixed(2)}
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

export default Orders;
