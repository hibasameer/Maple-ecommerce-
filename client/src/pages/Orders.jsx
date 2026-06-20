import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api/client.js';
import { money, formatDate } from '../utils/format.js';
import Spinner from '../components/Spinner.jsx';

const STATUS_STYLES = {
  pending: 'bg-amber-50 text-amber-600',
  confirmed: 'bg-blue-50 text-blue-600',
  processing: 'bg-indigo-50 text-indigo-600',
  shipped: 'bg-purple-50 text-purple-600',
  delivered: 'bg-emerald-50 text-emerald-600',
  cancelled: 'bg-red-50 text-red-600',
};

export function StatusBadge({ status }) {
  return <span className={`badge ${STATUS_STYLES[status] || 'bg-slate-100 text-slate-600'}`}>{status}</span>;
}

export default function Orders() {
  const [orders, setOrders] = useState(null);

  useEffect(() => {
    api.get('/orders/mine').then((d) => setOrders(d.orders)).catch(() => setOrders([]));
  }, []);

  if (!orders) return <Spinner label="Loading your orders…" />;

  if (orders.length === 0) {
    return (
      <div className="card p-12 text-center space-y-3">
        <div className="text-5xl">📦</div>
        <h1 className="text-2xl font-extrabold">No orders yet</h1>
        <Link to="/" className="btn btn-primary inline-flex">Start shopping</Link>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-extrabold tracking-tight">Your orders</h1>
      {orders.map((o) => (
        <Link key={o._id} to={`/orders/${o._id}`} className="card p-5 flex items-center gap-4 hover:shadow-md transition">
          <div className="flex -space-x-3">
            {o.items.slice(0, 3).map((i, idx) => (
              <img key={idx} src={i.image} alt="" className="w-12 h-12 rounded-xl object-cover border-2 border-white bg-slate-100" />
            ))}
          </div>
          <div className="flex-1 min-w-0">
            <div className="font-bold">Order #{o._id.slice(-6).toUpperCase()}</div>
            <div className="text-sm text-slate-400">
              {formatDate(o.createdAt)} · {o.items.length} item{o.items.length !== 1 ? 's' : ''}
            </div>
          </div>
          <StatusBadge status={o.status} />
          <div className="font-extrabold w-24 text-right">{money(o.totalPrice)}</div>
        </Link>
      ))}
    </div>
  );
}
