import React from 'react';
import { Store, Phone, MessageSquare, MapPin, Clock, Info, ShieldCheck, Truck, Settings, FileSpreadsheet, Lock } from 'lucide-react';
import { WarehouseConfig } from '../types';
import { sanitizePhoneForWhatsApp } from '../utils/helpers';
import { GoogleSheetConfig } from '../services/googleSheetsService';

interface HeaderProps {
  config: WarehouseConfig;
  onOpenInfo: () => void;
  onOpenSettings: () => void;
  onOpenGoogleSheets: () => void;
  sheetConfig: GoogleSheetConfig;
  totalOrdersCount: number;
  isAdminLoggedIn?: boolean;
  onOpenAdmin?: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  config,
  onOpenInfo,
  onOpenSettings,
  onOpenGoogleSheets,
  sheetConfig,
  isAdminLoggedIn = false,
  onOpenAdmin,
}) => {
  const whatsappUrl = `https://wa.me/${sanitizePhoneForWhatsApp(config.whatsappNumber)}?text=${encodeURIComponent(
    'السلام عليكم، أود الاستفسار حول توفر السلع بالجملة في المخزن.'
  )}`;

  return (
    <header className="bg-white border-b border-amber-100/80 sticky top-0 z-30 shadow-xs">
      {/* Top Wholesale Perks Bar */}
      <div className="bg-stone-900 text-amber-200 text-xs py-1.5 px-3">
        <div className="max-w-5xl mx-auto flex items-center justify-between gap-2 overflow-x-auto no-scrollbar font-medium">
          <div className="flex items-center gap-1.5 shrink-0 text-emerald-300 font-bold">
            <span>🎁</span>
            <span>توصيل مجاني 100% كهدية لكافة ولايات الشرق الجزائري</span>
          </div>
          <span className="text-stone-600 hidden sm:inline">•</span>
          <div className="flex items-center gap-1.5 shrink-0">
            <ShieldCheck className="w-3.5 h-3.5 text-amber-400" />
            <span>أسعار جملة ونصف جملة مباشرة من المخزن</span>
          </div>
          <span className="text-stone-600 hidden sm:inline">•</span>
          <div className="flex items-center gap-1.5 shrink-0">
            <Clock className="w-3.5 h-3.5 text-amber-400" />
            <span>المنطقة الصناعية بالونزة، ولاية تبسة</span>
          </div>
        </div>
      </div>

      {/* Main Header Container */}
      <div className="max-w-5xl mx-auto px-4 py-3 sm:py-4">
        <div className="flex items-center justify-between gap-3">
          {/* Logo and Store Info */}
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 sm:w-13 sm:h-13 rounded-2xl bg-gradient-to-br from-amber-600 to-amber-700 text-white flex items-center justify-center shadow-md shadow-amber-600/20 shrink-0">
              <Truck className="w-6 h-6 sm:w-7 sm:h-7" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h1 className="font-black text-stone-900 text-base sm:text-lg tracking-tight leading-tight">
                  {config.warehouseName}
                </h1>
                <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-200">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                  المخزن مفتوح
                </span>
              </div>
              <p className="text-xs text-stone-500 mt-0.5 line-clamp-1 flex items-center gap-1">
                <MapPin className="w-3 h-3 text-stone-400 inline shrink-0" />
                {config.address}
              </p>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center gap-1.5 sm:gap-2">
            {/* Admin Login / Dashboard Button */}
            {onOpenAdmin && (
              <button
                onClick={onOpenAdmin}
                className={`px-2.5 py-1.5 sm:px-3 sm:py-2 rounded-xl flex items-center gap-1.5 text-xs font-bold transition-all shadow-xs cursor-pointer border ${
                  isAdminLoggedIn
                    ? 'bg-amber-950 hover:bg-stone-900 text-amber-300 border-amber-500/40 shadow-amber-900/20'
                    : 'bg-stone-900 hover:bg-stone-800 text-white border-stone-800'
                }`}
                title="لوحة تحكم صاحب المخزن (محمية برمز سري)"
              >
                {isAdminLoggedIn ? (
                  <ShieldCheck className="w-4 h-4 text-emerald-400" />
                ) : (
                  <Lock className="w-4 h-4 text-amber-400" />
                )}
                <span>
                  {isAdminLoggedIn ? 'لوحة الإدارة 🟢' : 'دخول المدير'}
                </span>
              </button>
            )}

            {/* Google Sheets Live Stock Sync Button */}
            <button
              onClick={onOpenGoogleSheets}
              className={`px-2.5 py-1.5 sm:px-3 sm:py-2 rounded-xl flex items-center gap-1.5 text-xs font-bold transition-all shadow-2xs cursor-pointer border ${
                sheetConfig.sheetUrl
                  ? 'bg-emerald-50 hover:bg-emerald-100 text-emerald-900 border-emerald-300'
                  : 'bg-stone-50 hover:bg-emerald-50 text-stone-700 hover:text-emerald-900 border-stone-200 hover:border-emerald-200'
              }`}
              title="ربط ومزامنة المخزون مع Google Sheets"
            >
              <FileSpreadsheet className={`w-4 h-4 ${sheetConfig.sheetUrl ? 'text-emerald-700' : 'text-stone-500'}`} />
              <span className="hidden sm:inline">
                {sheetConfig.sheetUrl ? 'Google Sheets (مربوط)' : 'Google Sheets'}
              </span>
              {sheetConfig.sheetUrl && (
                <span className="w-2 h-2 rounded-full bg-emerald-500 shrink-0"></span>
              )}
            </button>

            <a
              href={`tel:${config.warehousePhone}`}
              className="p-2 sm:px-3 sm:py-2 bg-stone-100 hover:bg-stone-200 text-stone-800 rounded-xl flex items-center gap-1.5 text-xs font-bold transition-colors"
              title="اتصال هاتف بالمبيعات"
            >
              <Phone className="w-4 h-4 text-stone-700" />
              <span className="hidden md:inline">اتصال</span>
            </a>

            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="p-2 sm:px-3 sm:py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl flex items-center gap-1.5 text-xs font-bold shadow-xs transition-colors"
              title="تواصل مباشر عبر واتساب"
            >
              <MessageSquare className="w-4 h-4" />
              <span className="hidden md:inline">واتساب</span>
            </a>

            <button
              onClick={onOpenInfo}
              className="p-2 bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-200 rounded-xl flex items-center gap-1.5 text-xs font-bold transition-colors"
              title="شروط ومعلومات المخزن"
            >
              <Info className="w-4 h-4 text-amber-700" />
              <span className="hidden sm:inline">معلومات المخزن</span>
            </button>

            <button
              onClick={onOpenSettings}
              className="p-2 text-stone-400 hover:text-stone-700 hover:bg-stone-100 rounded-xl transition-colors"
              title="إعدادات المخزن التجريبي"
              aria-label="إعدادات"
            >
              <Settings className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};
