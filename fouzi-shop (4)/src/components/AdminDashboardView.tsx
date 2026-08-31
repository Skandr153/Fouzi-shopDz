import React, { useState } from 'react';
import { 
  ShieldCheck, 
  Package, 
  Truck, 
  Clock, 
  CheckCircle2, 
  AlertCircle, 
  Search, 
  Phone, 
  MapPin, 
  Calendar, 
  DollarSign, 
  TrendingUp, 
  Filter, 
  FileSpreadsheet, 
  Settings, 
  LogOut, 
  ChevronDown, 
  ChevronUp, 
  ExternalLink, 
  MessageSquare, 
  Printer, 
  Check, 
  Copy, 
  Store,
  Layers,
  Sparkles,
  ShoppingBag,
  Trash2,
  Lock,
  KeyRound
} from 'lucide-react';
import { Order, OrderStatus, WarehouseConfig, Product } from '../types';
import { formatDZD, createWhatsAppLink, sanitizePhoneForWhatsApp, safeCopyText, formatOrderDate } from '../utils/helpers';
import { GoogleSheetConfig } from '../services/googleSheetsService';

interface AdminDashboardViewProps {
  orders: Order[];
  onUpdateOrderStatus: (orderId: string, nextStatus: OrderStatus) => void;
  onDeleteOrder: (orderId: string) => void;
  warehouseConfig: WarehouseConfig;
  onOpenSettings: () => void;
  onOpenGoogleSheets: () => void;
  sheetConfig: GoogleSheetConfig;
  products: Product[];
  onLogoutAdmin: () => void;
  onNavigateToCatalog: () => void;
}

