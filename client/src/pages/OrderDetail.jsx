import { useEffect, useState } from 'react';
import { useParams, useLocation, Link } from 'react-router-dom';
import { api } from '../api/client.js';
import { money, formatDate } from '../utils/format.js';
import { StatusBadge } from './Orders.jsx';
import Spinner from '../components/Spinner.jsx';

export default function OrderDetail() {
  const { id } = useParams();
  const location = useLocation();
  const justPlaced = location.state?.justPlaced;
  const [order, setOrder] = useState(null);
  const [error, setError] = useState(null);
  const [cancelling, setCancelling] = useState(false);

  const load = () => api.get(`/orders/${id}`).then((d) => setOrder(d.order)).catch((e) => setError(e.message));
  useEffect(() => { load(); }, [id]);

  if (error) return <div className="card p-12 text-center text-slate-500">{error}</div>;
  if (!order) return <Spinner />;

  const canCancel = !['shipped', 'delivered', 'cancelled'].includes(order.status);

  const cancel = async () => {
    setCancelling(true);
    try {
      const { order: updated } = await api.patch(`/orders/${id}/cancel`);
      setOrder(updated);
    } catch (e) {
      setError(e.message);
    } finally {
      setCancelling(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {justPlaced && (
        <div className="card p-5 bg-emerald-50 border-emerald-100 text-emerald-700 flex items-center gap-3">
          <span className="text-2xl">✅</span>
          <div>
            <div className="font-bold">Order placed!</div>
            <div className="text-sm">Thanks — we've received your order.</div>
          </div>
        </div>
      )}

      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <Link to="/orders" className="text-sm text-slate-400 hover:text-indigo-600">← All orders</Link>
          <h1 className="text-2xl font-extrabold tracking-tight">Order #{order._id.slice(-6).toUpperCase()}</h1>
          <p className="text-slate-400 text-sm">Placed {formatDate(order.createdAt)}</p>
        </div>
        <StatusBadge status={order.status} />
      </div>

      <div className="card divide-y divide-slate-100">
        {order.items.map((i) => (
          <div key={i.product} className="p-4 flex items-center gap-4">
            <img src={i.image} alt="" className="w-16 h-16 rounded-xl object-cover bg-slate-100" />
            <div className="flex-1">
              <div className="font-semibold line-clamp-1">{i.name}</div>
              <div className="text-sm text-slate-400">{money(i.price)} × {i.quantity}</div>
            </div>
            <div className="font-bold">{money(i.price * i.quantity)}</div>
          </div>
        ))}
      </div>

      <div className="grid sm:grid-cols-2 gap-4">
        <div className="card p-5 space-y-1 text-sm">
          <h2 className="font-bold mb-2">Shipping to</h2>
          <p>{order.shippingAddress?.line1}</p>
          {order.shippingAddress?.line2 && <p>{order.shippingAddress.line2}</p>}
          <p>{order.shippingAddress?.city}, {order.shippingAddress?.state} {order.shippingAddress?.postalCode}</p>
          <p>{order.shippingAddress?.country}</p>
          {order.shippingAddress?.phone && <p className="text-slate-400">{order.shippingAddress.phone}</p>}
        </div>
        <div className="card p-5 space-y-2 text-sm">
          <h2 className="font-bold mb-2">Payment & total</h2>
          <Row label="Method" value={order.paymentMethod.toUpperCase()} />
          <Row label="Payment" value={<span className="capitalize">{order.paymentStatus}</span>} />
          <Row label="Items" value={money(order.itemsPrice)} />
          <Row label="Shipping" value={order.shippingPrice === 0 ? 'Free' : money(order.shippingPrice)} />
          <Row label="Tax" value={money(order.taxPrice)} />
          <div className="border-t border-slate-100 pt-2 flex justify-between font-extrabold">
            <span>Total</span>
            <span>{money(order.totalPrice)}</span>
          </div>
        </div>
      </div>

      {canCancel && (
        <button onClick={cancel} disabled={cancelling} className="btn btn-ghost text-red-500">
          {cancelling ? 'Cancelling…' : 'Cancel order'}
        </button>
      )}
    </div>
  );
}

function Row({ label, value }) {
  return (
    <div className="flex justify-between">
      <span className="text-slate-500">{label}</span>
      <span className="font-semibold">{value}</span>
    </div>
  );
}
