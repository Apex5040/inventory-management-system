import React, { useState, useEffect } from 'react';
import { orderAPI, customerAPI, productAPI } from '../services/api';

export default function Orders() {
  const [orders, setOrders] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [viewOrder, setViewOrder] = useState(null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Order form state
  const [selectedCustomer, setSelectedCustomer] = useState('');
  const [orderItems, setOrderItems] = useState([{ product_id: '', quantity: 1 }]);
  const [formError, setFormError] = useState('');

  const load = () => {
    setLoading(true);
    Promise.all([orderAPI.getAll(), customerAPI.getAll(), productAPI.getAll()])
      .then(([ordersRes, customersRes, productsRes]) => {
        setOrders(ordersRes.data);
        setCustomers(customersRes.data);
        setProducts(productsRes.data);
      })
      .catch(() => setError('Failed to load data'))
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const openCreate = () => {
    setSelectedCustomer('');
    setOrderItems([{ product_id: '', quantity: 1 }]);
    setFormError('');
    setShowCreate(true);
  };

  const updateItem = (index, field, value) => {
    setOrderItems(items => items.map((item, i) =>
      i === index ? { ...item, [field]: value } : item
    ));
  };

  const addItem = () => setOrderItems(items => [...items, { product_id: '', quantity: 1 }]);

  const removeItem = (index) => {
    if (orderItems.length === 1) return;
    setOrderItems(items => items.filter((_, i) => i !== index));
  };

  const calcPreviewTotal = () => {
    return orderItems.reduce((sum, item) => {
      const product = products.find(p => p.id === parseInt(item.product_id));
      if (!product || !item.quantity) return sum;
      return sum + (product.price * parseInt(item.quantity || 0));
    }, 0);
  };

  const handleCreateOrder = async () => {
    if (!selectedCustomer) { setFormError('Please select a customer.'); return; }
    for (const item of orderItems) {
      if (!item.product_id) { setFormError('Please select a product for each item.'); return; }
      if (!item.quantity || parseInt(item.quantity) <= 0) { setFormError('Quantity must be at least 1.'); return; }
    }

    setSubmitting(true);
    setFormError('');
    try {
      await orderAPI.create({
        customer_id: parseInt(selectedCustomer),
        items: orderItems.map(i => ({ product_id: parseInt(i.product_id), quantity: parseInt(i.quantity) }))
      });
      setSuccess('Order created successfully.');
      setShowCreate(false);
      load();
    } catch (err) {
      setFormError(err.response?.data?.detail || 'Failed to create order.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Cancel this order? Stock will be restored.')) return;
    try {
      await orderAPI.delete(id);
      setSuccess('Order cancelled and stock restored.');
      load();
    } catch {
      setError('Failed to cancel order.');
    }
  };

  const handleViewDetails = async (orderId) => {
    try {
      const res = await orderAPI.getById(orderId);
      setViewOrder(res.data);
    } catch {
      setError('Failed to load order details.');
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Orders</h1>
          <p>Create and track customer orders</p>
        </div>
        <button className="btn btn-primary" onClick={openCreate}>+ New Order</button>
      </div>

      {error && <div className="alert alert-error">⚠ {error}</div>}
      {success && <div className="alert alert-success">✓ {success}</div>}

      <div className="card">
        {loading ? (
          <div className="loading"><div className="spinner" /></div>
        ) : orders.length === 0 ? (
          <div className="empty-state">
            <svg fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" /></svg>
            <p>No orders yet. Click "New Order" to create one.</p>
          </div>
        ) : (
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>Order #</th>
                  <th>Customer</th>
                  <th>Items</th>
                  <th>Total</th>
                  <th>Status</th>
                  <th>Date</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {orders.map(o => (
                  <tr key={o.id}>
                    <td style={{ fontWeight: 600 }}>#{o.id}</td>
                    <td>{o.customer?.full_name || `Customer #${o.customer_id}`}</td>
                    <td>{o.items?.length || 0} item(s)</td>
                    <td style={{ fontWeight: 600 }}>₹{o.total_amount.toFixed(2)}</td>
                    <td><span className="badge badge-blue">{o.status}</span></td>
                    <td style={{ color: 'var(--text-muted)' }}>{new Date(o.created_at).toLocaleDateString()}</td>
                    <td>
                      <div style={{ display: 'flex', gap: 6 }}>
                        <button className="btn btn-secondary btn-sm" onClick={() => handleViewDetails(o.id)}>View</button>
                        <button className="btn btn-danger btn-sm" onClick={() => handleDelete(o.id)}>Cancel</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Create Order Modal */}
      {showCreate && (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setShowCreate(false)}>
          <div className="modal" style={{ maxWidth: 600 }}>
            <div className="modal-header">
              <h2>Create New Order</h2>
              <button className="close-btn" onClick={() => setShowCreate(false)}>×</button>
            </div>
            <div className="modal-body">
              {formError && <div className="alert alert-error">⚠ {formError}</div>}

              <div className="form-group" style={{ marginBottom: 20 }}>
                <label>Customer *</label>
                <select value={selectedCustomer} onChange={e => setSelectedCustomer(e.target.value)}>
                  <option value="">Select a customer…</option>
                  {customers.map(c => (
                    <option key={c.id} value={c.id}>{c.full_name} — {c.email}</option>
                  ))}
                </select>
              </div>

              <label style={{ display: 'block', marginBottom: 8, fontSize: 12, fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.4px' }}>
                Order Items *
              </label>

              <div className="order-items-list">
                {orderItems.map((item, index) => (
                  <div key={index} className="order-item-row">
                    <select value={item.product_id} onChange={e => updateItem(index, 'product_id', e.target.value)}>
                      <option value="">Select product…</option>
                      {products.map(p => (
                        <option key={p.id} value={p.id}>
                          {p.name} (₹{p.price} · {p.quantity} in stock)
                        </option>
                      ))}
                    </select>
                    <input
                      type="number" min="1" value={item.quantity}
                      onChange={e => updateItem(index, 'quantity', e.target.value)}
                      placeholder="Qty"
                    />
                    <button className="remove-item-btn" onClick={() => removeItem(index)} title="Remove item">×</button>
                  </div>
                ))}
              </div>

              <button className="add-item-btn" onClick={addItem}>+ Add Another Item</button>

              {calcPreviewTotal() > 0 && (
                <div style={{ marginTop: 16, padding: '12px 16px', background: 'var(--primary-light)', borderRadius: 8, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontWeight: 500, color: 'var(--primary)' }}>Estimated Total</span>
                  <span style={{ fontWeight: 700, fontSize: 18, color: 'var(--primary)' }}>₹{calcPreviewTotal().toFixed(2)}</span>
                </div>
              )}
            </div>
            <div className="modal-footer">
              <button className="btn btn-secondary" onClick={() => setShowCreate(false)}>Cancel</button>
              <button className="btn btn-primary" onClick={handleCreateOrder} disabled={submitting}>
                {submitting ? 'Placing Order…' : 'Place Order'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* View Order Detail Modal */}
      {viewOrder && (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setViewOrder(null)}>
          <div className="modal" style={{ maxWidth: 560 }}>
            <div className="modal-header">
              <h2>Order #{viewOrder.id}</h2>
              <button className="close-btn" onClick={() => setViewOrder(null)}>×</button>
            </div>
            <div className="modal-body">
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 20 }}>
                <div>
                  <p style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.4px', marginBottom: 4 }}>Customer</p>
                  <p style={{ fontWeight: 500 }}>{viewOrder.customer?.full_name}</p>
                  <p style={{ color: 'var(--text-muted)', fontSize: 13 }}>{viewOrder.customer?.email}</p>
                </div>
                <div>
                  <p style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.4px', marginBottom: 4 }}>Order Info</p>
                  <p style={{ fontWeight: 500 }}><span className="badge badge-blue">{viewOrder.status}</span></p>
                  <p style={{ color: 'var(--text-muted)', fontSize: 13 }}>{new Date(viewOrder.created_at).toLocaleString()}</p>
                </div>
              </div>

              <p style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.4px', marginBottom: 10 }}>Items Ordered</p>
              <div style={{ border: '1px solid var(--border)', borderRadius: 8, overflow: 'hidden' }}>
                <table>
                  <thead>
                    <tr>
                      <th>Product</th>
                      <th>Qty</th>
                      <th>Unit Price</th>
                      <th>Subtotal</th>
                    </tr>
                  </thead>
                  <tbody>
                    {viewOrder.items.map(item => (
                      <tr key={item.id}>
                        <td>{item.product?.name || `Product #${item.product_id}`}</td>
                        <td>{item.quantity}</td>
                        <td>₹{item.unit_price.toFixed(2)}</td>
                        <td style={{ fontWeight: 600 }}>₹{(item.quantity * item.unit_price).toFixed(2)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div style={{ marginTop: 16, display: 'flex', justifyContent: 'flex-end' }}>
                <div style={{ textAlign: 'right' }}>
                  <p style={{ fontSize: 12, color: 'var(--text-muted)' }}>Total Amount</p>
                  <p style={{ fontSize: 22, fontWeight: 700, color: 'var(--primary)' }}>₹{viewOrder.total_amount.toFixed(2)}</p>
                </div>
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-secondary" onClick={() => setViewOrder(null)}>Close</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