export const AdminDashboardView: React.FC<AdminDashboardViewProps> = ({
  orders,
  onUpdateOrderStatus,
  onDeleteOrder,
  warehouseConfig,
  onOpenSettings,
  onOpenGoogleSheets,
  sheetConfig,
  products,
  onLogoutAdmin,
  onNavigateToCatalog,
}) => {
  const [filterQuery, setFilterQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [expandedOrderId, setExpandedOrderId] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [isChangingPin, setIsChangingPin] = useState(false);
  const [newPin, setNewPin] = useState('');
  const [pinChangeSuccess, setPinChangeSuccess] = useState(false);

  // Statistics
  const totalSales = orders
    .filter((o) => o.status !== 'cancelled')
    .reduce((acc, o) => acc + o.total, 0);

  const pendingOrdersCount = orders.filter((o) => o.status === 'pending').length;
  const processingOrdersCount = orders.filter((o) => o.status === 'processing').length;
  const shippingOrdersCount = orders.filter((o) => o.status === 'shipping').length;
  const completedOrdersCount = orders.filter((o) => o.status === 'delivered' || o.status === 'received').length;

  // Filtered Orders
  const filteredOrders = orders.filter((order) => {
    const matchesQuery =
      !filterQuery.trim() ||
      order.id.toLowerCase().includes(filterQuery.toLowerCase()) ||
      order.customerName.toLowerCase().includes(filterQuery.toLowerCase()) ||
      order.phone.includes(filterQuery.trim()) ||
      (order.shopName && order.shopName.toLowerCase().includes(filterQuery.toLowerCase())) ||
      order.wilaya.toLowerCase().includes(filterQuery.toLowerCase());

    const matchesStatus = statusFilter === 'all' || order.status === statusFilter;

    return matchesQuery && matchesStatus;
  });

  const handleCopy = (text: string, id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    safeCopyText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleSaveNewPin = (e: React.FormEvent) => {
    e.preventDefault();
    if (newPin.trim().length >= 4) {
      localStorage.setItem('wholesale_admin_pin', newPin.trim());
      setPinChangeSuccess(true);
      setTimeout(() => {
        setPinChangeSuccess(false);
        setIsChangingPin(false);
        setNewPin('');
      }, 2000);
    }
  };

  const getStatusBadge = (status: OrderStatus) => {
    switch (status) {
      case 'pending':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-black bg-amber-100 text-amber-900 border border-amber-300">
            <Clock className="w-3.5 h-3.5 text-amber-600 animate-spin" />
            <span>قيد المراجعة والمعالجة</span>
          </span>
        );
      case 'processing':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-black bg-blue-100 text-blue-900 border border-blue-300">
            <Package className="w-3.5 h-3.5 text-blue-600" />
            <span>جاري تجهيز الكراتين</span>
          </span>
        );
      case 'shipping':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-black bg-purple-100 text-purple-900 border border-purple-300">
            <Truck className="w-3.5 h-3.5 text-purple-600 animate-bounce" />
            <span>قيد الشحن والتوصيل</span>
          </span>
        );
      case 'delivered':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-black bg-emerald-100 text-emerald-900 border border-emerald-300">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
            <span>تم التوصيل إلى المحل</span>
          </span>
        );
      case 'received':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-black bg-emerald-600 text-white shadow-xs">
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>مكتمل ومستلم</span>
          </span>
        );
      case 'cancelled':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-black bg-rose-100 text-rose-900 border border-rose-300">
            <AlertCircle className="w-3.5 h-3.5 text-rose-600" />
            <span>طلب ملغي</span>
          </span>
        );
      default:
        return null;
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-3 sm:px-4 py-4 sm:py-6 flex flex-col gap-5 text-right">
      {/* Top Header Card */}
      <div className="bg-gradient-to-r from-stone-900 via-amber-950 to-stone-900 text-white rounded-3xl p-5 sm:p-6 shadow-xl border border-amber-500/20 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5 flex-wrap">
            <div className="w-10 h-10 rounded-2xl bg-amber-500/20 border border-amber-400/30 text-amber-300 flex items-center justify-center font-bold">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-lg sm:text-2xl font-black">لوحة تحكم المدير (Admin Dashboard)</h1>
                <span className="text-[10px] bg-emerald-600 text-white font-bold px-2 py-0.5 rounded-full">
                  جلسة نشطة 🟢
                </span>
              </div>
              <p className="text-xs text-stone-300">
                {warehouseConfig.warehouseName} • المنطقة الصناعية بالونزة، ولاية تبسة
              </p>
            </div>
          </div>
        </div>

        {/* Admin Quick Action Controls */}
        <div className="flex items-center gap-2 flex-wrap w-full md:w-auto justify-start md:justify-end">
          <button
            onClick={onOpenGoogleSheets}
            className="px-3 py-2 bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer shadow-xs"
          >
            <FileSpreadsheet className="w-4 h-4" />
            <span>Google Sheets</span>
          </button>

          <button
            onClick={onOpenSettings}
            className="px-3 py-2 bg-stone-800 hover:bg-stone-700 text-amber-200 border border-amber-500/30 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <Settings className="w-4 h-4" />
            <span>إعدادات المخزن</span>
          </button>

          <button
            onClick={() => setIsChangingPin(!isChangingPin)}
            className="px-3 py-2 bg-stone-800 hover:bg-stone-700 text-stone-300 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
            title="تغيير الرقم السري"
          >
            <KeyRound className="w-4 h-4 text-amber-400" />
            <span>تغيير الرمز السري</span>
          </button>

          <button
            onClick={onLogoutAdmin}
            className="px-3 py-2 bg-rose-600/90 hover:bg-rose-700 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer shadow-xs"
          >
            <LogOut className="w-4 h-4" />
            <span>تسجيل خروج</span>
          </button>
        </div>
      </div>

      {/* Change Admin PIN Modal/Box */}
      {isChangingPin && (
        <div className="p-4 bg-amber-50 border border-amber-300 rounded-2xl animate-in fade-in duration-200">
          <form onSubmit={handleSaveNewPin} className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            <div>
              <strong className="block font-black text-amber-950 text-xs">تغيير الرقم السري للوحة التحكم:</strong>
              <p className="text-[11px] text-amber-800">
                أدخل رمزاً سرياً جديداً مكوناً من 4 إلى 8 أرقام لحماية دخول المدير.
              </p>
            </div>
            <div className="flex items-center gap-2 w-full sm:w-auto">
              <input
                type="password"
                dir="ltr"
                value={newPin}
                onChange={(e) => setNewPin(e.target.value)}
                placeholder="الرمز السري الجديد"
                className="px-3 py-2 bg-white border border-amber-300 rounded-xl text-xs font-mono w-full sm:w-40 focus:outline-hidden focus:border-amber-600"
                required
                minLength={4}
              />
              <button
                type="submit"
                className="px-4 py-2 bg-amber-700 hover:bg-amber-800 text-white font-bold text-xs rounded-xl cursor-pointer shrink-0"
              >
                {pinChangeSuccess ? 'تم الحفظ!' : 'حفظ الرمز'}
              </button>
              <button
                type="button"
                onClick={() => setIsChangingPin(false)}
                className="px-3 py-2 bg-stone-200 hover:bg-stone-300 text-stone-800 font-bold text-xs rounded-xl cursor-pointer shrink-0"
              >
                إلغاء
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Metric Cards Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        {/* Total Revenue */}
        <div className="p-4 bg-white rounded-2xl border border-stone-200 shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between text-stone-500 mb-2">
            <span className="text-xs font-bold">إجمالي مبيعات الجملة</span>
            <div className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center">
              <TrendingUp className="w-4 h-4" />
            </div>
          </div>
          <div className="font-sans font-black text-lg sm:text-xl text-emerald-900">
            {formatDZD(totalSales)}
          </div>
          <span className="text-[10px] text-stone-400 mt-1">من {orders.length} طلبية مسجلة</span>
        </div>

        {/* Pending Orders */}
        <div className="p-4 bg-white rounded-2xl border border-stone-200 shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between text-stone-500 mb-2">
            <span className="text-xs font-bold">طلبات جديدة للمعالجة</span>
            <div className="w-8 h-8 rounded-xl bg-amber-50 text-amber-700 flex items-center justify-center">
              <Clock className="w-4 h-4" />
            </div>
          </div>
          <div className="font-sans font-black text-lg sm:text-xl text-amber-900">
            {pendingOrdersCount} طلبية
          </div>
          <span className="text-[10px] text-amber-700 mt-1">تتطلب تأكيد وتجهيز الكراتين</span>
        </div>

        {/* In Delivery */}
        <div className="p-4 bg-white rounded-2xl border border-stone-200 shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between text-stone-500 mb-2">
            <span className="text-xs font-bold">شحنات قيد الطريق</span>
            <div className="w-8 h-8 rounded-xl bg-purple-50 text-purple-700 flex items-center justify-center">
              <Truck className="w-4 h-4" />
            </div>
          </div>
          <div className="font-sans font-black text-lg sm:text-xl text-purple-900">
            {shippingOrdersCount} شحنة
          </div>
          <span className="text-[10px] text-purple-700 mt-1">في طريقها لولايات الشرق</span>
        </div>

        {/* Catalog Stock Items */}
        <div className="p-4 bg-white rounded-2xl border border-stone-200 shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between text-stone-500 mb-2">
            <span className="text-xs font-bold">أصناف السلع المعروضة</span>
            <div className="w-8 h-8 rounded-xl bg-blue-50 text-blue-700 flex items-center justify-center">
              <Layers className="w-4 h-4" />
            </div>
          </div>
          <div className="font-sans font-black text-lg sm:text-xl text-blue-900">
            {products.length} صنف
          </div>
          <span className="text-[10px] text-blue-700 mt-1">
            {sheetConfig.sheetUrl ? 'مربوطة بـ Google Sheets' : 'المخزون المحلي'}
          </span>
        </div>
      </div>

      {/* Orders Filter and Search Header */}
      <div className="bg-white p-4 rounded-2xl border border-stone-200 shadow-xs flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        {/* Search */}
        <div className="relative flex-1">
          <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none text-stone-400">
            <Search className="w-4 h-4" />
          </div>
          <input
            type="text"
            value={filterQuery}
            onChange={(e) => setFilterQuery(e.target.value)}
            placeholder="بحث برقم الطلب، اسم التاجر، رقم الهاتف، أو الولاية..."
            className="w-full pr-9 pl-3 py-2 bg-stone-50 border border-stone-200 rounded-xl text-xs font-medium text-stone-900 focus:bg-white focus:outline-hidden focus:border-amber-500 transition-colors"
          />
        </div>

        {/* Status Filter Tabs */}
        <div className="flex items-center gap-1 overflow-x-auto no-scrollbar pb-1 sm:pb-0">
          {[
            { id: 'all', label: `الكل (${orders.length})` },
            { id: 'pending', label: `جديدة (${pendingOrdersCount})` },
            { id: 'processing', label: `تجهيز (${processingOrdersCount})` },
            { id: 'shipping', label: `شحن (${shippingOrdersCount})` },
            { id: 'delivered', label: `مكتملة (${completedOrdersCount})` },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setStatusFilter(tab.id)}
              className={`px-2.5 py-1.5 rounded-xl text-[11px] font-bold shrink-0 transition-colors cursor-pointer ${
                statusFilter === tab.id
                  ? 'bg-amber-600 text-white'
                  : 'bg-stone-100 text-stone-600 hover:bg-stone-200'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Orders Management Table / Cards */}
      {filteredOrders.length === 0 ? (
        <div className="bg-white rounded-3xl border border-stone-200 p-8 text-center flex flex-col items-center justify-center">
          <Package className="w-12 h-12 text-stone-300 mb-2" />
          <h3 className="font-bold text-stone-800 text-sm">لا توجد طلبيات تطابق الفلتر</h3>
          <p className="text-xs text-stone-500 mt-1">جرب تغيير كلمة البحث أو حالة الطلبية.</p>
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          {filteredOrders.map((order) => {
            const isExpanded = expandedOrderId === order.id;
            const itemsCount = order.items.reduce((s, it) => s + it.quantity, 0);

            return (
              <div
                key={order.id}
                className="bg-white rounded-2xl border border-stone-200 shadow-xs overflow-hidden transition-all"
              >
                {/* Order Summary Line */}
                <div
                  onClick={() => setExpandedOrderId(isExpanded ? null : order.id)}
                  className="p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 cursor-pointer hover:bg-stone-50/70 select-none"
                >
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 rounded-xl bg-stone-900 text-amber-300 flex items-center justify-center font-mono font-bold text-xs shrink-0">
                      #{order.id.replace('ORD-', '')}
                    </div>

                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <strong className="font-black text-stone-900 text-xs sm:text-sm">
                          طلب #{order.id}
                        </strong>
                        <span className="text-[11px] font-bold text-stone-600 bg-stone-100 px-2 py-0.5 rounded-md">
                          📍 {order.wilaya}
                        </span>
                        {getStatusBadge(order.status)}
                      </div>

                      <div className="text-[11px] text-stone-500 flex items-center gap-3 mt-1 flex-wrap">
                        <span className="font-bold text-stone-800">
                          {order.customerName} {order.shopName ? `(${order.shopName})` : ''}
                        </span>
                        <span>•</span>
                        <a
                          href={`tel:${order.phone}`}
                          onClick={(e) => e.stopPropagation()}
                          className="text-stone-700 hover:text-amber-700 font-mono flex items-center gap-1"
                        >
                          <Phone className="w-3 h-3 text-stone-400" />
                          <span>{order.phone}</span>
                        </a>
                        <span>•</span>
                        <span>{formatOrderDate(order.createdAt)}</span>
                      </div>
                    </div>
                  </div>

                  {/* Price & Expand */}
                  <div className="flex items-center justify-between sm:justify-end gap-3 w-full sm:w-auto pt-2 sm:pt-0 border-t sm:border-t-0 border-stone-100">
                    <div className="text-left font-sans">
                      <span className="font-black text-sm sm:text-base text-amber-950 block">
                        {formatDZD(order.total)}
                      </span>
                      <span className="text-[10px] text-stone-400 block">
                        {itemsCount} كرتونة/قطعة
                      </span>
                    </div>

                    <div className="text-stone-400">
                      {isExpanded ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
                    </div>
                  </div>
                </div>

                {/* Expanded Details & Order Controls */}
                {isExpanded && (
                  <div className="p-4 bg-stone-50/60 border-t border-stone-200 flex flex-col gap-4 text-xs">
                    {/* Admin Status Changer Control */}
                    <div className="p-3 bg-amber-50/80 border border-amber-200 rounded-xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                      <div>
                        <strong className="font-black text-amber-950 text-xs flex items-center gap-1.5">
                          <Settings className="w-3.5 h-3.5 text-amber-700" />
                          <span>تحديث حالة الطلبية فوراً للزبون والمخزن:</span>
                        </strong>
                        <p className="text-[11px] text-stone-600 mt-0.5">
                          عند تغيير الحالة سيتمكن الزبون من متابعة تقدم شحن طلبيته تلقائياً.
                        </p>
                      </div>

                      <div className="flex items-center gap-1.5 flex-wrap">
                        {(
                          [
                            { id: 'pending', label: 'قيد المراجعة' },
                            { id: 'processing', label: 'تجهيز الكراتين' },
                            { id: 'shipping', label: 'قيد الشحن' },
                            { id: 'delivered', label: 'تم التوصيل' },
                            { id: 'received', label: 'مستلم من التاجر' },
                            { id: 'cancelled', label: 'إلغاء' },
                          ] as { id: OrderStatus; label: string }[]
                        ).map((st) => (
                          <button
                            key={st.id}
                            onClick={() => onUpdateOrderStatus(order.id, st.id)}
                            className={`px-2.5 py-1.5 rounded-lg text-[11px] font-bold cursor-pointer transition-all ${
                              order.status === st.id
                                ? 'bg-amber-600 text-white shadow-xs scale-102'
                                : 'bg-white text-stone-700 hover:bg-amber-100 border border-stone-200'
                            }`}
                          >
                            {st.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Customer & Address Details */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-3 bg-white rounded-xl border border-stone-200">
                      <div>
                        <span className="text-stone-400 block text-[10px]">بيانات التاجر والمحل:</span>
                        <p className="font-bold text-stone-900 text-xs sm:text-sm">
                          {order.customerName} {order.shopName ? `• محل: ${order.shopName}` : ''}
                        </p>
                        <div className="flex items-center gap-2 mt-1">
                          <a
                            href={`tel:${order.phone}`}
                            className="px-2.5 py-1 bg-stone-100 hover:bg-stone-200 text-stone-800 rounded-lg text-xs font-bold flex items-center gap-1 font-mono"
                          >
                            <Phone className="w-3 h-3 text-stone-600" />
                            <span>{order.phone}</span>
                          </a>
                          <a
                            href={`https://wa.me/${sanitizePhoneForWhatsApp(order.phone)}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="px-2.5 py-1 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-bold flex items-center gap-1"
                          >
                            <MessageSquare className="w-3 h-3" />
                            <span>واتساب التاجر</span>
                          </a>
                        </div>
                      </div>

                      <div>
                        <span className="text-stone-400 block text-[10px]">عنوان التسليم:</span>
                        <p className="font-bold text-stone-900">{order.wilaya}</p>
                        <p className="text-stone-600 text-xs">{order.address}</p>
                        {order.notes && (
                          <div className="mt-1 text-stone-600 bg-amber-50/60 p-1.5 rounded text-[11px] border border-amber-100">
                            <strong>ملاحظات:</strong> {order.notes}
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Items List */}
                    <div>
                      <h4 className="font-bold text-stone-800 text-xs mb-1.5">محتويات الطلبية من السلع:</h4>
                      <div className="bg-white border border-stone-200 rounded-xl overflow-hidden divide-y divide-stone-100">
                        {order.items.map((item, idx) => (
                          <div key={idx} className="p-2.5 flex items-center justify-between gap-2">
                            <div className="flex items-center gap-2 min-w-0">
                              <img
                                src={item.product.image}
                                alt={item.product.name}
                                className="w-9 h-9 rounded-lg object-cover bg-stone-100 shrink-0 border"
                              />
                              <div className="min-w-0">
                                <p className="font-bold text-stone-900 text-xs truncate">
                                  {item.product.name}
                                </p>
                                <span className="text-[10px] text-stone-500 font-mono">
                                  #{item.product.sku} • {item.quantity} {item.unitType === 'carton' ? 'كرتونة' : 'قطعة'}
                                </span>
                              </div>
                            </div>
                            <div className="text-left font-sans shrink-0">
                              <span className="font-bold text-xs text-amber-950">
                                {formatDZD(item.totalPrice)}
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Price Breakdown & Actions */}
                    <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pt-2 border-t border-stone-200">
                      <div className="text-stone-700 text-xs">
                        <span>المجموع: </span>
                        <strong className="text-amber-950 font-sans text-sm">{formatDZD(order.total)}</strong>
                        <span className="text-stone-400 text-[10px] mr-2">(التوصيل مجاني 0 د.ج كهدية)</span>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => {
                            if (window.confirm(`هل أنت متأكد من حذف الطلبية #${order.id} نهائياً؟`)) {
                              onDeleteOrder(order.id);
                            }
                          }}
                          className="px-3 py-1.5 bg-stone-100 hover:bg-rose-50 text-rose-700 hover:text-rose-800 rounded-xl text-xs font-bold flex items-center gap-1 border border-stone-200 transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>حذف الطلب</span>
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
