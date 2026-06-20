import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../api/client.js';
import { useCart } from '../context/CartContext.jsx';
import { money } from '../utils/format.js';

const TAX_RATE = 0.05; // 5% GST
const SHIPPING_FEE = 99;
const FREE_OVER = 2000;

export default function Checkout() {
  const { items, subtotal, clear } = useCart();
  const navigate = useNavigate();

  const [address, setAddress] = useState({
    line1: '',
    line2: '',
    city: '',
    state: '',
    postalCode: '',
    country: 'IN',
    phone: '',
  });
  const [paymentMethod, setPaymentMethod] = useState('cod');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);

  const shipping = subtotal >= FREE_OVER ? 0 : SHIPPING_FEE;
  const tax = Math.round(subtotal * TAX_RATE); // whole rupees, matches server
  const total = subtotal + tax + shipping;

  if (items.length === 0 && !submitting) {
    navigate('/cart', { replace: true });
    return null;
  }

  const placeOrder = async (e) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const { order } = await api.post('/orders', {
        items: items.map((i) => ({ product: i.product, quantity: i.quantity })),
        shippingAddress: address,
        paymentMethod,
      });
      clear();
      navigate(`/orders/${order._id}`, { state: { justPlaced: true } });
    } catch (err) {
      setError(err.message);
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={placeOrder} className="grid lg:grid-cols-3 gap-6">
      <div className="lg:col-span-2 space-y-6">
        <h1 className="text-2xl font-extrabold tracking-tight">Checkout</h1>

        <section className="card p-6 space-y-4">
          <h2 className="font-bold">Shipping address</h2>
          <div className="grid sm:grid-cols-2 gap-3">
            <input className="field sm:col-span-2" placeholder="Address line 1" required
              value={address.line1} onChange={(e) => setAddress({ ...address, line1: e.target.value })} />
            <input className="field sm:col-span-2" placeholder="Address line 2 (optional)"
              value={address.line2} onChange={(e) => setAddress({ ...address, line2: e.target.value })} />
            <input className="field" placeholder="City" required
              value={address.city} onChange={(e) => setAddress({ ...address, city: e.target.value })} />
            <input className="field" placeholder="State / Region"
              value={address.state} onChange={(e) => setAddress({ ...address, state: e.target.value })} />
            <input className="field" placeholder="Postal code" required
              value={address.postalCode} onChange={(e) => setAddress({ ...address, postalCode: e.target.value })} />
            <input className="field" placeholder="Phone"
              value={address.phone} onChange={(e) => setAddress({ ...address, phone: e.target.value })} />
          </div>
        </section>

        <section className="card p-6 space-y-3">
          <h2 className="font-bold">Payment method</h2>
          {[
            { value: 'cod', label: 'Cash on Delivery', hint: 'Pay when it arrives' },
            { value: 'stripe', label: 'Card (Stripe)', hint: 'Mock — wires live with an API key' },
            { value: 'razorpay', label: 'Razorpay', hint: 'Mock — wires live with an API key' },
          ].map((m) => (
            <label key={m.value} className={`flex items-center gap-3 p-3 rounded-2xl border cursor-pointer ${
              paymentMethod === m.value ? 'border-indigo-300 bg-indigo-50/50' : 'border-slate-200'
            }`}>
              <input type="radio" name="pay" value={m.value} checked={paymentMethod === m.value}
                onChange={() => setPaymentMethod(m.value)} className="accent-indigo-500" />
              <span className="font-semibold">{m.label}</span>
              <span className="text-xs text-slate-400 ml-auto">{m.hint}</span>
            </label>
          ))}
        </section>
      </div>

      {/* Summary */}
      <aside className="card p-6 h-fit space-y-3 sticky top-20">
        <h2 className="font-extrabold text-lg">Your order</h2>
        <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
          {items.map((i) => (
            <div key={i.product} className="flex justify-between text-sm gap-2">
              <span className="text-slate-500 line-clamp-1">{i.name} × {i.quantity}</span>
              <span className="font-semibold whitespace-nowrap">{money(i.price * i.quantity)}</span>
            </div>
          ))}
        </div>
        <div className="border-t border-slate-100 pt-3 space-y-2 text-sm">
          <Row label="Subtotal" value={money(subtotal)} />
          <Row label="Shipping" value={shipping === 0 ? 'Free' : money(shipping)} />
          <Row label="GST (5%)" value={money(tax)} />
        </div>
        <div className="border-t border-slate-100 pt-3 flex justify-between items-baseline">
          <span className="font-bold">Total</span>
          <span className="text-2xl font-extrabold">{money(total)}</span>
        </div>

        {error && <p className="text-sm text-red-500 bg-red-50 rounded-xl p-3">{error}</p>}

        <button type="submit" disabled={submitting} className="btn btn-primary w-full">
          {submitting ? 'Placing order…' : 'Place order'}
        </button>
      </aside>
    </form>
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
