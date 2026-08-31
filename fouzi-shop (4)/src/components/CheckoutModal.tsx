import React, { useState, useEffect } from 'react';
import { 
  X, 
  ArrowRight, 
  MessageSquare, 
  CheckCircle2, 
  MapPin, 
  Phone, 
  User, 
  Store, 
  FileText, 
  Truck, 
  AlertCircle,
  ShieldCheck
} from 'lucide-react';
import { CartItem, Order, WarehouseConfig } from '../types';
import { WILAYAS } from '../data/wilayas';
import { 
  formatDZD, 
  isValidAlgerianPhone, 
  generateWhatsAppMessage, 
  createWhatsAppLink,
  STORAGE_KEYS
} from '../utils/helpers';

interface CheckoutModalProps {
  isOpen: boolean;
  onClose: () => void;
  items: CartItem[];
  warehouseConfig: WarehouseConfig;
  onOrderCompleted: (newOrder: Order) => void;
}

export const CheckoutModal: React.FC<CheckoutModalProps> = ({
  isOpen,
  onClose,
  items,
  warehouseConfig,
  onOrderCompleted,
}) => {
  const [customerName, setCustomerName] = useState('');
  const [shopName, setShopName] = useState('');
  const [phone, setPhone] = useState('');
  const [selectedWilayaCode, setSelectedWilayaCode] = useState('12'); // Default 12 - Tébessa
  const [address, setAddress] = useState('');
  const [notes, setNotes] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Load saved customer info if available
  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.CUSTOMER);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed.customerName) setCustomerName(parsed.customerName);
        if (parsed.shopName) setShopName(parsed.shopName);
        if (parsed.phone) setPhone(parsed.phone);
        if (parsed.selectedWilayaCode) setSelectedWilayaCode(parsed.selectedWilayaCode);
        if (parsed.address) setAddress(parsed.address);
      }
    } catch {
      // ignore
    }
  }, []);

  if (!isOpen) return null;

  const currentWilaya = WILAYAS.find((w) => w.code === selectedWilayaCode) || WILAYAS[0];
  const subtotal = items.reduce((acc, item) => acc + item.totalPrice, 0);
  const deliveryFee = currentWilaya.deliveryFee;
  const grandTotal = subtotal + deliveryFee;

  const validateForm = () => {
    const newErrors: Record<string, string> = {};
    if (!customerName.trim()) {
      newErrors.customerName = 'يرجى إدخال الاسم الكامل أو اسم التاجر';
    }
    if (!phone.trim()) {
      newErrors.phone = 'يرجى إدخال رقم الهاتف للتواصل وتأكيد الشحن';
    } else if (!isValidAlgerianPhone(phone)) {
      newErrors.phone = 'صيغة رقم غير صالحة. يجب أن يبدأ بـ 05 أو 06 أو 07 ويتكون من 10 أرقام';
    }
    if (!address.trim()) {
      newErrors.address = 'يرجى إدخال البلدية والشارع لتسليم الطلبية بدقة';
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleCheckout = (launchWhatsApp: boolean) => {
    if (!validateForm()) return;

    setIsSubmitting(true);

    // Save customer info for future visits
    try {
      localStorage.setItem(
        STORAGE_KEYS.CUSTOMER,
        JSON.stringify({
          customerName,
          shopName,
          phone,
          selectedWilayaCode,
          address,
        })
      );
    } catch {
      // ignore
    }

    const orderId = `ORD-${Math.floor(1000 + Math.random() * 9000)}`;
    const now = new Date().toISOString();

    const newOrder: Order = {
      id: orderId,
      createdAt: now,
      customerName: customerName.trim(),
      shopName: shopName.trim(),
      phone: phone.trim(),
      wilaya: currentWilaya.nameAr,
      address: address.trim(),
      notes: notes.trim(),
      items: [...items],
      subtotal,
      deliveryFee: deliveryFee,
      total: grandTotal,
      status: 'pending',
      statusHistory: [
        {
          status: 'pending',
          timestamp: now,
          note: 'تم إنشاء الطلب واستلامه في نظام المخزن بنجاح.',
        },
      ],
    };

    // Generate WhatsApp text
    const whatsappText = generateWhatsAppMessage(newOrder, warehouseConfig);
    newOrder.whatsappMessage = whatsappText;

    if (launchWhatsApp) {
      const waLink = createWhatsAppLink(warehouseConfig.whatsappNumber, whatsappText);
      window.open(waLink, '_blank');
    }

    setTimeout(() => {
      setIsSubmitting(false);
      onOrderCompleted(newOrder);
    }, 400);
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-stone-950/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4">
      <div 
        className="relative bg-white w-full max-w-xl rounded-3xl shadow-2xl border border-stone-200 overflow-hidden text-right animate-in fade-in zoom-in-95 duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-4 sm:p-5 border-b border-stone-200 bg-stone-50/90 flex items-center justify-between">
          <div>
            <h2 className="text-base sm:text-lg font-black text-stone-900">
              تأكيد بيانات التاجر والطلب
            </h2>
            <p className="text-xs text-stone-500 font-medium mt-0.5">
              خطوة واحدة لتسليم طلبيتك وإرسالها لمسؤول المخزن
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-stone-400 hover:text-stone-900 hover:bg-stone-200/80 transition-colors cursor-pointer"
            aria-label="إغلاق"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <div className="p-4 sm:p-5 flex flex-col gap-4 max-h-[72vh] overflow-y-auto">
          {/* Free Shipping Gift Announcement */}
          <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-2xl flex items-center gap-2.5 text-xs text-emerald-950 shadow-2xs">
            <div className="w-8 h-8 rounded-xl bg-emerald-600 text-white flex items-center justify-center shrink-0 font-bold">
              🎁
            </div>
            <div>
              <strong className="block font-black text-emerald-900">توصيل مجاني 100% كهدية من المخزن</strong>
              <p className="text-[11px] text-emerald-700">
                نتحمل مصاريف الشحن والتوصيل مجاناً لجميع زبائننا في كافة الولايات الشرقية الجزائرية.
              </p>
            </div>
          </div>

          {/* Order Summary Mini-Card */}
          <div className="p-3 bg-amber-50/70 border border-amber-200/70 rounded-2xl flex items-center justify-between text-xs">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-amber-600 text-white flex items-center justify-center font-bold">
                {items.reduce((sum, it) => sum + it.quantity, 0)}
              </div>
              <div>
                <span className="font-bold text-stone-900 block">إجمالي السلع المختارة</span>
                <span className="text-stone-500 text-[11px]">{items.length} أصناف تجارية مختلفة</span>
              </div>
            </div>
            <div className="text-left font-sans">
              <span className="text-stone-500 text-[10px] block">المجموع للسلع:</span>
              <strong className="text-amber-950 font-black text-sm">{formatDZD(subtotal)}</strong>
            </div>
          </div>

          {/* Form Fields */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            {/* Customer Full Name */}
            <div>
              <label className="block text-xs font-bold text-stone-700 mb-1 flex items-center gap-1">
                <User className="w-3.5 h-3.5 text-stone-400" />
                <span>اسم التاجر / المشتري *</span>
              </label>
              <input
                type="text"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                placeholder="مثال: يوسف بلقاسم"
                className={`w-full px-3 py-2.5 bg-stone-50 border rounded-xl text-xs sm:text-sm font-medium focus:bg-white focus:outline-hidden focus:border-amber-500 transition-colors ${
                  errors.customerName ? 'border-rose-400 bg-rose-50/30' : 'border-stone-200'
                }`}
              />
              {errors.customerName && (
                <p className="text-[11px] text-rose-600 font-medium mt-1">{errors.customerName}</p>
              )}
            </div>

            {/* Shop Name */}
            <div>
              <label className="block text-xs font-bold text-stone-700 mb-1 flex items-center gap-1">
                <Store className="w-3.5 h-3.5 text-stone-400" />
                <span>اسم المحل / السوبرماركت (اختياري)</span>
              </label>
              <input
                type="text"
                value={shopName}
                onChange={(e) => setShopName(e.target.value)}
                placeholder="مثال: ميني ماركت النخيل"
                className="w-full px-3 py-2.5 bg-stone-50 border border-stone-200 rounded-xl text-xs sm:text-sm font-medium focus:bg-white focus:outline-hidden focus:border-amber-500 transition-colors"
              />
            </div>

            {/* Phone Number */}
            <div className="sm:col-span-2">
              <label className="block text-xs font-bold text-stone-700 mb-1 flex items-center gap-1">
                <Phone className="w-3.5 h-3.5 text-stone-400" />
                <span>رقم الهاتف (للاتصال والواتساب) *</span>
              </label>
              <div className="relative">
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="مثال: 0550123456 أو 0661..."
                  dir="ltr"
                  className={`w-full px-3 py-2.5 bg-stone-50 border rounded-xl text-xs sm:text-sm font-mono text-right focus:bg-white focus:outline-hidden focus:border-amber-500 transition-colors ${
                    errors.phone ? 'border-rose-400 bg-rose-50/30' : 'border-stone-200'
                  }`}
                />
              </div>
              {errors.phone ? (
                <p className="text-[11px] text-rose-600 font-medium mt-1">{errors.phone}</p>
              ) : (
                <p className="text-[10px] text-stone-400 mt-1">
                  سنقوم بالاتصال بك فوراً لتأكيد تجهيز الكراتين وتحديد موعد الشحن.
                </p>
              )}
            </div>

            {/* Algerian Wilaya Selection (Eastern Wilayas Only) */}
            <div>
              <label className="block text-xs font-bold text-stone-700 mb-1 flex items-center justify-between">
                <span className="flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5 text-stone-400" />
                  <span>الولاية (الشرق الجزائري) *</span>
                </span>
                <span className="text-[10px] font-semibold text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded">
                  توصيل مجاني 🎁
                </span>
              </label>
              <select
                value={selectedWilayaCode}
                onChange={(e) => setSelectedWilayaCode(e.target.value)}
                className="w-full px-3 py-2.5 bg-stone-50 border border-stone-200 rounded-xl text-xs sm:text-sm font-bold text-stone-900 focus:bg-white focus:outline-hidden focus:border-amber-500 cursor-pointer"
              >
                {WILAYAS.map((w) => (
                  <option key={w.code} value={w.code}>
                    {w.nameAr}
                  </option>
                ))}
              </select>
              <div className="mt-1 flex items-center justify-between text-[11px] text-stone-500">
                <span className="font-bold text-emerald-700">توصيل مجاني 0 د.ج</span>
                <span className="font-semibold text-stone-600">⏱ {currentWilaya.estimatedDays}</span>
              </div>
            </div>

            {/* Address */}
            <div>
              <label className="block text-xs font-bold text-stone-700 mb-1 flex items-center gap-1">
                <Truck className="w-3.5 h-3.5 text-stone-400" />
                <span>البلدية والعنوان الدقيق *</span>
              </label>
              <input
                type="text"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="مثال: الونزة - حي الاستقلال، أو وسط المدينة"
                className={`w-full px-3 py-2.5 bg-stone-50 border rounded-xl text-xs sm:text-sm font-medium focus:bg-white focus:outline-hidden focus:border-amber-500 transition-colors ${
                  errors.address ? 'border-rose-400 bg-rose-50/30' : 'border-stone-200'
                }`}
              />
              {errors.address && (
                <p className="text-[11px] text-rose-600 font-medium mt-1">{errors.address}</p>
              )}
            </div>

            {/* Additional Notes */}
            <div className="sm:col-span-2">
              <label className="block text-xs font-bold text-stone-700 mb-1 flex items-center gap-1">
                <FileText className="w-3.5 h-3.5 text-stone-400" />
                <span>ملاحظات إضافية أو تعليمات التوصيل (اختياري)</span>
              </label>
              <textarea
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="مثال: يرجى التوصيل قبل الساعة 2 زوالاً، أو طلب فاتورة تجارية مختومة..."
                className="w-full px-3 py-2 bg-stone-50 border border-stone-200 rounded-xl text-xs sm:text-sm font-medium focus:bg-white focus:outline-hidden focus:border-amber-500 transition-colors resize-none"
              />
            </div>
          </div>

          {/* Pricing Calculation Breakdown */}
          <div className="p-3.5 bg-stone-50 rounded-2xl border border-stone-200 flex flex-col gap-2 text-xs">
            <div className="flex items-center justify-between text-stone-600">
              <span>المجموع الفرعي للسلع:</span>
              <span className="font-bold text-stone-800 font-sans">{formatDZD(subtotal)}</span>
            </div>
            <div className="flex items-center justify-between text-stone-600">
              <span>مصاريف الشحن والتوصيل ({currentWilaya.nameAr}):</span>
              <div className="flex items-center gap-1.5">
                <span className="font-black text-emerald-700 bg-emerald-100/80 px-2 py-0.5 rounded text-[11px]">
                  مجاني 0 د.ج (هدية 🎁)
                </span>
              </div>
            </div>
            <div className="pt-2 border-t border-stone-200 flex items-center justify-between font-black text-sm sm:text-base text-stone-900">
              <span>المجموع الإجمالي الواجب دفعه عند الاستلام:</span>
              <span className="text-amber-950 text-base sm:text-lg font-sans">
                {formatDZD(grandTotal)}
              </span>
            </div>
            <div className="flex items-center gap-1.5 text-[11px] text-emerald-800 bg-emerald-50 p-2 rounded-xl border border-emerald-200/60 mt-1">
              <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>الدفع نقداً أو بشيك تجاري عند استلام الطلبية والتأكد من سلامة الكراتين.</span>
            </div>
          </div>
        </div>

        {/* Modal Actions */}
        <div className="p-4 sm:p-5 bg-stone-50 border-t border-stone-200 flex flex-col sm:flex-row items-center gap-2.5">
          <button
            type="button"
            onClick={() => handleCheckout(true)}
            disabled={isSubmitting}
            className="w-full sm:flex-1 py-3.5 px-4 bg-emerald-600 hover:bg-emerald-700 text-white font-black text-xs sm:text-sm rounded-xl shadow-md hover:shadow-lg flex items-center justify-center gap-2 transition-all cursor-pointer disabled:opacity-50"
          >
            <MessageSquare className="w-4 h-4" />
            <span>تأكيد وإرسال الطلب عبر الواتساب (مستحسن)</span>
          </button>

          <button
            type="button"
            onClick={() => handleCheckout(false)}
            disabled={isSubmitting}
            className="w-full sm:w-auto py-3 px-4 bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs sm:text-sm rounded-xl shadow-xs transition-colors cursor-pointer disabled:opacity-50"
          >
            <span>حفظ الطلب وتأكيده</span>
          </button>
        </div>
      </div>
    </div>
  );
};
