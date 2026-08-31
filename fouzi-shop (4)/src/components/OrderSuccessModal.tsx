import React, { useState } from 'react';
import { 
  CheckCircle2, 
  MessageSquare, 
  Copy, 
  Check, 
  PackageCheck, 
  ArrowLeft, 
  MapPin, 
  Phone, 
  Clock, 
  ExternalLink 
} from 'lucide-react';
import { Order, WarehouseConfig } from '../types';
import { formatDZD, createWhatsAppLink, generateWhatsAppMessage, safeCopyText } from '../utils/helpers';

interface OrderSuccessModalProps {
  order: Order | null;
  isOpen: boolean;
  onClose: () => void;
  onTrackOrder: (orderId: string) => void;
  warehouseConfig: WarehouseConfig;
}

export const OrderSuccessModal: React.FC<OrderSuccessModalProps> = ({
  order,
  isOpen,
  onClose,
  onTrackOrder,
  warehouseConfig,
}) => {
  const [copied, setCopied] = useState(false);

  if (!isOpen || !order) return null;

  const rawMessage = order.whatsappMessage || generateWhatsAppMessage(order, warehouseConfig);
  const whatsappUrl = createWhatsAppLink(warehouseConfig.whatsappNumber, rawMessage);

  const handleCopyText = () => {
    safeCopyText(rawMessage);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-stone-950/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4">
      <div 
        className="relative bg-white w-full max-w-lg rounded-3xl shadow-2xl border border-stone-200 overflow-hidden text-right animate-in fade-in zoom-in-95 duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Celebration Banner */}
        <div className="bg-gradient-to-br from-emerald-600 to-emerald-700 text-white p-6 text-center relative overflow-hidden">
          <div className="w-16 h-16 rounded-full bg-white/20 backdrop-blur-xs flex items-center justify-center mx-auto mb-3 shadow-inner">
            <CheckCircle2 className="w-10 h-10 text-white" />
          </div>
          <h2 className="text-xl sm:text-2xl font-black mb-1">تم استلام طلبك بنجاح!</h2>
          <p className="text-emerald-100 text-xs sm:text-sm max-w-sm mx-auto">
            سيقوم فريق المبيعات بمراجعة طلبيتك وتجهيز الكراتين للتوصيل في أقرب وقت.
          </p>
          <div className="mt-3 inline-block bg-stone-950/30 backdrop-blur-md px-4 py-1.5 rounded-full border border-white/20 text-xs font-mono font-bold">
            رقم الطلب: #{order.id}
          </div>
        </div>

        {/* Order Details Body */}
        <div className="p-4 sm:p-5 flex flex-col gap-4 max-h-[60vh] overflow-y-auto">
          {/* Quick Summary Grid */}
          <div className="grid grid-cols-2 gap-2.5 text-xs">
            <div className="p-3 bg-stone-50 rounded-xl border border-stone-200">
              <span className="text-stone-400 block text-[11px] mb-0.5">صاحب الطلب:</span>
              <strong className="text-stone-900 font-bold block">{order.customerName}</strong>
              <span className="text-stone-500 font-mono text-[11px]">{order.phone}</span>
            </div>
            <div className="p-3 bg-stone-50 rounded-xl border border-stone-200">
              <span className="text-stone-400 block text-[11px] mb-0.5">مكان التوصيل:</span>
              <strong className="text-stone-900 font-bold block">{order.wilaya}</strong>
              <span className="text-stone-500 text-[11px] line-clamp-1">{order.address}</span>
            </div>
          </div>

          {/* Items Preview */}
          <div className="border border-stone-200 rounded-2xl p-3.5 bg-amber-50/30">
            <div className="flex items-center justify-between text-xs font-bold text-stone-700 mb-2">
              <span>السلع المطلوبة ({order.items.length} أصناف):</span>
              <span className="text-amber-950 font-black font-sans">{formatDZD(order.total)}</span>
            </div>
            <div className="flex flex-col gap-1.5 max-h-36 overflow-y-auto">
              {order.items.map((it, idx) => (
                <div key={idx} className="flex items-center justify-between text-xs py-1 border-b border-stone-100 last:border-0">
                  <div className="flex items-center gap-1.5 min-w-0">
                    <span className="w-4 h-4 rounded-full bg-amber-100 text-amber-900 text-[10px] flex items-center justify-center font-bold shrink-0">
                      {idx + 1}
                    </span>
                    <span className="truncate text-stone-800 font-medium">{it.product.name}</span>
                  </div>
                  <div className="shrink-0 text-left mr-2">
                    <span className="font-bold text-stone-900">
                      {it.quantity} {it.unitType === 'carton' ? 'كرتونة' : 'حبة'}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Action to send to WhatsApp */}
          <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-3.5 flex flex-col gap-2.5">
            <div className="flex items-start gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-emerald-600 text-white flex items-center justify-center shrink-0 mt-0.5">
                <MessageSquare className="w-4 h-4" />
              </div>
              <div className="text-xs">
                <h4 className="font-bold text-emerald-950">إرسال الفاتورة عبر الواتساب إلى المخزن</h4>
                <p className="text-emerald-800 text-[11px] mt-0.5 leading-relaxed">
                  لضمان سرعة المعالجة الفورية، يمكنك إرسال تفاصيل الفاتورة مباشرة لمسؤول المخزن عبر الواتساب بنقرة واحدة.
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 pt-1">
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 py-2.5 px-3 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl flex items-center justify-center gap-2 shadow-xs transition-colors"
              >
                <span>فتح المحادثة في واتساب</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
              <button
                onClick={handleCopyText}
                className="py-2.5 px-3 bg-white hover:bg-stone-50 border border-emerald-300 text-emerald-800 text-xs font-bold rounded-xl flex items-center gap-1.5 transition-colors cursor-pointer"
                title="نسخ نص الطلبية"
              >
                {copied ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
                <span>{copied ? 'تم النسخ' : 'نسخ النص'}</span>
              </button>
            </div>
          </div>
        </div>

        {/* Modal Footer Actions */}
        <div className="p-4 sm:p-5 bg-stone-50 border-t border-stone-200 flex items-center gap-2.5">
          <button
            onClick={() => {
              onClose();
              onTrackOrder(order.id);
            }}
            className="flex-1 py-3 px-4 bg-stone-900 hover:bg-stone-800 text-white font-bold text-xs sm:text-sm rounded-xl shadow-xs flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            <PackageCheck className="w-4 h-4 text-amber-400" />
            <span>متابعة وتتبع حالة الطلبية</span>
          </button>
          
          <button
            onClick={onClose}
            className="py-3 px-4 bg-white border border-stone-300 text-stone-700 font-bold text-xs sm:text-sm rounded-xl hover:bg-stone-100 transition-colors cursor-pointer"
          >
            العودة للمعرض
          </button>
        </div>
      </div>
    </div>
  );
};
