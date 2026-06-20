import { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { api } from '../api/client.js';
import { money } from '../utils/format.js';
import { useCart } from '../context/CartContext.jsx';
import Rating from '../components/Rating.jsx';
import ProductCard from '../components/ProductCard.jsx';
import Spinner from '../components/Spinner.jsx';

export default function ProductDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { add } = useCart();
  const [state, setState] = useState({ loading: true, product: null, related: [], error: null });
  const [activeImg, setActiveImg] = useState(0);
  const [qty, setQty] = useState(1);

  useEffect(() => {
    setState({ loading: true, product: null, related: [], error: null });
    setActiveImg(0);
    setQty(1);
    api
      .get(`/products/${id}`)
      .then((d) => setState({ loading: false, product: d.product, related: d.related, error: null }))
      .catch((e) => setState({ loading: false, product: null, related: [], error: e.message }));
  }, [id]);

  if (state.loading) return <Spinner />;
  if (state.error)
    return (
      <div className="card p-12 text-center text-slate-500">
        {state.error}. <Link to="/" className="text-indigo-600 font-semibold">Back to shop</Link>
      </div>
    );

  const p = state.product;
  const out = p.countInStock <= 0;

  const buyNow = () => {
    add(p, qty);
    navigate('/cart');
  };

  return (
    <div className="space-y-12">
      <div className="grid md:grid-cols-2 gap-8">
        {/* Gallery */}
        <div className="space-y-3">
          <div className="card overflow-hidden aspect-square bg-slate-50">
            <img src={p.images?.[activeImg]} alt={p.name} className="w-full h-full object-cover" />
          </div>
          {p.images?.length > 1 && (
            <div className="flex gap-3">
              {p.images.map((src, i) => (
                <button
                  key={i}
                  onClick={() => setActiveImg(i)}
                  className={`w-20 h-20 rounded-2xl overflow-hidden border-2 ${
                    i === activeImg ? 'border-indigo-400' : 'border-transparent'
                  }`}
                >
                  <img src={src} alt="" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Info */}
        <div className="space-y-5">
          <div>
            <span className="badge bg-indigo-50 text-indigo-600 mb-3">{p.category}</span>
            <h1 className="text-3xl font-extrabold tracking-tight">{p.name}</h1>
            <p className="text-slate-400 text-sm mt-1">by {p.brand}</p>
          </div>

          <Rating value={p.rating} count={p.numReviews} size="text-base" />

          <div className="text-3xl font-extrabold">{money(p.price)}</div>

          <p className="text-slate-600 leading-relaxed">{p.description}</p>

          <div className="text-sm">
            {out ? (
              <span className="badge bg-red-50 text-red-600">Out of stock</span>
            ) : (
              <span className="badge bg-emerald-50 text-emerald-600">
                In stock — {p.countInStock} available
              </span>
            )}
          </div>

          {!out && (
            <div className="flex items-center gap-3">
              <div className="flex items-center card px-2">
                <button className="px-3 py-2 text-lg text-slate-500" onClick={() => setQty((q) => Math.max(1, q - 1))}>
                  −
                </button>
                <span className="w-8 text-center font-semibold">{qty}</span>
                <button
                  className="px-3 py-2 text-lg text-slate-500"
                  onClick={() => setQty((q) => Math.min(p.countInStock, q + 1))}
                >
                  +
                </button>
              </div>
              <button className="btn btn-ghost flex-1" onClick={() => add(p, qty)}>
                Add to cart
              </button>
              <button className="btn btn-primary flex-1" onClick={buyNow}>
                Buy now
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Related */}
      {state.related.length > 0 && (
        <section className="space-y-4">
          <h2 className="text-xl font-extrabold tracking-tight">You might also like</h2>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {state.related.map((r) => (
              <ProductCard key={r._id} product={r} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
