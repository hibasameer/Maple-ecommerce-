import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { useCart } from '../context/CartContext.jsx';

export default function Navbar() {
  const { user, logout, isAdmin } = useAuth();
  const { count } = useCart();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <header className="sticky top-0 z-20 backdrop-blur bg-white/80 border-b border-slate-100">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        <Link to="/" className="flex items-center gap-2 font-extrabold text-xl tracking-tight">
          <span className="text-2xl">🛍️</span>
          <span className="bg-gradient-to-r from-indigo-600 to-purple-500 bg-clip-text text-transparent">
            Maple
          </span>
        </Link>

        <nav className="flex items-center gap-1 sm:gap-2 text-sm font-semibold text-slate-600">
          <NavLink to="/" className={({ isActive }) => `px-3 py-2 rounded-xl hover:bg-slate-100 ${isActive ? 'text-indigo-600' : ''}`}>
            Shop
          </NavLink>

          {isAdmin && (
            <NavLink to="/admin" className={({ isActive }) => `px-3 py-2 rounded-xl hover:bg-slate-100 ${isActive ? 'text-indigo-600' : ''}`}>
              Admin
            </NavLink>
          )}

          <Link to="/cart" className="relative px-3 py-2 rounded-xl hover:bg-slate-100">
            Cart
            {count > 0 && (
              <span className="absolute -top-1 -right-1 bg-indigo-500 text-white text-[10px] min-w-5 h-5 px-1 rounded-full flex items-center justify-center">
                {count}
              </span>
            )}
          </Link>

          {user ? (
            <div className="flex items-center gap-1 sm:gap-2 pl-1 sm:pl-2 ml-1 border-l border-slate-200">
              <NavLink to="/orders" className="px-3 py-2 rounded-xl hover:bg-slate-100 hidden sm:block">
                Orders
              </NavLink>
              <span className="hidden md:inline text-slate-400 px-1">Hi, {user.name.split(' ')[0]}</span>
              <button onClick={handleLogout} className="px-3 py-2 rounded-xl hover:bg-slate-100 text-slate-500">
                Logout
              </button>
            </div>
          ) : (
            <Link to="/login" className="btn btn-primary !py-2 !px-4 ml-1">
              Sign in
            </Link>
          )}
        </nav>
      </div>
    </header>
  );
}
