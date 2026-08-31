import React from 'react';
import { Store, Search, ShoppingBag, Package, Info, Building2, ShieldCheck } from 'lucide-react';
import { formatDZD } from '../utils/helpers';

export type ActiveTab = 'catalog' | 'search' | 'orders' | 'info' | 'admin';

interface BottomNavProps {
  activeTab: ActiveTab;
  onSelectTab: (tab: ActiveTab) => void;
  onOpenCart: () => void;
  cartCount: number;
  cartTotal: number;
  ordersCount: number;
  isAdminLoggedIn?: boolean;
}

export const BottomNav: React.FC<BottomNavProps> = ({
  activeTab,
  onSelectTab,
  onOpenCart,
  cartCount,
  cartTotal,
  ordersCount,
  isAdminLoggedIn = false,
}) => {
  return (
    <nav className="fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-stone-200 shadow-lg">
      <div className="max-w-lg mx-auto px-2 py-1.5 flex items-center justify-around">
        {/* Tab 1: Catalog */}
        <button
          onClick={() => onSelectTab('catalog')}
          className={`flex flex-col items-center justify-center py-1 px-2 rounded-xl transition-all cursor-pointer ${
            activeTab === 'catalog'
              ? 'text-amber-700 font-bold'
              : 'text-stone-500 hover:text-stone-800'
          }`}
        >
          <Store className={`w-5 h-5 mb-0.5 ${activeTab === 'catalog' ? 'stroke-[2.5]' : ''}`} />
          <span className="text-[10px] sm:text-[11px] leading-tight">المعرض</span>
        </button>

        {/* Tab 2: Search */}
        <button
          onClick={() => onSelectTab('search')}
          className={`flex flex-col items-center justify-center py-1 px-2 rounded-xl transition-all cursor-pointer ${
            activeTab === 'search'
              ? 'text-amber-700 font-bold'
              : 'text-stone-500 hover:text-stone-800'
          }`}
        >
          <Search className={`w-5 h-5 mb-0.5 ${activeTab === 'search' ? 'stroke-[2.5]' : ''}`} />
          <span className="text-[10px] sm:text-[11px] leading-tight">البحث</span>
        </button>

        {/* Center Prominent Cart Button */}
        <button
          onClick={onOpenCart}
          className="relative -top-3 bg-gradient-to-tr from-amber-600 to-amber-500 hover:from-amber-700 hover:to-amber-600 text-white p-3 rounded-2xl shadow-lg shadow-amber-600/30 flex flex-col items-center justify-center transition-transform active:scale-95 cursor-pointer border-2 border-white"
          aria-label="سلة التسوق"
        >
          <div className="relative">
            <ShoppingBag className="w-5 h-5" />
            {cartCount > 0 && (
              <span className="absolute -top-2 -right-2 bg-emerald-500 text-white text-[10px] font-black w-4 h-4 rounded-full flex items-center justify-center shadow-xs border border-white">
                {cartCount > 99 ? '99+' : cartCount}
              </span>
            )}
          </div>
          <span className="text-[9px] font-bold mt-0.5">
            {cartTotal > 0 ? formatDZD(cartTotal) : 'السلة'}
          </span>
        </button>

        {/* Tab 3: My Orders */}
        <button
          onClick={() => onSelectTab('orders')}
          className={`relative flex flex-col items-center justify-center py-1 px-2 rounded-xl transition-all cursor-pointer ${
            activeTab === 'orders'
              ? 'text-amber-700 font-bold'
              : 'text-stone-500 hover:text-stone-800'
          }`}
        >
          <div className="relative">
            <Package className={`w-5 h-5 mb-0.5 ${activeTab === 'orders' ? 'stroke-[2.5]' : ''}`} />
            {ordersCount > 0 && (
              <span className="absolute -top-1 -right-1.5 bg-amber-600 text-white text-[9px] font-bold w-3.5 h-3.5 rounded-full flex items-center justify-center">
                {ordersCount}
              </span>
            )}
          </div>
          <span className="text-[10px] sm:text-[11px] leading-tight">طلباتي</span>
        </button>

        {/* Tab 4: Admin (if logged in) or Info */}
        {isAdminLoggedIn ? (
          <button
            onClick={() => onSelectTab('admin')}
            className={`flex flex-col items-center justify-center py-1 px-2 rounded-xl transition-all cursor-pointer ${
              activeTab === 'admin'
                ? 'text-emerald-700 font-bold'
                : 'text-stone-600 hover:text-stone-900'
            }`}
          >
            <div className="relative">
              <ShieldCheck className={`w-5 h-5 mb-0.5 text-emerald-600 ${activeTab === 'admin' ? 'stroke-[2.5]' : ''}`} />
              <span className="absolute -top-1 -right-1 w-2 h-2 rounded-full bg-emerald-500"></span>
            </div>
            <span className="text-[10px] sm:text-[11px] leading-tight text-emerald-800 font-bold">المدير</span>
          </button>
        ) : (
          <button
            onClick={() => onSelectTab('info')}
            className={`flex flex-col items-center justify-center py-1 px-2 rounded-xl transition-all cursor-pointer ${
              activeTab === 'info'
                ? 'text-amber-700 font-bold'
                : 'text-stone-500 hover:text-stone-800'
            }`}
          >
            <Building2 className={`w-5 h-5 mb-0.5 ${activeTab === 'info' ? 'stroke-[2.5]' : ''}`} />
            <span className="text-[10px] sm:text-[11px] leading-tight">المخزن</span>
          </button>
        )}
      </div>
    </nav>
  );
};
