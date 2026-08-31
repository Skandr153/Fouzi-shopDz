export type CategoryId = 
  | 'all'
  | 'sweets'
  | 'chocolates'
  | 'nuts'
  | 'chips'
  | 'biscuits'
  | 'drinks'
  | 'baking';

export type AvailabilityStatus = 'in_stock' | 'low_stock' | 'out_of_stock';

export interface Product {
  id: string;
  name: string;
  category: CategoryId;
  sku: string;
  brand: string;
  weight: string;
  priceUnit: number;       // سعر الحبة / القطعة بالجملة بالدينار الجزائري
  priceCarton: number;     // سعر الكرتونة بالجملة
  cartonPieces: number;    // عدد القطع في الكرتونة
  minOrderPieces: number;  // الحد الأدنى للطلب بالقطع
  availability: AvailabilityStatus;
  stockCartons: number;    // عدد الكراتين المتوفرة
  image: string;
  description: string;
  origin?: string;         // بلد المنشأ (مثلاً: محلي - الجزائر، بلجيكا، تركيا)
  barcode?: string;
  isPopular?: boolean;
  discountPercent?: number; // تخفيض إن وجد
}

export type OrderUnitType = 'carton' | 'unit';

export interface CartItem {
  product: Product;
  quantity: number;        // عدد الكراتين أو عدد الوحدات
  unitType: OrderUnitType; // 'carton' أو 'unit'
  unitPrice: number;       // السعر المطبق للوحدة الواحدة (سعر كرتونة أو سعر حبة)
  totalPrice: number;      // quantity * unitPrice
}

export type OrderStatus = 'pending' | 'processing' | 'shipping' | 'delivered' | 'received' | 'cancelled';

export interface OrderStatusStep {
  status: OrderStatus;
  label: string;
  description: string;
  timestamp: string;
  isDone: boolean;
}

export interface Order {
  id: string;              // مثال: ORD-2491
  createdAt: string;       // ISO or readable date
  customerName: string;    // اسم صاحب المحل / التاجر
  shopName: string;        // اسم المحل / السوبرماركت
  phone: string;           // رقم الهاتف
  wilaya: string;          // الولاية (رقم واسم)
  address: string;         // العنوان بالتفصيل / اسم البلدية والشارع
  notes?: string;          // ملاحظات خاصة بالطلب أو التوصيل
  items: CartItem[];
  subtotal: number;
  deliveryFee: number;
  total: number;
  status: OrderStatus;
  whatsappMessage?: string;
  statusHistory: {
    status: OrderStatus;
    timestamp: string;
    note: string;
  }[];
}

export interface Wilaya {
  code: string;
  nameAr: string;
  nameEn: string;
  deliveryFee: number;
  estimatedDays: string;
}

export interface Category {
  id: CategoryId;
  name: string;
  iconName: string;
  description: string;
}

export interface WarehouseConfig {
  warehouseName: string;
  warehouseSubtitle: string;
  warehousePhone: string;
  whatsappNumber: string;
  address: string;
  workingHours: string;
  minOrderAmount: number;
  isWarehouseOpen: boolean;
}
