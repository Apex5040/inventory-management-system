import React, { useState, useEffect } from 'react';
import { dashboardAPI } from '../services/api';

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    dashboardAPI.getStats()
      .then(res => setStats(res.data))
      .catch(() => setError('Failed to load dashboard stats'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="loading"><div className="spinner" /></div>;

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Dashboard</h1>
          <p>Overview of your inventory and orders</p>
        </div>
      </div>

      {error && <div className="alert alert-error">⚠ {error}</div>}

      {stats && (
        <>
          <div className="stats-grid">
            <div className="stat-card">
              <div className="stat-icon blue">
                <svg width="20" height="20" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10" />
                </svg>
              </div>
              <div className="stat-info">
                <p>Total Products</p>
                <h3>{stats.total_products}</h3>
              </div>
            </div>

            <div className="stat-card">
              <div className="stat-icon green">
                <svg width="20" height="20" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
              </div>
              <div className="stat-info">
                <p>Total Customers</p>
                <h3>{stats.total_customers}</h3>
              </div>
            </div>

            <div className="stat-card">
              <div className="stat-icon amber">
                <svg width="20" height="20" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                </svg>
              </div>
              <div className="stat-info">
                <p>Total Orders</p>
                <h3>{stats.total_orders}</h3>
              </div>
            </div>

            <div className="stat-card">
              <div className="stat-icon red">
                <svg width="20" height="20" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z" />
                </svg>
              </div>
              <div className="stat-info">
                <p>Low Stock Items</p>
                <h3>{stats.low_stock_products.length}</h3>
              </div>
            </div>
          </div>

          {stats.low_stock_products.length > 0 && (
            <div className="card">
              <div className="card-header">
                <h3>⚠ Low Stock Alert</h3>
                <span className="badge badge-red">{stats.low_stock_products.length} items</span>
              </div>
              <div className="table-container">
                <table>
                  <thead>
                    <tr>
                      <th>Product</th>
                      <th>SKU</th>
                      <th>Price</th>
                      <th>Stock</th>
                    </tr>
                  </thead>
                  <tbody>
                    {stats.low_stock_products.map(p => (
                      <tr key={p.id}>
                        <td>{p.name}</td>
                        <td><code>{p.sku}</code></td>
                        <td>₹{p.price.toFixed(2)}</td>
                        <td>
                          <span className={`badge ${p.quantity === 0 ? 'badge-red' : 'badge-amber'}`}>
                            {p.quantity === 0 ? 'Out of Stock' : `${p.quantity} left`}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {stats.low_stock_products.length === 0 && (
            <div className="card">
              <div className="card-body empty-state">
                <svg fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <p>All products are well stocked.</p>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
