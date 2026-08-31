import React, { useState } from 'react';
import { Plus, Minus, Check, ShoppingBag, Eye, Box, Tag, PackageCheck, Layers } from 'lucide-react';
import { Product, CartItem, OrderUnitType } from '../types';
import { formatDZD } from '../utils/helpers';

interface ProductCardProps {
  product: Product;
  cartItems?: CartItem[];
  onOpenDetail: (product: Product) => void;
  onAddToCart: (product: Product, unitType: OrderUnitType, quantity?: number) => void;
  onUpdateQuantity?: (productId: string, unitType: OrderUnitType, newQuantity: number) => void;
}

export const ProductCard: React.FC<ProductCardProps> = ({
  product,
  cartItems = [],
  onOpenDetail,
  onAddToCart,
  onUpdateQuantity,
}) => {
  const [selectedUnit, setSelectedUnit] = useState<OrderUnitType>('carton');
  const [qtyToAdd, setQtyToAdd] = useState<number>(1);

  const isOutOfStock = product.availability === 'out_of_stock';
  const isLowStock = product.availability === 'low_stock';

  // Find if either carton or piece is in cart
  const cartonCartItem = cartItems.find(
    (it) => it.product.id === product.id && it.unitType === 'carton'
  );
  const unitCartItem = cartItems.find(
    (it) => it.product.id === product.id && it.unitType === 'unit'
  );

  const activeCartItem = selectedUnit === 'carton' ? cartonCartItem : unitCartItem;

  // Availability badge config
  const getAvailabilityBadge = () => {
    if (isOutOfStock) {
      return (
        <span className="inline-flex items-center gap-1 text-[10px] sm:text-[11px] font-bold px-2 py-0.5 rounded-md bg-rose-50 text-rose-700 border border-rose-200">
          <span className="w-1.5 h-1.5 rounded-full bg-rose-500"></span>
          نفذت الكمية
        </span>
      );
    }
    if (isLowStock) {
      return (
        <span className="inline-flex items-center gap-1 text-[10px] sm:text-[11px] font-bold px-2 py-0.5 rounded-md bg-amber-50 text-amber-800 border border-amber-200">
          <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse"></span>
          محدودة ({product.stockCartons} كرتونة)
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 text-[10px] sm:text-[11px] font-bold px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-800 border border-emerald-200">
        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
        متوفر
      </span>
    );
  };

  const handleQuickAdd = () => {
    onAddToCart(product, selectedUnit, qtyToAdd);
    setQtyToAdd(1);
  };

  const handleStepQuantity = (delta: number) => {
    if (!activeCartItem) {
      setQtyToAdd((prev) => Math.max(1, prev + delta));
      return;
    }
    const newQty = activeCartItem.quantity + delta;
    if (onUpdateQuantity) {
      onUpdateQuantity(product.id, selectedUnit, newQty);
    } else {
      if (delta > 0) {
        onAddToCart(product, selectedUnit, 1);
      }
    }
  };

  return (
    <div className="group bg-white rounded-2xl border border-stone-200/90 shadow-xs hover:shadow-md hover:border-amber-400/80 transition-all duration-200 flex flex-col justify-between overflow-hidden relative">
      {/* Top badges (Promo & Availability) */}
      <div className="absolute top-2.5 right-2.5 left-2.5 z-10 flex items-center justify-between pointer-events-none">
        {product.discountPercent ? (
          <span className="inline-flex items-center gap-0.5 bg-rose-600 text-white text-[10px] sm:text-[11px] font-black px-2 py-0.5 rounded-full shadow-xs">
            <Tag className="w-2.5 h-2.5" />
            خصم {product.discountPercent}%
          </span>
        ) : (
          <span className="text-[10px] font-bold text-stone-500 bg-white/90 backdrop-blur-xs px-1.5 py-0.5 rounded border border-stone-200">
            {product.brand}
          </span>
        )}
        {getAvailabilityBadge()}
      </div>

      {/* Product Image Area */}
      <div
        onClick={() => onOpenDetail(product)}
        className="relative aspect-square w-full bg-stone-100/70 overflow-hidden cursor-pointer flex items-center justify-center p-3"
      >
        <img
          src={product.image}
          alt={product.name}
          loading="lazy"
          className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-300 rounded-xl"
        />
        <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors flex items-center justify-center">
          <span className="opacity-0 group-hover:opacity-100 bg-stone-900/80 text-white text-xs px-2.5 py-1 rounded-full flex items-center gap-1 font-medium transition-opacity shadow-sm backdrop-blur-xs">
            <Eye className="w-3.5 h-3.5" />
            تفاصيل السلعة
          </span>
        </div>
      </div>

      {/* Product Information Body */}
      <div className="p-3 sm:p-3.5 flex-1 flex flex-col justify-between gap-2.5">
        <div>
          {/* SKU and Weight */}
          <div className="flex items-center justify-between text-[11px] text-stone-400 font-mono mb-1">
            <span>#{product.sku}</span>
            <span className="font-sans text-stone-500">{product.weight}</span>
          </div>

          {/* Product Title */}
          <h3
            onClick={() => onOpenDetail(product)}
            className="font-bold text-xs sm:text-sm text-stone-900 leading-snug line-clamp-2 hover:text-amber-700 cursor-pointer transition-colors"
            title={product.name}
          >
            {product.name}
          </h3>
        </div>

        {/* Unit Selector Segment (بالكرتونة / بالقطعة) */}
        <div className="flex flex-col gap-1.5">
          <div className="grid grid-cols-2 p-0.5 bg-stone-100 rounded-xl border border-stone-200/80">
            <button
              type="button"
              onClick={() => setSelectedUnit('carton')}
              className={`py-1 px-1.5 rounded-lg text-[11px] font-bold flex items-center justify-center gap-1 transition-all cursor-pointer ${
                selectedUnit === 'carton'
                  ? 'bg-amber-600 text-white shadow-xs'
                  : 'text-stone-600 hover:text-stone-900 hover:bg-stone-200/50'
              }`}
            >
              <Box className="w-3 h-3 shrink-0" />
              <span>بالكرتونة</span>
              {cartonCartItem && (
                <span
                  className={`text-[9px] px-1 py-0.2 rounded-full font-black ${
                    selectedUnit === 'carton' ? 'bg-amber-800 text-white' : 'bg-amber-200 text-amber-900'
                  }`}
                >
                  {cartonCartItem.quantity}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => setSelectedUnit('unit')}
              className={`py-1 px-1.5 rounded-lg text-[11px] font-bold flex items-center justify-center gap-1 transition-all cursor-pointer ${
                selectedUnit === 'unit'
                  ? 'bg-amber-600 text-white shadow-xs'
                  : 'text-stone-600 hover:text-stone-900 hover:bg-stone-200/50'
              }`}
            >
              <Layers className="w-3 h-3 shrink-0" />
              <span>بالقطعة</span>
              {unitCartItem && (
                <span
                  className={`text-[9px] px-1 py-0.2 rounded-full font-black ${
                    selectedUnit === 'unit' ? 'bg-amber-800 text-white' : 'bg-amber-200 text-amber-900'
                  }`}
                >
                  {unitCartItem.quantity}
                </span>
              )}
            </button>
          </div>

          {/* Pricing Box for Active Unit */}
          <div className="bg-amber-50/70 rounded-xl p-2 sm:p-2.5 border border-amber-200/60 transition-all">
            {selectedUnit === 'carton' ? (
              <div>
                <div className="flex items-baseline justify-between gap-1">
                  <span className="text-[11px] font-bold text-amber-950">سعر الكرتونة:</span>
                  <span className="font-black text-xs sm:text-sm text-amber-950 font-sans">
                    {formatDZD(product.priceCarton)}
                  </span>
                </div>
                <div className="flex items-center justify-between text-[10px] text-stone-500 mt-1 pt-1 border-t border-amber-200/50">
                  <span>التعبئة:</span>
                  <span className="font-bold text-stone-700 font-sans">{product.cartonPieces} قطعة/كرتونة</span>
                </div>
              </div>
            ) : (
              <div>
                <div className="flex items-baseline justify-between gap-1">
                  <span className="text-[11px] font-bold text-amber-950">سعر القطعة:</span>
                  <span className="font-black text-xs sm:text-sm text-amber-950 font-sans">
                    {formatDZD(product.priceUnit)}
                  </span>
                </div>
                <div className="flex items-center justify-between text-[10px] text-stone-500 mt-1 pt-1 border-t border-amber-200/50">
                  <span>سعر الجملة للقطعة</span>
                  <span className="text-amber-800 font-bold">شراء فردي</span>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Action Button & Stepper: Add to cart either by piece or carton */}
        <div>
          {isOutOfStock ? (
            <button
              disabled
              className="w-full py-2 px-3 rounded-xl bg-stone-100 text-stone-400 font-bold text-xs flex items-center justify-center gap-1.5 cursor-not-allowed border border-stone-200"
            >
              غير متوفر حالياً
            </button>
          ) : activeCartItem ? (
            <div className="flex items-center gap-1 bg-emerald-50 border border-emerald-300 rounded-xl p-1">
              <button
                type="button"
                onClick={() => handleStepQuantity(-1)}
                className="w-7 h-7 bg-white hover:bg-emerald-100 text-emerald-900 rounded-lg border border-emerald-200 flex items-center justify-center transition-colors cursor-pointer shrink-0 shadow-2xs"
                aria-label="إنقاص"
              >
                <Minus className="w-3.5 h-3.5" />
              </button>

              <button
                type="button"
                onClick={() => onOpenDetail(product)}
                className="flex-1 text-center py-0.5 cursor-pointer"
                title="عرض التفاصيل"
              >
                <span className="block font-black text-xs text-emerald-950 font-sans">
                  {activeCartItem.quantity} {selectedUnit === 'carton' ? 'كرتونة' : 'قطعة'}
                </span>
                <span className="block text-[9px] text-emerald-700 font-medium">في السلة</span>
              </button>

              <button
                type="button"
                onClick={() => handleStepQuantity(1)}
                className="w-7 h-7 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg flex items-center justify-center transition-colors cursor-pointer shrink-0 shadow-2xs"
                aria-label="زيادة"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={handleQuickAdd}
              className="w-full py-2 sm:py-2.5 px-3 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs sm:text-sm flex items-center justify-center gap-1.5 shadow-xs hover:shadow transition-all duration-200 cursor-pointer active:scale-98"
            >
              <ShoppingBag className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              <span>
                {selectedUnit === 'carton' ? 'أضف كرتونة للسلة' : 'أضف بالقطعة للسلة'}
              </span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

