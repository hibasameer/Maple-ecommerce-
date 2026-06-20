import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { money } from '../utils/format.js';

export default function Cart() {
  const { items, setQuantity, remove, clear, subtotal } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();

  if (items.length === 0) {
    return (
      <div className="card p-12 text-center space-y-4">
        <div className="text-5xl">🛒</div>
        <h1 className="text-2xl font-extrabold">Your cart is empty</h1>
        <p className="text-slate-400">Find something you love.</p>
        <Link to="/" className="btn btn-primary inline-flex">
          Start shopping
        </Link>
      </div>
    );
  }

  const goCheckout = () => {
    navigate(user ? '/checkout' : '/login', user ? undefined : { state: { from: '/checkout' } });
  };

  return (
    <div className="grid lg:grid-cols-3 gap-6">
      <div className="lg:col-span-2 space-y-3">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-extrabold tracking-tight">Cart</h1>
          <button onClick={clear} className="text-sm text-slate-400 hover:text-red-500">
            Clear cart
          </button>
        </div>

        {items.map((i) => (
          <div key={i.product} className="card p-4 flex items-center gap-4">
            <Link to={`/product/${i.product}`} className="w-20 h-20 rounded-2xl overflow-hidden bg-slate-50 shrink-0">
              <img src={i.image} alt={i.name} className="w-full h-full object-cover" />
            </Link>
            <div className="flex-1 min-w-0">
              <Link to={`/product/${i.product}`} className="font-bold hover:text-indigo-600 line-clamp-1">
                {i.name}
              </Link>
              <div className="text-slate-400 text-sm">{money(i.price)} each</div>
            </div>
            <div className="flex items-center card px-2">
              <button className="px-2.5 py-1.5 text-slate-500" onClick={() => setQuantity(i.product, i.quantity - 1)}>
                −
              </button>
              <span className="w-8 text-center font-semibold text-sm">{i.quantity}</span>
              <button className="px-2.5 py-1.5 text-slate-500" onClick={() => setQuantity(i.product, i.quantity + 1)}>
                +
              </button>
            </div>
            <div className="w-20 text-right font-bold">{money(i.price * i.quantity)}</div>
            <button onClick={() => remove(i.product)} className="text-slate-300 hover:text-red-500 text-xl px-1">
              ×
            </button>
          </div>
        ))}
      </div>

      {/* Summary */}
      <aside className="card p-6 h-fit space-y-4 sticky top-20">
        <h2 className="font-extrabold text-lg">Order summary</h2>
        <div className="flex justify-between text-sm">
          <span className="text-slate-500">Subtotal</span>
          <span className="font-semibold">{money(subtotal)}</span>
        </div>
        <div className="flex justify-between text-sm">
          <span className="text-slate-500">Shipping</span>
          <span className="text-slate-400">{subtotal >= 2000 ? 'Free' : 'Calculated at checkout'}</span>
        </div>
        <div className="flex justify-between text-sm">
          <span className="text-slate-500">GST (5%)</span>
          <span className="text-slate-400">Calculated at checkout</span>
        </div>
        <div className="border-t border-slate-100 pt-4 flex justify-between items-baseline">
          <span className="font-bold">Total</span>
          <span className="text-2xl font-extrabold">{money(subtotal)}+</span>
        </div>
        <button onClick={goCheckout} className="btn btn-primary w-full">
          Checkout
        </button>
        <p className="text-xs text-center text-slate-400">Final total confirmed on the next step.</p>
      </aside>
    </div>
  );
}
