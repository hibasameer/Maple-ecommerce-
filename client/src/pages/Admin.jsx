import { useEffect, useState } from 'react';
import { api } from '../api/client.js';
import { money, formatDate } from '../utils/format.js';
import { StatusBadge } from './Orders.jsx';
import Spinner from '../components/Spinner.jsx';

const TABS = ['Dashboard', 'Products', 'Orders'];
const STATUSES = ['pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled'];

export default function Admin() {
  const [tab, setTab] = useState('Dashboard');

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <h1 className="text-2xl font-extrabold tracking-tight">Admin</h1>
        <div className="flex gap-1 card p-1">
          {TABS.map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`px-4 py-2 rounded-xl text-sm font-semibold transition ${
                tab === t ? 'bg-indigo-500 text-white' : 'text-slate-500 hover:bg-slate-100'
              }`}
            >
              {t}
            </button>
          ))}
        </div>
      </div>

      {tab === 'Dashboard' && <Dashboard />}
      {tab === 'Products' && <Products />}
      {tab === 'Orders' && <AdminOrders />}
    </div>
  );
}

function Dashboard() {
  const [stats, setStats] = useState(null);
  useEffect(() => {
    api.get('/admin/stats').then(setStats).catch(() => setStats(null));
  }, []);

  if (!stats) return <Spinner label="Loading stats…" />;

  const cards = [
    { label: 'Revenue (paid)', value: money(stats.revenue), icon: '💰' },
    { label: 'Orders', value: stats.orders, icon: '🧾' },
    { label: 'Products', value: stats.products, icon: '📦' },
    { label: 'Users', value: stats.users, icon: '👤' },
  ];

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
      {cards.map((c) => (
        <div key={c.label} className="card p-6">
          <div className="text-2xl mb-2">{c.icon}</div>
          <div className="text-2xl font-extrabold">{c.value}</div>
          <div className="text-sm text-slate-400">{c.label}</div>
        </div>
      ))}
    </div>
  );
}

const EMPTY_PRODUCT = {
  name: '', description: '', price: '', category: '', brand: '', countInStock: '', images: '',
};

function Products() {
  const [products, setProducts] = useState(null);
  const [editing, setEditing] = useState(null); // null | EMPTY_PRODUCT-shaped object
  const [error, setError] = useState(null);

  const load = () =>
    api.get('/products?limit=50&sort=newest').then((d) => setProducts(d.items)).catch(() => setProducts([]));
  useEffect(() => { load(); }, []);

  const startCreate = () => setEditing({ ...EMPTY_PRODUCT });
  const startEdit = (p) =>
    setEditing({ ...p, images: (p.images || []).join(', ') });

  const save = async (e) => {
    e.preventDefault();
    setError(null);
    const payload = {
      name: editing.name,
      description: editing.description,
      price: Number(editing.price),
      category: editing.category,
      brand: editing.brand || 'Generic',
      countInStock: Number(editing.countInStock) || 0,
      images: String(editing.images).split(',').map((s) => s.trim()).filter(Boolean),
    };
    try {
      if (editing._id) await api.put(`/admin/products/${editing._id}`, payload);
      else await api.post('/admin/products', payload);
      setEditing(null);
      load();
    } catch (err) {
      setError(err.message);
    }
  };

  const remove = async (p) => {
    if (!confirm(`Remove "${p.name}"?`)) return;
    await api.del(`/admin/products/${p._id}`);
    load();
  };

  if (!products) return <Spinner />;

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <p className="text-sm text-slate-400">{products.length} active products</p>
        <button onClick={startCreate} className="btn btn-primary !py-2 !px-4 text-sm">+ Add product</button>
      </div>

      <div className="card divide-y divide-slate-100">
        {products.map((p) => (
          <div key={p._id} className="p-3 flex items-center gap-3">
            <img src={p.images?.[0]} alt="" className="w-12 h-12 rounded-xl object-cover bg-slate-100" />
            <div className="flex-1 min-w-0">
              <div className="font-semibold line-clamp-1">{p.name}</div>
              <div className="text-xs text-slate-400">{p.category} · {money(p.price)} · stock {p.countInStock}</div>
            </div>
            <button onClick={() => startEdit(p)} className="btn btn-ghost !py-1.5 !px-3 text-xs">Edit</button>
            <button onClick={() => remove(p)} className="text-slate-300 hover:text-red-500 px-2 text-lg">×</button>
          </div>
        ))}
      </div>

      {editing && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center p-4 z-30" onClick={() => setEditing(null)}>
          <form onClick={(e) => e.stopPropagation()} onSubmit={save} className="card p-6 w-full max-w-lg space-y-3 max-h-[90vh] overflow-y-auto">
            <h2 className="font-extrabold text-lg">{editing._id ? 'Edit product' : 'New product'}</h2>
            <input className="field" placeholder="Name" required value={editing.name}
              onChange={(e) => setEditing({ ...editing, name: e.target.value })} />
            <textarea className="field" placeholder="Description" rows={3} value={editing.description}
              onChange={(e) => setEditing({ ...editing, description: e.target.value })} />
            <div className="grid grid-cols-2 gap-3">
              <input className="field" type="number" step="0.01" placeholder="Price" required value={editing.price}
                onChange={(e) => setEditing({ ...editing, price: e.target.value })} />
              <input className="field" type="number" placeholder="Stock" value={editing.countInStock}
                onChange={(e) => setEditing({ ...editing, countInStock: e.target.value })} />
              <input className="field" placeholder="Category" required value={editing.category}
                onChange={(e) => setEditing({ ...editing, category: e.target.value })} />
              <input className="field" placeholder="Brand" value={editing.brand}
                onChange={(e) => setEditing({ ...editing, brand: e.target.value })} />
            </div>
            <input className="field" placeholder="Image URLs (comma separated)" value={editing.images}
              onChange={(e) => setEditing({ ...editing, images: e.target.value })} />
            {error && <p className="text-sm text-red-500 bg-red-50 rounded-xl p-3">{error}</p>}
            <div className="flex gap-2 pt-1">
              <button type="button" onClick={() => setEditing(null)} className="btn btn-ghost flex-1">Cancel</button>
              <button type="submit" className="btn btn-primary flex-1">Save</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

function AdminOrders() {
  const [orders, setOrders] = useState(null);

  const load = () => api.get('/admin/orders').then((d) => setOrders(d.orders)).catch(() => setOrders([]));
  useEffect(() => { load(); }, []);

  const setStatus = async (id, status) => {
    await api.patch(`/admin/orders/${id}/status`, { status });
    load();
  };

  if (!orders) return <Spinner />;
  if (orders.length === 0) return <div className="card p-12 text-center text-slate-400">No orders yet.</div>;

  return (
    <div className="card divide-y divide-slate-100">
      {orders.map((o) => (
        <div key={o._id} className="p-4 flex items-center gap-4 flex-wrap">
          <div className="flex-1 min-w-0">
            <div className="font-bold">#{o._id.slice(-6).toUpperCase()}</div>
            <div className="text-xs text-slate-400">
              {o.user?.name || 'User'} · {o.user?.email} · {formatDate(o.createdAt)}
            </div>
          </div>
          <div className="font-extrabold">{money(o.totalPrice)}</div>
          <StatusBadge status={o.status} />
          <select
            className="field !py-2 !w-auto text-sm"
            value={o.status}
            onChange={(e) => setStatus(o._id, e.target.value)}
          >
            {STATUSES.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
        </div>
      ))}
    </div>
  );
}
