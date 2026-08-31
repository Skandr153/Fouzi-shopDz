import React, { useState } from 'react';
import { X, Settings, RotateCcw, Save, ShieldAlert, Phone, MessageSquare, DollarSign, Building, FileSpreadsheet, ChevronLeft, ShieldCheck } from 'lucide-react';
import { WarehouseConfig } from '../types';
import { formatDZD } from '../utils/helpers';
import { GoogleSheetConfig } from '../services/googleSheetsService';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  config: WarehouseConfig;
  sheetConfig?: GoogleSheetConfig;
  onOpenGoogleSheets?: () => void;
  onOpenAdmin?: () => void;
  onSaveConfig: (newConfig: WarehouseConfig) => void;
  onResetDemoData: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  isOpen,
  onClose,
  config,
  sheetConfig,
  onOpenGoogleSheets,
  onOpenAdmin,
  onSaveConfig,
  onResetDemoData,
}) => {
  const [formData, setFormData] = useState<WarehouseConfig>({ ...config });
  const [saveSuccess, setSaveSuccess] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveConfig(formData);
    setSaveSuccess(true);
    setTimeout(() => {
      setSaveSuccess(false);
      onClose();
    }, 800);
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-stone-950/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4">
      <div 
        className="relative bg-white w-full max-w-md rounded-3xl shadow-2xl border border-stone-200 overflow-hidden text-right animate-in fade-in zoom-in-95 duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-4 sm:p-5 border-b border-stone-200 bg-stone-50 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-stone-900 text-white flex items-center justify-center">
              <Settings className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-base font-black text-stone-900">إعدادات المخزن التجريبي</h2>
              <p className="text-xs text-stone-500">تخصيص أرقام التواصل وشروط الطلب</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-stone-400 hover:text-stone-900 hover:bg-stone-200 transition-colors cursor-pointer"
            aria-label="إغلاق"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body Form */}
        <form onSubmit={handleSubmit} className="p-4 sm:p-5 flex flex-col gap-3.5 text-xs">
          {/* Admin Protected Dashboard Shortcut */}
          {onOpenAdmin && (
            <div 
              onClick={() => {
                onClose();
                onOpenAdmin();
              }}
              className="p-3 bg-stone-900 hover:bg-stone-800 text-white border border-stone-800 rounded-2xl flex items-center justify-between gap-3 cursor-pointer transition-colors"
            >
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-amber-500/20 text-amber-300 border border-amber-400/30 flex items-center justify-center shrink-0">
                  <ShieldCheck className="w-4 h-4" />
                </div>
                <div>
                  <strong className="block font-black text-amber-200 text-xs">
                    دخول لوحة تحكم المدير (Admin Dashboard)
                  </strong>
                  <p className="text-[11px] text-stone-300">
                    متابعة كافة الطلبيات وتحديث الحالات (محمية برقم هاتف ورمز سري)
                  </p>
                </div>
              </div>
              <ChevronLeft className="w-4 h-4 text-amber-400" />
            </div>
          )}

          {/* Google Sheets Card */}
          {onOpenGoogleSheets && (
            <div 
              onClick={() => {
                onClose();
                onOpenGoogleSheets();
              }}
              className="p-3 bg-emerald-50 hover:bg-emerald-100/80 border border-emerald-200 rounded-2xl flex items-center justify-between gap-3 cursor-pointer transition-colors"
            >
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-emerald-600 text-white flex items-center justify-center shrink-0">
                  <FileSpreadsheet className="w-4 h-4" />
                </div>
                <div>
                  <strong className="block font-black text-emerald-950 text-xs">
                    ربط السلع والمخزون بـ Google Sheets
                  </strong>
                  <p className="text-[11px] text-emerald-700">
                    {sheetConfig?.sheetUrl ? '🟢 متصل بالجدول ومفعل' : 'إدارة الأسعار والكرتونات عبر ملف الإكسل'}
                  </p>
                </div>
              </div>
              <ChevronLeft className="w-4 h-4 text-emerald-700" />
            </div>
          )}

          <div>
            <label className="block font-bold text-stone-700 mb-1">اسم المخزن التجاري:</label>
            <input
              type="text"
              value={formData.warehouseName}
              onChange={(e) => setFormData({ ...formData, warehouseName: e.target.value })}
              className="w-full px-3 py-2 bg-stone-50 border border-stone-200 rounded-xl text-stone-900 font-medium focus:bg-white focus:outline-hidden focus:border-amber-500"
            />
          </div>

          <div>
            <label className="block font-bold text-stone-700 mb-1">
              رقم الواتساب لاستقبال الطلبيات (بدون + مع كود 213 أو 05/06/07):
            </label>
            <input
              type="text"
              dir="ltr"
              value={formData.whatsappNumber}
              onChange={(e) => setFormData({ ...formData, whatsappNumber: e.target.value })}
              placeholder="213550123456"
              className="w-full px-3 py-2 bg-stone-50 border border-stone-200 rounded-xl font-mono text-right text-stone-900 focus:bg-white focus:outline-hidden focus:border-amber-500"
            />
            <p className="text-[10px] text-stone-400 mt-0.5">
              سيتم توجيه جميع رسائل الواتساب مع الفواتير المنسقة لهذا الرقم مباشرة.
            </p>
          </div>

          <div>
            <label className="block font-bold text-stone-700 mb-1">هاتف المبيعات والاستفسارات:</label>
            <input
              type="text"
              dir="ltr"
              value={formData.warehousePhone}
              onChange={(e) => setFormData({ ...formData, warehousePhone: e.target.value })}
              placeholder="0550123456"
              className="w-full px-3 py-2 bg-stone-50 border border-stone-200 rounded-xl font-mono text-right text-stone-900 focus:bg-white focus:outline-hidden focus:border-amber-500"
            />
          </div>

          <div>
            <label className="block font-bold text-stone-700 mb-1">
              الحد الأدنى لطلب الجملة (بالدينار الجزائري):
            </label>
            <input
              type="number"
              value={formData.minOrderAmount}
              onChange={(e) => setFormData({ ...formData, minOrderAmount: Number(e.target.value) || 0 })}
              className="w-full px-3 py-2 bg-stone-50 border border-stone-200 rounded-xl font-mono text-right text-stone-900 focus:bg-white focus:outline-hidden focus:border-amber-500"
            />
          </div>

          <div className="pt-2 border-t border-stone-200">
            <button
              type="button"
              onClick={() => {
                if (window.confirm('هل تريد إعادة تعيين البيانات التجريبية والطلبات؟')) {
                  onResetDemoData();
                  onClose();
                }
              }}
              className="w-full py-2 px-3 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 rounded-xl font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>إعادة ضبط البيانات التجريبية (Reset Data)</span>
            </button>
          </div>

          {/* Actions */}
          <div className="pt-2 flex items-center gap-2">
            <button
              type="submit"
              className="flex-1 py-2.5 px-4 bg-amber-600 hover:bg-amber-700 text-white font-bold rounded-xl shadow-xs flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
            >
              <Save className="w-4 h-4" />
              <span>{saveSuccess ? 'تم الحفظ بنجاح!' : 'حفظ التعديلات'}</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="py-2.5 px-4 bg-stone-100 hover:bg-stone-200 text-stone-700 font-bold rounded-xl transition-colors cursor-pointer"
            >
              إلغاء
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
