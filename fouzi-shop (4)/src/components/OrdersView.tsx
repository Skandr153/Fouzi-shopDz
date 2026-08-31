import React, { useState } from 'react';
import { 
  Package, 
  Search, 
  Clock, 
  Truck, 
  CheckCircle2, 
  PartyPopper, 
  AlertCircle, 
  Phone, 
  MapPin, 
  FileText, 
  RotateCcw, 
  Copy, 
  Check, 
  ChevronDown, 
  ChevronUp, 
  ShoppingBag,
  ExternalLink,
  MessageSquare,
  Sparkles
} from 'lucide-react';
import { Order, OrderStatus, CartItem, WarehouseConfig } from '../types';
import { formatDZD, createWhatsAppLink, generateWhatsAppMessage, formatOrderDate, safeCopyText } from '../utils/helpers';

interface OrdersViewProps {
  orders: Order[];
  onConfirmReceived: (orderId: string) => void;
  onUpdateStatusForDemo: (orderId: string, nextStatus: OrderStatus) => void;
  onReorder: (items: CartItem[]) => void;
  onNavigateToCatalog: () => void;
  warehouseConfig: WarehouseConfig;
}

export const OrdersView: React.FC<OrdersViewProps> = ({
  orders,
  onConfirmReceived,
  onUpdateStatusForDemo,
  onReorder,
  onNavigateToCatalog,
  warehouseConfig,
}) => {
  const [filterQuery, setFilterQuery] = useState('');
  const [expandedOrderId, setExpandedOrderId] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Filter orders by ID, customer name, or phone
  const filteredOrders = orders.filter((order) => {
    const q = filterQuery.trim().toLowerCase();
    if (!q) return true;
    return (
      order.id.toLowerCase().includes(q) ||
      order.phone.includes(q) ||
      order.customerName.toLowerCase().includes(q) ||
      (order.shopName && order.shopName.toLowerCase().includes(q))
    );
  });

  const getStatusBadge = (status: OrderStatus) => {
    switch (status) {
      case 'pending':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-amber-100 text-amber-900 border border-amber-300">
            <Clock className="w-3.5 h-3.5 text-amber-600 animate-spin" />
            <span>قيد المراجعة والمعالجة</span>
          </span>
        );
      case 'processing':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-blue-100 text-blue-900 border border-blue-300">
            <Package className="w-3.5 h-3.5 text-blue-600" />
            <span>جاري تجهيز الكراتين</span>
          </span>
        );
      case 'shipping':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-purple-100 text-purple-900 border border-purple-300">
            <Truck className="w-3.5 h-3.5 text-purple-600 animate-bounce" />
            <span>قيد الشحن والتوصيل</span>
          </span>
        );
      case 'delivered':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-900 border border-emerald-300">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
            <span>تم التوصيل إلى المحل</span>
          </span>
        );
      case 'received':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-black bg-emerald-600 text-white shadow-xs">
            <PartyPopper className="w-3.5 h-3.5" />
            <span>تم الاستلام بنجاح</span>
          </span>
        );
      case 'cancelled':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-stone-100 text-stone-700 border border-stone-300">
            <AlertCircle className="w-3.5 h-3.5 text-rose-500" />
            <span>ملغي</span>
          </span>
        );
      default:
        return null;
    }
  };

  const handleCopyId = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    safeCopyText(id);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-4 sm:py-6 flex flex-col gap-5">
      {/* Top Banner */}
      <div className="bg-gradient-to-br from-amber-600 to-amber-700 rounded-3xl p-5 sm:p-6 text-white shadow-md flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Package className="w-6 h-6 text-amber-200" />
            <h2 className="text-xl sm:text-2xl font-black">متابعة وتتبع الطلبيات</h2>
          </div>
          <p className="text-amber-100 text-xs sm:text-sm max-w-lg leading-relaxed">
            يمكنك هنا معرفة حالة تجهيز طلبيتك بالجملة، خط السير، وتأكيد استلامك للسلع فور وصولها.
          </p>
        </div>
        <button
          onClick={onNavigateToCatalog}
          className="px-4 py-2.5 bg-white text-stone-900 font-bold text-xs sm:text-sm rounded-xl shadow-xs hover:bg-amber-50 transition-colors cursor-pointer shrink-0 flex items-center gap-1.5"
        >
          <ShoppingBag className="w-4 h-4 text-amber-700" />
          <span>طلب بضاعة جديدة</span>
        </button>
      </div>

      {/* Search Bar for Orders */}
      <div className="relative">
        <div className="absolute inset-y-0 right-0 pr-3.5 flex items-center pointer-events-none text-stone-400">
          <Search className="w-4 h-4" />
        </div>
        <input
          type="text"
          value={filterQuery}
          onChange={(e) => setFilterQuery(e.target.value)}
          placeholder="ابحث برقم الطلب (مثال: ORD-1234) أو برقم الهاتف أو اسم المحل..."
          className="w-full pr-10 pl-4 py-3 bg-white border border-stone-200 rounded-2xl text-xs sm:text-sm font-medium text-stone-900 placeholder:text-stone-400 focus:outline-hidden focus:border-amber-500 focus:ring-2 focus:ring-amber-500/20 shadow-xs"
        />
      </div>

      {/* Orders List */}
      {filteredOrders.length === 0 ? (
        <div className="bg-white rounded-3xl border border-stone-200 p-8 sm:p-12 text-center flex flex-col items-center justify-center">
          <div className="w-20 h-20 rounded-full bg-amber-50 border border-amber-100 flex items-center justify-center mb-4">
            <Package className="w-10 h-10 text-amber-600/70" />
          </div>
          <h3 className="font-black text-stone-900 text-lg mb-1">لا توجد طلبات سابقة</h3>
          <p className="text-xs sm:text-sm text-stone-500 max-w-sm mb-6 leading-relaxed">
            {filterQuery
              ? 'لم يتم العثور على أي طلب يطابق معايير البحث المدخلة.'
              : 'لم تقم بإرسال أي طلبية شراء بعد. تصفح المعرض وأرسل أول طلبية لمخزن الجملة الآن.'}
          </p>
          <button
            onClick={onNavigateToCatalog}
            className="px-6 py-3 bg-amber-600 hover:bg-amber-700 text-white font-bold text-sm rounded-xl shadow-md transition-colors cursor-pointer"
          >
            تصفح سلع المخزن الآن
          </button>
        </div>
      ) : (
        <div className="flex flex-col gap-4">
          {filteredOrders.map((order) => {
            const isExpanded = expandedOrderId === order.id;
            const itemsCount = order.items.reduce((s, it) => s + it.quantity, 0);
            const isReceived = order.status === 'received';
            const isDeliveredOrShipping = order.status === 'delivered' || order.status === 'shipping';

            return (
              <div
                key={order.id}
                className={`bg-white rounded-3xl border transition-all duration-200 overflow-hidden shadow-xs ${
                  isReceived
                    ? 'border-emerald-200'
                    : 'border-stone-200 hover:border-amber-400'
                }`}
              >
                {/* Order Card Header */}
                <div
                  onClick={() => setExpandedOrderId(isExpanded ? null : order.id)}
                  className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 cursor-pointer select-none bg-stone-50/50 hover:bg-stone-50 transition-colors"
                >
                  <div className="flex items-start gap-3">
                    <div className="w-11 h-11 rounded-2xl bg-amber-100 text-amber-900 flex items-center justify-center font-bold text-sm shrink-0 border border-amber-200">
                      #{order.id.replace('ORD-', '')}
                    </div>

                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-black text-sm sm:text-base text-stone-900">
                          طلب #{order.id}
                        </span>
                        <button
                          onClick={(e) => handleCopyId(order.id, e)}
                          className="text-[11px] text-stone-400 hover:text-stone-700 flex items-center gap-0.5 bg-white border border-stone-200 px-1.5 py-0.5 rounded cursor-pointer"
                          title="نسخ رقم الطلب"
                        >
                          {copiedId === order.id ? (
                            <Check className="w-3 h-3 text-emerald-600" />
                          ) : (
                            <Copy className="w-3 h-3" />
                          )}
                          <span>{copiedId === order.id ? 'تم' : 'نسخ'}</span>
                        </button>
                      </div>

                      <div className="text-xs text-stone-500 flex items-center gap-3 mt-1 flex-wrap">
                        <span className="flex items-center gap-1">
                          <Clock className="w-3 h-3 text-stone-400" />
                          {formatOrderDate(order.createdAt)}
                        </span>
                        <span>•</span>
                        <span className="font-medium text-stone-700">
                          {order.customerName} {order.shopName ? `(${order.shopName})` : ''}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Status and Total */}
                  <div className="flex items-center justify-between sm:justify-end gap-3 pt-2 sm:pt-0 border-t sm:border-t-0 border-stone-200">
                    <div>{getStatusBadge(order.status)}</div>

                    <div className="text-left font-sans">
                      <span className="font-black text-sm sm:text-base text-amber-950 block">
                        {formatDZD(order.total)}
                      </span>
                      <span className="text-[11px] text-stone-400 block">
                        {itemsCount} كرتونة/قطعة
                      </span>
                    </div>

                    <div className="text-stone-400">
                      {isExpanded ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
                    </div>
                  </div>
                </div>

                {/* Tracking Visual Pipeline Bar */}
                <div className="px-4 sm:px-6 py-3 bg-white border-t border-b border-stone-100">
                  <div className="text-xs font-bold text-stone-700 mb-2">مراحل سير الطلبية:</div>
                  <div className="grid grid-cols-4 gap-1 sm:gap-2 text-center text-[10px] sm:text-xs">
                    {/* Step 1: Processing */}
                    <div
                      className={`p-2 rounded-xl flex flex-col items-center gap-1 ${
                        ['pending', 'processing', 'shipping', 'delivered', 'received'].includes(
                          order.status
                        )
                          ? 'bg-amber-50 text-amber-950 font-bold border border-amber-200'
                          : 'bg-stone-50 text-stone-400'
                      }`}
                    >
                      <Clock className="w-4 h-4 text-amber-600" />
                      <span>المراجعة والتجهيز</span>
                    </div>

                    {/* Step 2: Shipping */}
                    <div
                      className={`p-2 rounded-xl flex flex-col items-center gap-1 ${
                        ['shipping', 'delivered', 'received'].includes(order.status)
                          ? 'bg-purple-50 text-purple-950 font-bold border border-purple-200'
                          : 'bg-stone-50 text-stone-400'
                      }`}
                    >
                      <Truck className="w-4 h-4 text-purple-600" />
                      <span>قيد التوصيل</span>
                    </div>

                    {/* Step 3: Delivered */}
                    <div
                      className={`p-2 rounded-xl flex flex-col items-center gap-1 ${
                        ['delivered', 'received'].includes(order.status)
                          ? 'bg-blue-50 text-blue-950 font-bold border border-blue-200'
                          : 'bg-stone-50 text-stone-400'
                      }`}
                    >
                      <CheckCircle2 className="w-4 h-4 text-blue-600" />
                      <span>وصل للمحل</span>
                    </div>

                    {/* Step 4: Received / Confirmed */}
                    <div
                      className={`p-2 rounded-xl flex flex-col items-center gap-1 ${
                        order.status === 'received'
                          ? 'bg-emerald-600 text-white font-black shadow-xs'
                          : 'bg-stone-50 text-stone-400'
                      }`}
                    >
                      <PartyPopper className="w-4 h-4" />
                      <span>تم الاستلام</span>
                    </div>
                  </div>
                </div>

                {/* Confirm Receipt Call-to-Action */}
                {order.status !== 'received' && order.status !== 'cancelled' && (
                  <div className="p-4 bg-amber-50/70 border-b border-amber-200/60 flex flex-col sm:flex-row items-center justify-between gap-3">
                    <div className="text-xs">
                      <h4 className="font-black text-amber-950 flex items-center gap-1.5">
                        <Sparkles className="w-4 h-4 text-amber-600" />
                        <span>هل وصلت الشحنة إلى محلك؟</span>
                      </h4>
                      <p className="text-stone-600 text-[11px] mt-0.5">
                        اضغط لتأكيد استلام الكراتين وإشعار المخزن بإتمام العملية.
                      </p>
                    </div>

                    <button
                      onClick={() => onConfirmReceived(order.id)}
                      className="w-full sm:w-auto px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-black text-xs sm:text-sm rounded-xl shadow-md hover:shadow-lg flex items-center justify-center gap-2 transition-all cursor-pointer active:scale-98"
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      <span>تأكيد استلام الطلبية الآن</span>
                    </button>
                  </div>
                )}

                {/* Thank You Note if received */}
                {isReceived && (
                  <div className="p-3.5 bg-emerald-50 text-emerald-900 text-xs flex items-center gap-2 border-b border-emerald-100">
                    <PartyPopper className="w-5 h-5 text-emerald-600 shrink-0" />
                    <div>
                      <strong>شكراً لتعاملك مع مخزننا!</strong> تم تأكيد استلام الشحنة وإغلاق الفاتورة بنجاح.
                    </div>
                  </div>
                )}

                {/* Expanded Details Section */}
                {isExpanded && (
                  <div className="p-4 sm:p-5 bg-white flex flex-col gap-4 text-xs">
                    {/* Customer & Location summary */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 p-3.5 bg-stone-50 rounded-2xl border border-stone-200">
                      <div>
                        <span className="text-stone-400 block text-[11px]">بيانات التاجر:</span>
                        <p className="font-bold text-stone-900 text-xs sm:text-sm">
                          {order.customerName} {order.shopName ? `• ${order.shopName}` : ''}
                        </p>
                        <p className="text-stone-600 font-mono mt-0.5">{order.phone}</p>
                      </div>
                      <div>
                        <span className="text-stone-400 block text-[11px]">عنوان التسليم:</span>
                        <p className="font-bold text-stone-900">{order.wilaya}</p>
                        <p className="text-stone-600">{order.address}</p>
                      </div>
                      {order.notes && (
                        <div className="sm:col-span-2 pt-2 border-t border-stone-200 text-stone-600">
                          <span className="font-bold text-stone-700">ملاحظات: </span>
                          {order.notes}
                        </div>
                      )}
                    </div>

                    {/* Items Breakdown Table */}
                    <div>
                      <h4 className="font-bold text-stone-800 text-xs mb-2">قائمة السلع والكراتين:</h4>
                      <div className="border border-stone-200 rounded-2xl overflow-hidden divide-y divide-stone-100">
                        {order.items.map((item, idx) => (
                          <div key={idx} className="p-3 flex items-center justify-between gap-2 hover:bg-stone-50">
                            <div className="flex items-center gap-2.5 min-w-0">
                              <img
                                src={item.product.image}
                                alt={item.product.name}
                                className="w-10 h-10 rounded-lg object-cover bg-stone-100 shrink-0 border"
                              />
                              <div className="min-w-0">
                                <p className="font-bold text-stone-900 text-xs truncate">
                                  {item.product.name}
                                </p>
                                <div className="text-[11px] text-stone-500 flex items-center gap-2">
                                  <span className="font-mono">#{item.product.sku}</span>
                                  <span>•</span>
                                  <span>
                                    {item.quantity} {item.unitType === 'carton' ? 'كرتونة' : 'قطعة'}
                                  </span>
                                </div>
                              </div>
                            </div>
                            <div className="text-left font-sans shrink-0">
                              <span className="font-black text-xs text-amber-950">
                                {formatDZD(item.totalPrice)}
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Cost summary */}
                    <div className="p-3.5 bg-stone-50 rounded-2xl border border-stone-200 flex flex-col gap-1.5">
                      <div className="flex items-center justify-between text-stone-600">
                        <span>المجموع الفرعي:</span>
                        <span className="font-bold text-stone-800 font-sans">{formatDZD(order.subtotal)}</span>
                      </div>
                      <div className="flex items-center justify-between text-stone-600">
                        <span>مصاريف التوصيل ({order.wilaya}):</span>
                        <span className="font-bold text-stone-800 font-sans">{formatDZD(order.deliveryFee)}</span>
                      </div>
                      <div className="pt-2 border-t border-stone-200 flex items-center justify-between font-black text-sm text-stone-900">
                        <span>المجموع الإجمالي:</span>
                        <span className="text-amber-950 font-sans text-base">{formatDZD(order.total)}</span>
                      </div>
                    </div>

                    {/* Card Actions: WhatsApp re-send / Reorder / Demo simulation */}
                    <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
                      <div className="flex items-center gap-2 flex-wrap">
                        <button
                          onClick={() => onReorder(order.items)}
                          className="px-3 py-2 bg-amber-600 hover:bg-amber-700 text-white rounded-xl font-bold text-xs flex items-center gap-1.5 shadow-xs cursor-pointer"
                        >
                          <RotateCcw className="w-3.5 h-3.5" />
                          <span>إعادة طلب نفس البضاعة</span>
                        </button>

                        {order.whatsappMessage && (
                          <a
                            href={createWhatsAppLink(warehouseConfig.whatsappNumber, order.whatsappMessage)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="px-3 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold text-xs flex items-center gap-1.5 shadow-xs"
                          >
                            <MessageSquare className="w-3.5 h-3.5" />
                            <span>مراسلة المخزن بالواتساب</span>
                          </a>
                        )}
                      </div>

                      {/* Demo Status Switcher (for testing the application lifecycle) */}
                      <div className="flex items-center gap-1 text-[11px] bg-stone-100 p-1 rounded-xl border border-stone-200">
                        <span className="text-stone-500 px-1 font-semibold">محاكاة الحالة:</span>
                        {(['pending', 'shipping', 'delivered', 'received'] as OrderStatus[]).map((st) => (
                          <button
                            key={st}
                            onClick={() => onUpdateStatusForDemo(order.id, st)}
                            className={`px-2 py-0.5 rounded-lg text-[10px] font-bold cursor-pointer transition-colors ${
                              order.status === st
                                ? 'bg-amber-600 text-white'
                                : 'text-stone-600 hover:bg-white'
                            }`}
                          >
                            {st === 'pending' && 'معالجة'}
                            {st === 'shipping' && 'شحن'}
                            {st === 'delivered' && 'توصيل'}
                            {st === 'received' && 'استلام'}
                          </button>
                        ))}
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
