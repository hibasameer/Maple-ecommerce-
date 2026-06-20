import { Link } from 'react-router-dom';
import { money } from '../utils/format.js';
import { useCart } from '../context/CartContext.jsx';
import Rating from './Rating.jsx';

export default function ProductCard({ product }) {
  const { add } = useCart();
  const out = product.countInStock <= 0;

  return (
    <div className="card overflow-hidden flex flex-col group">
      <Link to={`/product/${product._id}`} className="relative block aspect-square overflow-hidden bg-slate-50">
        <img
          src={product.images?.[0]}
          alt={product.name}
          loading="lazy"
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        {out && (
          <span className="absolute top-3 left-3 badge bg-slate-900/80 text-white">Out of stock</span>
        )}
        <span className="absolute top-3 right-3 badge bg-white/90 text-slate-600">{product.category}</span>
      </Link>

      <div className="p-4 flex flex-col gap-2 flex-1">
        <Link to={`/product/${product._id}`} className="font-bold leading-tight hover:text-indigo-600 line-clamp-2">
          {product.name}
        </Link>
        <Rating value={product.rating} count={product.numReviews} />
        <div className="mt-auto flex items-center justify-between pt-2">
          <span className="text-lg font-extrabold">{money(product.price)}</span>
          <button
            onClick={() => add(product)}
            disabled={out}
            className="btn btn-primary !py-2 !px-4 text-sm"
          >
            Add
          </button>
        </div>
      </div>
    </div>
  );
}
