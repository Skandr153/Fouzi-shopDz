import React, { useState } from 'react';
import { 
  X, 
  FileSpreadsheet, 
  RefreshCw, 
  CheckCircle2, 
  AlertCircle, 
  ExternalLink, 
  Copy, 
  Download, 
  HelpCircle,
  Sparkles,
  Layers,
  Check
} from 'lucide-react';
import { GoogleSheetConfig, fetchProductsFromGoogleSheet, generateSampleCsvContent } from '../services/googleSheetsService';
import { Product } from '../types';
import { safeCopyText } from '../utils/helpers';

interface GoogleSheetsModalProps {
  isOpen: boolean;
  onClose: () => void;
  config: GoogleSheetConfig;
  onSaveConfig: (newConfig: GoogleSheetConfig) => void;
  onSyncProducts: (products: Product[], config: GoogleSheetConfig) => void;
  currentProductsCount: number;
}

export const GoogleSheetsModal: React.FC<GoogleSheetsModalProps> = ({
  isOpen,
  onClose,
  config,
  onSaveConfig,
  onSyncProducts,
  currentProductsCount,
}) => {
  const [sheetUrl, setSheetUrl] = useState(config.sheetUrl);
  const [autoSync, setAutoSync] = useState(config.autoSync);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [copiedTemplate, setCopiedTemplate] = useState(false);
  const [showInstructions, setShowInstructions] = useState(false);

  if (!isOpen) return null;

  const handleSyncNow = async () => {
    if (!sheetUrl || !sheetUrl.trim()) {
      setErrorMsg('يرجى إدخال رابط جدول Google Sheet أولاً.');
      return;
    }

    setIsLoading(true);
    setErrorMsg(null);
    setSuccessMsg(null);

    try {
      const result = await fetchProductsFromGoogleSheet(sheetUrl.trim());
      const updatedConfig: GoogleSheetConfig = {
        sheetUrl: sheetUrl.trim(),
        autoSync,
        lastSyncedAt: new Date().toLocaleTimeString('fr-DZ', { hour: '2-digit', minute: '2-digit' }),
        syncStatus: 'success',
        totalSyncedCount: result.products.length,
      };

      onSyncProducts(result.products, updatedConfig);
      onSaveConfig(updatedConfig);
      setSuccessMsg(`تمت المزامنة بنجاح! تم استيراد وتحديث ${result.products.length} سلعة ومخزون.`);
      
      setTimeout(() => {
        setSuccessMsg(null);
      }, 4000);
    } catch (err: any) {
      setErrorMsg(err.message || 'تعذر تحميل البيانات من Google Sheet.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleCopyTemplate = () => {
    const content = generateSampleCsvContent();
    safeCopyText(content);
    setCopiedTemplate(true);
    setTimeout(() => setCopiedTemplate(false), 2500);
  };

  const handleDownloadTemplate = () => {
    const content = "\uFEFF" + generateSampleCsvContent(); // Add BOM for Excel Arabic support
    const blob = new Blob([content], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', 'نموذج_مخزون_Fouzi_Shop_Google_Sheets.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-stone-950/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4">
      <div 
        className="relative bg-white w-full max-w-xl rounded-3xl shadow-2xl border border-stone-200 overflow-hidden text-right animate-in fade-in zoom-in-95 duration-200 max-h-[90vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="p-4 sm:p-5 border-b border-stone-200 bg-gradient-to-r from-emerald-800 to-stone-900 text-white flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-emerald-500/30 border border-emerald-400/40 text-emerald-200 flex items-center justify-center shadow-xs shrink-0">
              <FileSpreadsheet className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base sm:text-lg font-black">الربط المباشر مع Google Sheets</h2>
                <span className="text-[10px] bg-emerald-600 text-white font-bold px-2 py-0.5 rounded-full">
                  Fiche de Stock
                </span>
              </div>
              <p className="text-xs text-emerald-100/80">
                تعديل السلع، الأسعار، عدد الكراتين والمخزون مباشرة من جدول الإكسل
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-xl text-stone-300 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
            aria-label="إغلاق"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Content */}
        <div className="p-4 sm:p-6 overflow-y-auto flex flex-col gap-4 text-xs">
          {/* Status Alert Banner */}
          {config.lastSyncedAt ? (
            <div className="p-3.5 bg-emerald-50 border border-emerald-200 rounded-2xl flex items-center justify-between gap-3 text-emerald-900">
              <div className="flex items-center gap-2.5">
                <div className="w-2.5 h-2.5 rounded-full bg-emerald-600 animate-pulse"></div>
                <div>
                  <span className="font-bold block">التطبيق متصل بجدول Google Sheets</span>
                  <span className="text-[11px] text-emerald-700">
                    آخر مزامنة ناجحة: اليوم في {config.lastSyncedAt} ({currentProductsCount} سلعة معروضة)
                  </span>
                </div>
              </div>
              <button
                type="button"
                onClick={handleSyncNow}
                disabled={isLoading}
                className="px-2.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-lg text-[11px] flex items-center gap-1 cursor-pointer transition-colors shadow-2xs"
              >
                <RefreshCw className={`w-3 h-3 ${isLoading ? 'animate-spin' : ''}`} />
                <span>تحديث فوري</span>
              </button>
            </div>
          ) : (
            <div className="p-3.5 bg-stone-50 border border-stone-200 rounded-2xl flex items-start gap-2.5 text-stone-700">
              <Sparkles className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
              <p className="leading-relaxed">
                يمكنك الآن إدارة مخزنك وتحديث أسعار الجملة وعدد الكراتين المتوفرة من هاتفك في أي وقت عبر تطبيق <strong>Google Sheets</strong> بدون الحاجة لتعديل أي برمجة!
              </p>
            </div>
          )}

          {/* Success / Error Messages */}
          {successMsg && (
            <div className="p-3 bg-emerald-600 text-white rounded-xl font-bold flex items-center gap-2 animate-in fade-in duration-200">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>{successMsg}</span>
            </div>
          )}

          {errorMsg && (
            <div className="p-3 bg-rose-50 border border-rose-200 text-rose-800 rounded-xl font-medium flex items-start gap-2 animate-in fade-in duration-200">
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
              <div className="flex-1">
                <strong className="block font-bold mb-0.5">حدث خطأ أثناء المزامنة:</strong>
                <p className="text-[11px] leading-relaxed">{errorMsg}</p>
              </div>
            </div>
          )}

          {/* Google Sheet URL Input */}
          <div className="flex flex-col gap-1.5">
            <label className="font-bold text-stone-800 flex items-center justify-between">
              <span>رابط جدول Google Sheet (Fiche de Stock):</span>
              <button
                type="button"
                onClick={() => setShowInstructions(!showInstructions)}
                className="text-amber-700 hover:text-amber-800 font-bold text-[11px] flex items-center gap-1 cursor-pointer"
              >
                <HelpCircle className="w-3.5 h-3.5" />
                <span>{showInstructions ? 'إخفاء طريقة الربط' : 'كيف أنشئ وأشارك الجدول؟'}</span>
              </button>
            </label>
            <div className="relative">
              <input
                type="url"
                dir="ltr"
                value={sheetUrl}
                onChange={(e) => setSheetUrl(e.target.value)}
                placeholder="https://docs.google.com/spreadsheets/d/1BxiMVs0XRA5nFMdKvBdBZjgmUUqptlbs74OgvE2upms/edit"
                className="w-full px-3.5 py-2.5 bg-stone-50 border border-stone-300 rounded-xl text-stone-900 font-mono text-xs focus:bg-white focus:outline-hidden focus:border-emerald-600 transition-colors"
              />
            </div>
            <p className="text-[10px] text-stone-500">
              انسخ رابط جدول الإكسل من شريط المتصفح أو رابط المشاركة (Share Link).
            </p>
          </div>

          {/* How to setup Google Sheet dropdown guidance */}
          {showInstructions && (
            <div className="p-4 bg-amber-50/70 border border-amber-200 rounded-2xl flex flex-col gap-2.5 animate-in fade-in duration-200">
              <h4 className="font-black text-amber-950 text-xs sm:text-sm flex items-center gap-1.5">
                <span>📋 خطوات تجهيز جدول Google Sheets (في دقيقة واحدة):</span>
              </h4>
              <ol className="flex flex-col gap-2 text-stone-800 list-decimal list-inside leading-relaxed text-[11px]">
                <li>
                  أنشئ جدولاً جديداً في <strong>Google Sheets</strong> أو نزّل النموذج الجاهز بالأسفل.
                </li>
                <li>
                  املأ أعمدة السلع (اسم السلعة، التصنيف، سعر الكرتونة، سعر الحبة، عدد القطع، المخزون، الحالة).
                </li>
                <li>
                  اضغط في الأعلى على زر <strong>مشاركة (Share)</strong> واجعله <strong>«أي شخص لديه الرابط يمكنه المشاهدة» (Anyone with the link can view)</strong>.
                </li>
                <li>
                  أو من القائمة: <strong>ملف (File) &gt; مشاركة (Share) &gt; نشر على الويب (Publish to web)</strong> واضغط نشر.
                </li>
                <li>
                  انسخ الرابط والصقه في الحقل أعلاه واضغط على <strong>«مزامنة وتحديث السلع فوراً»</strong>!
                </li>
              </ol>
            </div>
          )}

          {/* Ready-made Template Card */}
          <div className="p-3.5 bg-stone-50 border border-stone-200 rounded-2xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            <div>
              <strong className="block font-bold text-stone-900">قالب جدول جاهز ومصمم بالأعمدة:</strong>
              <p className="text-[11px] text-stone-500">
                يحتوي على أسماء الأعمدة المتوافقة باللغة العربية مع نماذج سلع المواد الغذائية والحلويات.
              </p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={handleCopyTemplate}
                className="px-2.5 py-1.5 bg-white hover:bg-stone-100 text-stone-700 border border-stone-300 rounded-xl font-bold flex items-center gap-1 cursor-pointer transition-colors shadow-2xs"
              >
                {copiedTemplate ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedTemplate ? 'تم النسخ!' : 'نسخ القالب'}</span>
              </button>
              <button
                type="button"
                onClick={handleDownloadTemplate}
                className="px-2.5 py-1.5 bg-stone-900 hover:bg-stone-800 text-white rounded-xl font-bold flex items-center gap-1 cursor-pointer transition-colors shadow-2xs"
              >
                <Download className="w-3.5 h-3.5" />
                <span>تحميل CSV</span>
              </button>
            </div>
          </div>

          {/* Auto-Sync Checkbox */}
          <div className="p-3 bg-stone-50 border border-stone-200 rounded-xl flex items-center justify-between">
            <label className="flex items-center gap-2 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={autoSync}
                onChange={(e) => setAutoSync(e.target.checked)}
                className="w-4 h-4 text-emerald-600 rounded-md focus:ring-emerald-500"
              />
              <span className="font-bold text-stone-800">
                تحديث السلع والمخزون تلقائياً عند فتح التطبيق
              </span>
            </label>
          </div>
        </div>

        {/* Modal Actions */}
        <div className="p-4 sm:p-5 border-t border-stone-200 bg-stone-50 flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleSyncNow}
            disabled={isLoading || !sheetUrl.trim()}
            className={`flex-1 py-3 px-4 rounded-xl font-black text-xs sm:text-sm flex items-center justify-center gap-2 shadow-sm transition-all cursor-pointer ${
              isLoading || !sheetUrl.trim()
                ? 'bg-stone-300 text-stone-500 cursor-not-allowed'
                : 'bg-emerald-700 hover:bg-emerald-800 text-white shadow-emerald-700/20'
            }`}
          >
            <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
            <span>{isLoading ? 'جاري الاتصال والتحميل...' : 'مزامنة وتحديث السلع فوراً'}</span>
          </button>
          <button
            type="button"
            onClick={onClose}
            className="py-3 px-5 bg-stone-200 hover:bg-stone-300 text-stone-800 font-bold rounded-xl transition-colors cursor-pointer"
          >
            إغلاق
          </button>
        </div>
      </div>
    </div>
  );
};
