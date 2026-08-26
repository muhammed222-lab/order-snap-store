import React from 'react';
import { Link } from 'react-router-dom';
import { Package, Lock } from 'lucide-react';

const Footer = () => (
  <footer className="border-t border-gray-100 bg-white">
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10">
      <div className="flex flex-col sm:flex-row justify-between gap-8">

        {/* Brand */}
        <div>
          <img src="/image.png" alt="Marketing for a Minimart Store" className="h-10 object-contain mb-3" />
          <p className="text-sm text-gray-500 max-w-xs">
            Your campus store for stationery, electronics, snacks and essentials.
          </p>
        </div>

        {/* Links */}
        <div className="grid grid-cols-2 gap-8 text-sm">
          <div>
            <p className="font-medium text-gray-900 mb-3">Store</p>
            <ul className="space-y-2 text-gray-500">
              <li><Link to="/" className="hover:text-gray-900 transition-colors">Products</Link></li>
              <li>
                <Link to="/track-order" className="hover:text-gray-900 transition-colors flex items-center gap-1.5">
                  <Package className="w-3.5 h-3.5" /> Track order
                </Link>
              </li>
            </ul>
          </div>
          <div>
            <p className="font-medium text-gray-900 mb-3">Info</p>
            <ul className="space-y-2 text-gray-500">
              <li><a href="#" className="hover:text-gray-900 transition-colors">About</a></li>
              <li><a href="#" className="hover:text-gray-900 transition-colors">Contact</a></li>
              <li>
                <Link to="/admin" className="hover:text-gray-900 transition-colors flex items-center gap-1.5">
                  <Lock className="w-3.5 h-3.5" /> Admin
                </Link>
              </li>
            </ul>
          </div>
        </div>
      </div>

      <div className="mt-8 pt-6 border-t border-gray-100 flex flex-col sm:flex-row justify-between items-center gap-2">
        <p className="text-xs text-gray-400">© {new Date().getFullYear()} Marketing for a Minimart Store. All rights reserved.</p>
        <p className="text-xs text-gray-400">v2.0.0</p>
      </div>
    </div>
  </footer>
);

export default Footer;
