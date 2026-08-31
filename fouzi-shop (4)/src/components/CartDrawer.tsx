import React from 'react';
import { 
  X, 
  Trash2, 
  Plus, 
  Minus, 
  ShoppingBag, 
  ArrowLeft, 
  Box, 
  AlertCircle, 
  CheckCircle2, 
  Sparkles 
} from 'lucide-react';
import { CartItem, WarehouseConfig } from '../types';
import { formatDZD } from '../utils/helpers';

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  items: CartItem[];
  onUpdateQuantity: (productId: string, unitType: 'carton' | 'unit', newQuantity: number) => void;
  onRemoveItem: (productId: string, unitType: 'carton' | 'unit') => void;
  onClearCart: () => void;
  onProceedToCheckout: () => void;
  warehouseConfig: WarehouseConfig;
}

export const CartDrawer: React.FC<CartDrawerProps> = ({
  isOpen,
  onClose,
  items,
  onUpdateQuantity,
  onRemoveItem,
  onClearCart,
  onProceedToCheckout,
  warehouseConfig,
}) => {
  if (!isOpen) return null;

  const totalItemsCount = items.reduce((acc, item) => acc + item.quantity, 0);
  const subtotal = items.reduce((acc, item) => acc + item.totalPrice, 0);
  const minAmount = warehouseConfig.minOrderAmount;
  const isMinMet = subtotal >= minAmount;
  const minProgress = Math.min(100, Math.round((subtotal / minAmount) * 100));

  return (
    <div className="fixed inset-0 z-50 overflow-hidden bg-stone-950/60 backdrop-blur-xs flex justify-end">
      {/* Background overlay click to close */}
      <div className="absolute inset-0" onClick={onClose} />

      {/* Slide-in Drawer Container */}
      <div className="relative w-full max-w-md bg-white h-full shadow-2xl flex flex-col justify-between text-right z-10 animate-in slide-in-from-right duration-300">
        {/* Drawer Header */}
        <div className="p-4 border-b border-stone-200 bg-stone-50/90 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-amber-600 text-white flex items-center justify-center shadow-xs">
              <ShoppingBag className="w-4 h-4" />
            </div>
            <div>
              <h2 className="font-black text-stone-900 text-base">سلة طلبيات الجملة</h2>
              <p className="text-[11px] text-stone-500 font-medium">
                {totalItemsCount} عناصر مختارة • {items.length} أصناف
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {items.length > 0 && (
              <button
                onClick={onClearCart}
                className="text-stone-400 hover:text-rose-600 text-xs font-semibold px-2 py-1 rounded-lg hover:bg-rose-50 transition-colors cursor-pointer"
                title="تفريغ كل السلة"
              >
                تفريغ
              </button>
            )}
            <button
              onClick={onClose}
              className="p-1.5 rounded-lg text-stone-500 hover:text-stone-900 hover:bg-stone-200/80 transition-colors cursor-pointer"
              aria-label="إغلاق السلة"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Minimum Order Amount Progress Bar */}
        <div className="px-4 py-2.5 bg-amber-50/70 border-b border-amber-200/60 text-xs">
          <div className="flex items-center justify-between mb-1.5">
            <span className="font-bold text-stone-700 text-[11px]">
              الحد الأدنى لطلب الجملة: {formatDZD(minAmount)}
            </span>
            <span
              className={`font-black text-[11px] ${
                isMinMet ? 'text-emerald-700' : 'text-amber-800'
              }`}
            >
              {isMinMet ? '✓ تم بلوغ الحد الأدنى' : `متبقي ${formatDZD(Math.max(0, minAmount - subtotal))}`}
            </span>
          </div>
          <div className="w-full h-2 bg-stone-200 rounded-full overflow-hidden">
            <div
              className={`h-full transition-all duration-300 rounded-full ${
                isMinMet ? 'bg-emerald-500' : 'bg-amber-500'
              }`}
              style={{ width: `${minProgress}%` }}
            />
          </div>
        </div>

        {/* Cart Items List */}
        <div className="flex-1 overflow-y-auto p-4 divide-y divide-stone-100">
          {items.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center p-6 text-stone-400">
              <div className="w-16 h-16 rounded-full bg-stone-100 flex items-center justify-center mb-3">
                <ShoppingBag className="w-8 h-8 text-stone-300" />
              </div>
              <h3 className="font-bold text-stone-800 text-base mb-1">السلة فارغة حالياً</h3>
              <p className="text-xs text-stone-500 max-w-xs mb-4">
                تصفح المعرض وأضف السلع والكراتين التي تحتاجها في متجرك بكل سهولة.
              </p>
              <button
                onClick={onClose}
                className="px-4 py-2 bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold rounded-xl shadow-xs transition-colors cursor-pointer"
              >
                تصفح المعرض الآن
              </button>
            </div>
          ) : (
            <div className="flex flex-col gap-3 py-1">
              {items.map((item) => (
                <div
                  key={`${item.product.id}-${item.unitType}`}
                  className="bg-white p-3 rounded-2xl border border-stone-200/80 shadow-2xs flex gap-3 items-center"
                >
                  {/* Thumbnail */}
                  <img
                    src={item.product.image}
                    alt={item.product.name}
                    className="w-16 h-16 rounded-xl object-cover bg-stone-100 shrink-0 border border-stone-100"
                  />

                  {/* Details */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-1">
                      <h4 className="font-bold text-xs sm:text-sm text-stone-900 line-clamp-1">
                        {item.product.name}
                      </h4>
                      <button
                        onClick={() => onRemoveItem(item.product.id, item.unitType)}
                        className="text-stone-300 hover:text-rose-600 p-1 transition-colors cursor-pointer shrink-0"
                        title="حذف من السلة"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="flex items-center gap-1.5 mt-0.5">
                      <span className="text-[10px] font-mono text-stone-400 bg-stone-100 px-1.5 py-0.5 rounded">
                        {item.product.sku}
                      </span>
                      <span className="text-[11px] font-bold text-amber-800 bg-amber-50 px-2 py-0.5 rounded border border-amber-200/60">
                        {item.unitType === 'carton'
                          ? `كرتونة (${item.product.cartonPieces} قطعة)`
                          : 'قطعة فردية'}
                      </span>
                    </div>

                    {/* Quantity Stepper & Price */}
                    <div className="flex items-center justify-between mt-2 pt-1 border-t border-stone-100">
                      <div className="flex items-center gap-2 bg-stone-100 rounded-lg p-0.5">
                        <button
                          onClick={() =>
                            onUpdateQuantity(item.product.id, item.unitType, item.quantity - 1)
                          }
                          className="w-6 h-6 rounded-md bg-white border border-stone-200 flex items-center justify-center text-stone-700 hover:bg-stone-50 transition-colors cursor-pointer"
                          aria-label="إنقاص"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="font-bold text-xs text-stone-900 w-5 text-center">
                          {item.quantity}
                        </span>
                        <button
                          onClick={() =>
                            onUpdateQuantity(item.product.id, item.unitType, item.quantity + 1)
                          }
                          className="w-6 h-6 rounded-md bg-white border border-stone-200 flex items-center justify-center text-stone-700 hover:bg-stone-50 transition-colors cursor-pointer"
                          aria-label="زيادة"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>

                      <div className="text-left font-sans">
                        <span className="font-black text-xs sm:text-sm text-amber-950">
                          {formatDZD(item.totalPrice)}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Drawer Footer Summary */}
        {items.length > 0 && (
          <div className="p-4 bg-stone-50 border-t border-stone-200 flex flex-col gap-3">
            {/* Calculation summary */}
            <div className="flex flex-col gap-1.5 text-xs">
              <div className="flex items-center justify-between text-stone-600">
                <span>المجموع الفرعي للسلع ({totalItemsCount} عنصر):</span>
                <span className="font-bold text-stone-800">{formatDZD(subtotal)}</span>
              </div>
              <div className="flex items-center justify-between text-stone-600 text-[11px]">
                <span>مصاريف التوصيل:</span>
                <span className="font-bold text-emerald-700">مجاني كهدية لولايات الشرق 🎁</span>
              </div>
              <div className="flex items-center justify-between text-stone-900 font-black text-sm sm:text-base pt-2 border-t border-stone-200">
                <span>المجموع المبدئي:</span>
                <span className="text-amber-950 font-sans">{formatDZD(subtotal)}</span>
              </div>
            </div>

            {/* Checkout Action Button */}
            <button
              onClick={onProceedToCheckout}
              className="w-full py-3.5 px-4 bg-amber-600 hover:bg-amber-700 text-white font-black text-sm rounded-xl shadow-md hover:shadow-lg flex items-center justify-center gap-2 transition-all cursor-pointer active:scale-98"
            >
              <span>متابعة الطلب وإدخال البيانات</span>
              <ArrowLeft className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
