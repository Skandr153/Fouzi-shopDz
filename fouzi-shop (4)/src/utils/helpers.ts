import { CartItem, Order, WarehouseConfig } from '../types';

export const DEFAULT_WAREHOUSE_CONFIG: WarehouseConfig = {
  warehouseName: 'Fouzi Shop',
  warehouseSubtitle: 'لتوزيع المواد الغذائية والحلويات بالجملة ونصف الجملة',
  warehousePhone: '0550123456',
  whatsappNumber: '213550123456',
  address: 'المنطقة الصناعية بالونزة، ولاية تبسة',
  workingHours: 'السبت - الخميس: 08:00 صباحاً - 05:30 مساءً',
  minOrderAmount: 5000, // 5000 دج الحد الأدنى للطلب بالجملة
  isWarehouseOpen: true,
};

// Format currency to Algerian Dinar
export function formatCurrency(amount: number): string {
  try {
    return (amount || 0).toLocaleString('fr-DZ') + ' د.ج';
  } catch {
    return `${amount || 0} د.ج`;
  }
}

// Simple English digits formatter if preferred
export function formatDZD(amount: number): string {
  try {
    return `${(amount || 0).toLocaleString('fr-DZ')} دج`;
  } catch {
    return `${amount || 0} دج`;
  }
}

// Algerian phone number validation (05, 06, 07 followed by 8 digits, or with 213 prefix)
export function isValidAlgerianPhone(phone: string): boolean {
  const clean = phone.replace(/[\s\-\(\)]/g, '');
  const dzRegex = /^(0)(5|6|7)[0-9]{8}$|^(\+213|00213|213)(5|6|7)[0-9]{8}$/;
  return dzRegex.test(clean);
}

// Clean phone number for WhatsApp URL (international format without +)
export function sanitizePhoneForWhatsApp(phone: string): string {
  let clean = phone.replace(/[^0-9]/g, '');
  if (clean.startsWith('0')) {
    clean = '213' + clean.substring(1);
  } else if (!clean.startsWith('213')) {
    clean = '213' + clean;
  }
  return clean;
}

// Format date and time safely
export function formatOrderDate(dateString: string): string {
  try {
    const d = new Date(dateString);
    if (isNaN(d.getTime())) return dateString || '';
    return `${d.toLocaleDateString('fr-DZ')} ${d.toLocaleTimeString('fr-DZ', { hour: '2-digit', minute: '2-digit' })}`;
  } catch {
    return dateString || '';
  }
}

// Copy text safely with fallback for sandboxed iframes
export async function safeCopyText(text: string): Promise<boolean> {
  try {
    if (navigator?.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // fallback
  }

  try {
    const textArea = document.createElement('textarea');
    textArea.value = text;
    textArea.style.position = 'fixed';
    textArea.style.left = '-999999px';
    textArea.style.top = '-999999px';
    document.body.appendChild(textArea);
    textArea.focus();
    textArea.select();
    const successful = document.execCommand('copy');
    document.body.removeChild(textArea);
    return successful;
  } catch {
    return false;
  }
}

// Generate formatted WhatsApp invoice message
export function generateWhatsAppMessage(order: Order, warehouse: WarehouseConfig): string {
  const itemsText = (order.items || [])
    .map((item, index) => {
      const unitLabel = item.unitType === 'carton' ? 'كرتونة' : 'قطعة/حبة';
      const piecesInfo = item.unitType === 'carton' ? ` (${item.product.cartonPieces} حبة/كرتونة)` : '';
      return `${index + 1}. *${item.product.name}*\n   - الكود: \`${item.product.sku}\`\n   - الكمية: *${item.quantity} ${unitLabel}*${piecesInfo}\n   - السعر: ${item.totalPrice?.toLocaleString?.() || item.totalPrice} دج`;
    })
    .join('\n\n');

  const notesSection = order.notes?.trim() ? `\n📝 *ملاحظات الزبون:* ${order.notes.trim()}` : '';

  const deliveryText = order.deliveryFee === 0 
    ? '0 د.ج (توصيل مجاني كهدية من المخزن 🎁)' 
    : `${order.deliveryFee?.toLocaleString?.() || order.deliveryFee} د.ج`;

  const dateFormatted = formatOrderDate(order.createdAt);

  const message = `🛒 *طلب شراء جديد من المعرض الرقمي (B2B)*
━━━━━━━━━━━━━━━━━━━
🔖 *رقم الطلب:* #${order.id}
📅 *التاريخ:* ${dateFormatted}

👤 *بيانات المحل / الزبون:*
- *اسم التاجر:* ${order.customerName}
- *اسم المحل:* ${order.shopName || 'غير محدد'}
- *رقم الهاتف:* ${order.phone}
- *الولاية:* ${order.wilaya}
- *العنوان:* ${order.address}${notesSection}

📦 *قائمة السلع المطلوبة:*
━━━━━━━━━━━━━━━━━━━
${itemsText}
━━━━━━━━━━━━━━━━━━━
💰 *المجموع الفرعي للسلع:* ${order.subtotal?.toLocaleString?.() || order.subtotal} د.ج
🚚 *مصاريف الشحن والتوصيل:* ${deliveryText}
✨ *المجموع الإجمالي الواجب دفعه:* *${order.total?.toLocaleString?.() || order.total} د.ج*
━━━━━━━━━━━━━━━━━━━
📍 *مخزن الاستلام والتوزيع:* ${warehouse.warehouseName} (المنطقة الصناعية بالونزة، ولاية تبسة)
يرجى تأكيد الطلبية وتحديد موعد الشحن. شكراً لكم!`;

  return message;
}

// Generate WhatsApp Link
export function createWhatsAppLink(phone: string, text: string): string {
  const cleanPhone = sanitizePhoneForWhatsApp(phone);
  return `https://wa.me/${cleanPhone}?text=${encodeURIComponent(text)}`;
}

// LocalStorage helpers
export const STORAGE_KEYS = {
  CART: 'wholesale_catalog_cart_v1',
  ORDERS: 'wholesale_catalog_orders_v1',
  CUSTOMER: 'wholesale_customer_info_v1',
  CONFIG: 'wholesale_warehouse_config_v1',
  SHEET_CONFIG: 'wholesale_google_sheet_config_v1',
  SYNCED_PRODUCTS: 'wholesale_synced_products_v1',
};
