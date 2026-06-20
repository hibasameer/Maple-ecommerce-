import { useEffect, useState } from 'react';
import { api } from '../api/client.js';
import ProductCard from '../components/ProductCard.jsx';
import Spinner from '../components/Spinner.jsx';

const SORTS = [
  { value: 'newest', label: 'Newest' },
  { value: 'price_asc', label: 'Price: Low to High' },
  { value: 'price_desc', label: 'Price: High to Low' },
  { value: 'rating', label: 'Top rated' },
];

export default function Home() {
  const [categories, setCategories] = useState([]);
  const [filters, setFilters] = useState({ search: '', category: '', sort: 'newest', page: 1 });
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  // Debounced search input mirrors filters.search.
  const [searchInput, setSearchInput] = useState('');
  useEffect(() => {
    const t = setTimeout(() => {
      setFilters((f) => ({ ...f, search: searchInput, page: 1 }));
    }, 350);
    return () => clearTimeout(t);
  }, [searchInput]);

  useEffect(() => {
    api.get('/products/categories').then((d) => setCategories(d.categories)).catch(() => {});
  }, []);

  useEffect(() => {
    setLoading(true);
    const params = new URLSearchParams();
    if (filters.search) params.set('search', filters.search);
    if (filters.category) params.set('category', filters.category);
    params.set('sort', filters.sort);
    params.set('page', filters.page);
    api
      .get(`/products?${params.toString()}`)
      .then(setData)
      .catch(() => setData({ items: [], pages: 0, total: 0 }))
      .finally(() => setLoading(false));
  }, [filters]);

  const update = (patch) => setFilters((f) => ({ ...f, ...patch, page: patch.page ?? 1 }));

  return (
    <div className="space-y-8">
      {/* Hero */}
      <section className="card p-8 sm:p-10 bg-gradient-to-br from-indigo-500 to-purple-600 text-white border-0">
        <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight mb-2">
          Everyday things, beautifully made.
        </h1>
        <p className="text-indigo-100 max-w-lg">
          Browse electronics, fashion, home and more. Free shipping on orders over ₹2,000.
        </p>
      </section>

      {/* Controls */}
      <div className="flex flex-col md:flex-row gap-3 md:items-center">
        <input
          className="field md:max-w-sm"
          placeholder="Search products…"
          value={searchInput}
          onChange={(e) => setSearchInput(e.target.value)}
        />
        <div className="flex gap-3 flex-1">
          <select className="field" value={filters.category} onChange={(e) => update({ category: e.target.value })}>
            <option value="">All categories</option>
            {categories.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
          <select className="field" value={filters.sort} onChange={(e) => update({ sort: e.target.value })}>
            {SORTS.map((s) => (
              <option key={s.value} value={s.value}>
                {s.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Grid */}
      {loading ? (
        <Spinner label="Loading products…" />
      ) : data?.items.length ? (
        <>
          <p className="text-sm text-slate-400">{data.total} product{data.total !== 1 ? 's' : ''}</p>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
            {data.items.map((p) => (
              <ProductCard key={p._id} product={p} />
            ))}
          </div>

          {data.pages > 1 && (
            <div className="flex justify-center items-center gap-2 pt-4">
              <button
                className="btn btn-ghost !py-2 !px-4"
                disabled={filters.page <= 1}
                onClick={() => update({ page: filters.page - 1 })}
              >
                Prev
              </button>
              <span className="text-sm text-slate-500 px-2">
                Page {data.page} of {data.pages}
              </span>
              <button
                className="btn btn-ghost !py-2 !px-4"
                disabled={filters.page >= data.pages}
                onClick={() => update({ page: filters.page + 1 })}
              >
                Next
              </button>
            </div>
          )}
        </>
      ) : (
        <div className="card p-12 text-center text-slate-400">
          No products match your search.
        </div>
      )}
    </div>
  );
}
