import React, { useState, useRef, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShoppingCart, Search, X, ChevronDown, LogOut, Package, User } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

interface HeaderProps {
  onCartClick: () => void;
  cartItemCount: number;
  onSearchChange?: (q: string) => void;
}

const Header = ({ onCartClick, cartItemCount, onSearchChange }: HeaderProps) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const handleSearch = (v: string) => {
    setSearch(v);
    onSearchChange?.(v);
  };

  const handleLogout = async () => {
    await logout();
    setMenuOpen(false);
  };

  return (
    <header className="sticky top-0 z-50 bg-white border-b border-gray-100">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center gap-4">

        {/* Logo */}
        <Link to="/" className="flex-shrink-0">
          <img src="/image.png" alt="Marketing for a Minimart Store" className="h-9 w-auto object-contain" />
        </Link>

        {/* Search */}
        <div className="flex-1 max-w-md hidden sm:block relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
          <input
            type="text"
            value={search}
            onChange={e => handleSearch(e.target.value)}
            placeholder="Search products"
            className="w-full h-9 pl-9 pr-8 rounded-full bg-gray-100 border border-transparent
                       text-sm placeholder:text-gray-400 text-gray-900
                       focus:outline-none focus:bg-white focus:border-gray-300 transition-all"
          />
          {search && (
            <button onClick={() => handleSearch('')} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* Right */}
        <div className="flex items-center gap-1 ml-auto sm:ml-0">
          <Link
            to="/track-order"
            className="hidden md:flex items-center gap-1.5 px-3 h-9 rounded-full text-sm text-gray-600
                       hover:bg-gray-100 transition-colors"
          >
            <Package className="w-4 h-4" />
            Track order
          </Link>

          {/* User */}
          {user ? (
            <div className="relative" ref={menuRef}>
              <button
                onClick={() => setMenuOpen(v => !v)}
                className="flex items-center gap-2 px-2 h-9 rounded-full hover:bg-gray-100 transition-colors"
              >
                <div className="w-7 h-7 rounded-full bg-blue-100 flex items-center justify-center overflow-hidden">
                  {user.profileImage
                    ? <img src={user.profileImage} alt="" className="w-full h-full object-cover" />
                    : <span className="text-blue-600 text-xs font-semibold">{user.name?.[0]?.toUpperCase()}</span>
                  }
                </div>
                <span className="hidden md:block text-sm text-gray-700 max-w-[120px] truncate">{user.name}</span>
                <ChevronDown className="w-3.5 h-3.5 text-gray-400" />
              </button>

              {menuOpen && (
                <div className="absolute right-0 top-11 w-48 bg-white rounded-xl shadow-lg border border-gray-100 py-1.5 fade-up">
                  <div className="px-3 py-2 border-b border-gray-100 mb-1">
                    <p className="text-xs font-semibold text-gray-900 truncate">{user.name}</p>
                    <p className="text-xs text-gray-400 truncate">{user.phone || user.email}</p>
                  </div>
                  <Link
                    to="/track-order"
                    onClick={() => setMenuOpen(false)}
                    className="flex items-center gap-2 px-3 py-2 text-sm text-gray-700 hover:bg-gray-50 transition-colors"
                  >
                    <Package className="w-4 h-4 text-gray-400" /> Track order
                  </Link>
                  <button
                    onClick={handleLogout}
                    className="w-full flex items-center gap-2 px-3 py-2 text-sm text-red-600 hover:bg-red-50 transition-colors"
                  >
                    <LogOut className="w-4 h-4" /> Sign out
                  </button>
                </div>
              )}
            </div>
          ) : (
            <Link
              to="/signin"
              className="flex items-center gap-1.5 px-3 h-9 rounded-full text-sm text-gray-600
                         hover:bg-gray-100 transition-colors"
            >
              <User className="w-4 h-4" />
              <span className="hidden sm:inline">Sign in</span>
            </Link>
          )}

          {/* Cart */}
          <button
            onClick={onCartClick}
            className="relative flex items-center justify-center w-9 h-9 rounded-full hover:bg-gray-100 transition-colors"
            aria-label={`Cart (${cartItemCount})`}
          >
            <ShoppingCart className="w-5 h-5 text-gray-700" />
            {cartItemCount > 0 && (
              <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1
                               bg-blue-600 text-white text-[10px] font-bold rounded-full
                               flex items-center justify-center">
                {cartItemCount > 9 ? '9+' : cartItemCount}
              </span>
            )}
          </button>
        </div>
      </div>

      {/* Mobile search */}
      <div className="sm:hidden px-4 pb-3">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
          <input
            type="text"
            value={search}
            onChange={e => handleSearch(e.target.value)}
            placeholder="Search products"
            className="w-full h-9 pl-9 pr-8 rounded-full bg-gray-100 text-sm placeholder:text-gray-400
                       focus:outline-none focus:bg-white focus:border focus:border-gray-300 transition-all"
          />
          {search && (
            <button onClick={() => handleSearch('')} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400">
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>
    </header>
  );
};

export default Header;
