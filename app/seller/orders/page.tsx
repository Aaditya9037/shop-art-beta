'use client';

import { useState, useEffect } from 'react';

interface Order {
  id: number; 
  name: string;
  phone: string;
  email: string;
  address: string;
  additionalPhone: string;
  cart: any[];
  totalPrice: number;
  delivered: boolean;
  rejected: boolean; 
  createdAt: string; // Add createdAt to the interface
}

export default function OrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchOrders() {
      try {
        const res = await fetch('/api/orders');
        if (!res.ok) {
          throw new Error('Failed to fetch orders');
        }
        const data = await res.json();
        setOrders(data.filter((order: Order) => !order.delivered && !order.rejected));
      } catch (e: any) {
        setError(e.message);
      } finally {
        setLoading(false);
      }
    }

    fetchOrders();
  }, []);

  const handleMarkAsDelivered = async (orderId: number) => {
    try {
      const res = await fetch('/api/orders', {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ id: orderId, delivered: true }),
      });

      if (res.ok) {
        setOrders(orders.filter(order => order.id !== orderId));
      } else {
        throw new Error('Failed to mark order as delivered');
      }
    } catch (error) {
      alert('Error marking order as delivered.');
    }
  };

  const handleRejectOrder = async (orderId: number) => {
    try {
      const res = await fetch('/api/orders', {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ id: orderId, rejected: true }),
      });

      if (res.ok) {
        setOrders(orders.filter(order => order.id !== orderId));
      } else {
        throw new Error('Failed to reject order');
      }
    } catch (error) {
      alert('Error rejecting order.');
    }
  };

  if (loading) {
    return <div>Loading orders...</div>;
  }

  if (error) {
    return <div>Error: {error}</div>;
  }

  const activeOrders = orders.filter(order => !order.delivered && !order.rejected);

  return (
    <div className="container mt-5">
      <h2>All Orders</h2>
      {activeOrders.length === 0 ? (
        <p>No new orders found.</p>
      ) : (
        activeOrders.map((order) => (
          <div key={order.id} className="card mb-3">
            <div className="card-header">Order #{order.id + 1}</div>
            <div className="card-body">
              <h5 className="card-title">Customer Details</h5>
              <p><strong>Order Date:</strong> {new Date(order.createdAt).toLocaleString()}</p>
              <p><strong>Name:</strong> {order.name}</p>
              <p><strong>Phone:</strong> {order.phone}</p>
              {order.email && <p><strong>Email:</strong> {order.email}</p>}
              <p><strong>Address:</strong> {order.address}</p>
              {order.additionalPhone && <p><strong>Additional Phone:</strong> {order.additionalPhone}</p>}
              <hr />
              <h5 className="card-title">Order Items</h5>
              <ul className="list-group list-group-flush">
                {order.cart.map((item) => (
                  <li key={item.id} className="list-group-item d-flex justify-content-between">
                    <span>{item.name}</span>
                    <span>₹{item.price.toFixed(2)}</span>
                  </li>
                ))}
              </ul>
              <hr />
              <div className="d-flex justify-content-between align-items-center">
                <h5>Total: ₹{order.totalPrice.toFixed(2)}</h5>
                <div>
                  <button onClick={() => handleMarkAsDelivered(order.id)} className="btn btn-success me-2">Mark as Delivered</button>
                  <button onClick={() => handleRejectOrder(order.id)} className="btn btn-danger">Reject Order</button>
                </div>
              </div>
            </div>
          </div>
        ))
      )}
    </div>
  );
}
