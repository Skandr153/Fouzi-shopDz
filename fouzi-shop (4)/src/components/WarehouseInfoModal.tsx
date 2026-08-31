import React from 'react';
import { 
  X, 
  Store, 
  Phone, 
  MessageSquare, 
  MapPin, 
  Clock, 
  Truck, 
  ShieldCheck, 
  Percent, 
  CreditCard,
  Building2,
  ExternalLink
} from 'lucide-react';
import { WarehouseConfig } from '../types';
import { formatDZD, sanitizePhoneForWhatsApp } from '../utils/helpers';

interface WarehouseInfoModalProps {
  isOpen: boolean;
  onClose: () => void;
  config: WarehouseConfig;
}

export const WarehouseInfoModal: React.FC<WarehouseInfoModalProps> = ({
  isOpen,
  onClose,
  config,
}) => {
  if (!isOpen) return null;

  const whatsappUrl = `https://wa.me/${sanitizePhoneForWhatsApp(config.whatsappNumber)}?text=${encodeURIComponent(
    'السلام عليكم، أود الاستفسار حول شروط البيع بالجملة وطلبيات الكراتين.'
  )}`;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-stone-950/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4">
      <div 
        className="relative bg-white w-full max-w-lg rounded-3xl shadow-2xl border border-stone-200 overflow-hidden text-right animate-in fade-in zoom-in-95 duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-5 bg-gradient-to-br from-stone-900 to-stone-800 text-white flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-amber-600 flex items-center justify-center text-white shadow-md shrink-0">
              <Truck className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-black">{config.warehouseName}</h2>
              <p className="text-xs text-amber-200 mt-0.5">{config.warehouseSubtitle}</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors cursor-pointer"
            aria-label="إغلاق"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="p-5 flex flex-col gap-4 max-h-[70vh] overflow-y-auto text-xs sm:text-sm">
          {/* Quick Contact Box */}
          <div className="grid grid-cols-2 gap-2.5">
            <a
              href={`tel:${config.warehousePhone}`}
              className="p-3 bg-amber-50 hover:bg-amber-100/80 border border-amber-200 rounded-2xl flex items-center gap-2.5 text-amber-950 font-bold transition-colors"
            >
              <div className="w-8 h-8 rounded-xl bg-amber-600 text-white flex items-center justify-center shrink-0">
                <Phone className="w-4 h-4" />
              </div>
              <div className="text-right">
                <span className="text-[11px] text-stone-500 block font-normal">هاتف المبيعات:</span>
                <span className="font-mono text-xs sm:text-sm">{config.warehousePhone}</span>
              </div>
            </a>

            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="p-3 bg-emerald-50 hover:bg-emerald-100/80 border border-emerald-200 rounded-2xl flex items-center gap-2.5 text-emerald-950 font-bold transition-colors"
            >
              <div className="w-8 h-8 rounded-xl bg-emerald-600 text-white flex items-center justify-center shrink-0">
                <MessageSquare className="w-4 h-4" />
              </div>
              <div className="text-right">
                <span className="text-[11px] text-emerald-700 block font-normal">واتساب المباشر:</span>
                <span className="font-mono text-xs sm:text-sm">محادثة فورية</span>
              </div>
            </a>
          </div>

          {/* Location & Hours */}
          <div className="p-4 bg-stone-50 rounded-2xl border border-stone-200 flex flex-col gap-3">
            <div className="flex items-start gap-2.5">
              <MapPin className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
              <div>
                <strong className="block text-stone-900 font-bold mb-0.5">موقع المخزن التجاري:</strong>
                <p className="text-stone-600 text-xs">{config.address}</p>
                <span className="text-[11px] text-amber-700 mt-1 inline-block font-semibold">
                  (متاح الاستلام المباشر من المخزن لأصحاب الشاحنات والسيارات التجارية)
                </span>
              </div>
            </div>

            <div className="pt-2 border-t border-stone-200 flex items-start gap-2.5">
              <Clock className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
              <div>
                <strong className="block text-stone-900 font-bold mb-0.5">أوقات العمل واستقبال الطلبات:</strong>
                <p className="text-stone-600 text-xs">{config.workingHours}</p>
                <p className="text-[11px] text-stone-500 mt-0.5">الجمعة: عطلة أسبوعية</p>
              </div>
            </div>
          </div>

          {/* Delivery Coverage & Free Shipping Gift Banner */}
          <div className="p-4 bg-emerald-50 rounded-2xl border border-emerald-200 flex flex-col gap-2">
            <div className="flex items-center gap-2 text-emerald-950 font-black text-xs sm:text-sm">
              <span className="text-base">🎁</span>
              <span>توصيل مجاني 100% لجميع ولايات الشرق الجزائري:</span>
            </div>
            <p className="text-xs text-emerald-800 leading-relaxed font-medium">
              كهدية خاصة لزبائننا وتجارنا الكرام، نتكفل بجميع مصاريف التوصيل والشحن مجاناً (0 د.ج).
            </p>
            <div className="pt-2 border-t border-emerald-200/80 text-[11px] text-emerald-900">
              <span className="font-bold block mb-1">الولايات المشمولة بخدمة التوصيل:</span>
              <p className="text-stone-700 leading-normal">
                تبسة (الونزة)، سوق أهراس، خنشلة، أم البواقي، قالمة، عنابة، الطارف، قسنطينة، باتنة، سكيكدة، ميلة، سطيف، جيجل، برج بوعريريج، بسكرة، الوادي، المسيلة، أولاد جلال، المغير.
              </p>
            </div>
          </div>

          {/* Wholesale Policy & Terms */}
          <div className="p-4 bg-amber-50/60 rounded-2xl border border-amber-200/80 flex flex-col gap-2.5">
            <h3 className="font-black text-amber-950 flex items-center gap-1.5 text-xs sm:text-sm">
              <ShieldCheck className="w-4 h-4 text-amber-600" />
              <span>شروط البيع والتوزيع بالجملة:</span>
            </h3>
            <ul className="flex flex-col gap-1.5 text-xs text-stone-700 list-disc list-inside">
              <li>
                <strong>توصيل مجاني كهدية:</strong> مصاريف الشحن 0 دج لكافة الطلبيات في ولايات الشرق الجزائري.
              </li>
              <li>
                <strong>الحد الأدنى لطلب الجملة:</strong> {formatDZD(config.minOrderAmount)} فقط.
              </li>
              <li>
                <strong>تخفيضات الكميات الكبيرة:</strong> خصم 3% إضافي للطلبيات التي تتجاوز 100,000 دج.
              </li>
              <li>
                <strong>فواتير تجارية:</strong> نوفر فواتير بيع رسمية مختومة لجميع المحلات والسجلات التجارية.
              </li>
              <li>
                <strong>ضمان سلامة البضاعة:</strong> فحص الصلاحية وسلامة التغليف قبل الشحن مع إمكانية المعاينة عند التسليم.
              </li>
            </ul>
          </div>

          {/* Payment Methods */}
          <div className="p-4 bg-stone-50 rounded-2xl border border-stone-200 flex flex-col gap-2">
            <h3 className="font-bold text-stone-900 flex items-center gap-1.5 text-xs sm:text-sm">
              <CreditCard className="w-4 h-4 text-stone-600" />
              <span>طرق الدفع المعتمدة:</span>
            </h3>
            <div className="grid grid-cols-3 gap-2 text-center text-xs">
              <div className="p-2 bg-white rounded-xl border border-stone-200">
                <span className="font-bold block text-stone-900">💵 نقداً (Cash)</span>
                <span className="text-[10px] text-stone-500">عند الاستلام</span>
              </div>
              <div className="p-2 bg-white rounded-xl border border-stone-200">
                <span className="font-bold block text-stone-900">💳 BaridiMob</span>
                <span className="text-[10px] text-stone-500">تحويل CCP فوري</span>
              </div>
              <div className="p-2 bg-white rounded-xl border border-stone-200">
                <span className="font-bold block text-stone-900">📄 شيك تجاري</span>
                <span className="text-[10px] text-stone-500">للمتعاملين الدائمين</span>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 bg-stone-50 border-t border-stone-200 text-center">
          <button
            onClick={onClose}
            className="w-full py-2.5 px-4 bg-stone-900 hover:bg-stone-800 text-white font-bold text-xs sm:text-sm rounded-xl transition-colors cursor-pointer"
          >
            إغلاق النافذة
          </button>
        </div>
      </div>
    </div>
  );
};
