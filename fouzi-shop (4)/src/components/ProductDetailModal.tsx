import React, { useState, useEffect } from 'react';
import { 
  X, 
  Plus, 
  Minus, 
  ShoppingBag, 
  Box, 
  Check, 
  Sparkles, 
  Info, 
  ShieldCheck, 
  Truck, 
  Tag 
} from 'lucide-react';
import { Product, OrderUnitType } from '../types';
import { formatDZD } from '../utils/helpers';

interface ProductDetailModalProps {
  product: Product | null;
  isOpen: boolean;
  onClose: () => void;
  onAddToCart: (product: Product, unitType: OrderUnitType, quantity: number) => void;
  currentCartQuantity?: number;
}

export const ProductDetailModal: React.FC<ProductDetailModalProps> = ({
  product,
  isOpen,
  onClose,
  onAddToCart,
}) => {
  const [unitType, setUnitType] = useState<OrderUnitType>('carton');
  const [quantity, setQuantity] = useState<number>(1);

  useEffect(() => {
    if (product) {
      setUnitType('carton');
      setQuantity(1);
    }
  }, [product]);

  if (!isOpen || !product) return null;

  const isOutOfStock = product.availability === 'out_of_stock';
  const unitPrice = unitType === 'carton' ? product.priceCarton : product.priceUnit;
  const totalPrice = unitPrice * quantity;

  const handleIncrement = () => setQuantity((prev) => prev + 1);
  const handleDecrement = () => {
    if (quantity > 1) {
      setQuantity((prev) => prev - 1);
    }
  };

  const handleAdd = () => {
    onAddToCart(product, unitType, quantity);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-stone-950/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4">
      <div 
        className="relative bg-white w-full max-w-lg rounded-3xl shadow-2xl border border-stone-200 overflow-hidden text-right animate-in fade-in zoom-in-95 duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-3 left-3 z-20 w-9 h-9 bg-white/90 hover:bg-white text-stone-700 hover:text-stone-950 rounded-full shadow-md flex items-center justify-center transition-all cursor-pointer"
          aria-label="إغلاق"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Modal Image Header */}
        <div className="relative aspect-video sm:aspect-16/10 w-full bg-stone-100 overflow-hidden">
          <img
            src={product.image}
            alt={product.name}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent"></div>
          
          <div className="absolute bottom-3 right-3 left-3 flex items-end justify-between text-white">
            <div className="bg-stone-900/80 backdrop-blur-md px-3 py-1 rounded-xl text-xs font-mono border border-white/20">
              SKU: {product.sku}
            </div>
            {product.origin && (
              <span className="bg-amber-600/90 text-white text-xs font-bold px-3 py-1 rounded-xl shadow-xs">
                {product.origin}
              </span>
            )}
          </div>
        </div>

        {/* Modal Body Content */}
        <div className="p-4 sm:p-5 flex flex-col gap-4 max-h-[70vh] overflow-y-auto">
          {/* Header Info */}
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="text-xs font-bold text-amber-700 bg-amber-50 px-2 py-0.5 rounded-md border border-amber-200">
                {product.brand}
              </span>
              <span className="text-xs text-stone-500 font-medium">
                • {product.weight}
              </span>
            </div>
            <h2 className="text-lg sm:text-xl font-black text-stone-900 leading-snug">
              {product.name}
            </h2>
          </div>

          {/* Description */}
          <div className="bg-stone-50 rounded-2xl p-3.5 border border-stone-200/80 text-xs sm:text-sm text-stone-700 leading-relaxed">
            <p>{product.description}</p>
          </div>

          {/* Wholesale Packaging Breakdown */}
          <div className="grid grid-cols-2 gap-2 text-xs">
            <div className="p-2.5 bg-amber-50/70 border border-amber-200/70 rounded-xl flex items-center gap-2">
              <Box className="w-4 h-4 text-amber-700 shrink-0" />
              <div>
                <span className="text-stone-500 block text-[11px]">مواصفات التعبئة:</span>
                <strong className="text-stone-900 font-bold">{product.cartonPieces} قطعة في الكرتونة</strong>
              </div>
            </div>
            <div className="p-2.5 bg-emerald-50/70 border border-emerald-200/70 rounded-xl flex items-center gap-2">
              <Truck className="w-4 h-4 text-emerald-700 shrink-0" />
              <div>
                <span className="text-stone-500 block text-[11px]">المخزون المتوفر:</span>
                <strong className="text-stone-900 font-bold">{product.stockCartons} كرتونة جاهزة</strong>
              </div>
            </div>
          </div>

          {/* Unit Type Selection (Carton vs Single Units) */}
          <div>
            <label className="block text-xs font-bold text-stone-700 mb-1.5">
              اختر نوع التعبئة المطلوب:
            </label>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setUnitType('carton')}
                className={`p-3 rounded-xl border text-right transition-all cursor-pointer ${
                  unitType === 'carton'
                    ? 'bg-amber-500/15 border-amber-500 text-amber-950 shadow-xs'
                    : 'bg-white border-stone-200 text-stone-600 hover:bg-stone-50'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-bold text-xs sm:text-sm">طلب بالكرتونة (مستحسن)</span>
                  {unitType === 'carton' && <Check className="w-4 h-4 text-amber-600" />}
                </div>
                <div className="mt-1 flex items-baseline justify-between">
                  <span className="text-[11px] text-stone-500">تحتوي {product.cartonPieces} قطعة</span>
                  <span className="font-black text-xs text-amber-900">{formatDZD(product.priceCarton)}</span>
                </div>
              </button>

              <button
                type="button"
                onClick={() => setUnitType('unit')}
                className={`p-3 rounded-xl border text-right transition-all cursor-pointer ${
                  unitType === 'unit'
                    ? 'bg-amber-500/15 border-amber-500 text-amber-950 shadow-xs'
                    : 'bg-white border-stone-200 text-stone-600 hover:bg-stone-50'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-bold text-xs sm:text-sm">طلب بالقطع الفردية</span>
                  {unitType === 'unit' && <Check className="w-4 h-4 text-amber-600" />}
                </div>
                <div className="mt-1 flex items-baseline justify-between">
                  <span className="text-[11px] text-stone-500">سعر الحبة الواحدة</span>
                  <span className="font-black text-xs text-amber-900">{formatDZD(product.priceUnit)}</span>
                </div>
              </button>
            </div>
          </div>

          {/* Quantity Selector & Total Preview */}
          <div className="flex items-center justify-between gap-4 p-3 bg-stone-100/80 rounded-2xl border border-stone-200">
            <div>
              <span className="block text-[11px] text-stone-500 font-bold">الكمية المطلوبة:</span>
              <div className="flex items-center gap-3 mt-1">
                <button
                  type="button"
                  onClick={handleDecrement}
                  disabled={quantity <= 1}
                  className="w-8 h-8 rounded-lg bg-white border border-stone-200 flex items-center justify-center text-stone-700 hover:bg-stone-50 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer shadow-xs"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="font-black text-base text-stone-900 w-8 text-center">
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={handleIncrement}
                  className="w-8 h-8 rounded-lg bg-white border border-stone-200 flex items-center justify-center text-stone-700 hover:bg-stone-50 cursor-pointer shadow-xs"
                >
                  <Plus className="w-4 h-4" />
                </button>
                <span className="text-xs font-semibold text-stone-600 mr-1">
                  {unitType === 'carton' ? 'كرتونة' : 'قطعة'}
                </span>
              </div>
            </div>

            <div className="text-left">
              <span className="block text-[11px] text-stone-500 font-medium">المجموع للسلعة:</span>
              <span className="text-base sm:text-lg font-black text-amber-950 font-sans">
                {formatDZD(totalPrice)}
              </span>
            </div>
          </div>
        </div>

        {/* Modal Footer Actions */}
        <div className="p-4 bg-stone-50 border-t border-stone-200 flex items-center gap-2.5">
          <button
            type="button"
            onClick={onClose}
            className="py-3 px-4 rounded-xl border border-stone-300 bg-white text-stone-700 font-bold text-xs sm:text-sm hover:bg-stone-100 transition-colors cursor-pointer"
          >
            إلغاء
          </button>

          {isOutOfStock ? (
            <button
              disabled
              className="flex-1 py-3 px-4 rounded-xl bg-stone-200 text-stone-400 font-bold text-xs sm:text-sm cursor-not-allowed"
            >
              غير متوفر في المخزن حالياً
            </button>
          ) : (
            <button
              type="button"
              onClick={handleAdd}
              className="flex-1 py-3 px-4 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-black text-xs sm:text-sm shadow-md hover:shadow-lg flex items-center justify-center gap-2 transition-all cursor-pointer active:scale-98"
            >
              <ShoppingBag className="w-4 h-4" />
              <span>أضف إلى السلة ({formatDZD(totalPrice)})</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
