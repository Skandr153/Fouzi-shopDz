import React, { useState, useEffect, useMemo } from 'react';
import { 
  Header 
} from './components/Header';
import { 
  CategoryChips 
} from './components/CategoryChips';
import { 
  SearchBar, 
  SortOption 
} from './components/SearchBar';
import { 
  ProductCard 
} from './components/ProductCard';
import { 
  ProductDetailModal 
} from './components/ProductDetailModal';
import { 
  CartDrawer 
} from './components/CartDrawer';
import { 
  CheckoutModal 
} from './components/CheckoutModal';
import { 
  OrderSuccessModal 
} from './components/OrderSuccessModal';
import { 
  OrdersView 
} from './components/OrdersView';
import { 
  WarehouseInfoModal 
} from './components/WarehouseInfoModal';
import { 
  SettingsModal 
} from './components/SettingsModal';
import { 
  GoogleSheetsModal 
} from './components/GoogleSheetsModal';
import { 
  AdminLoginModal 
} from './components/AdminLoginModal';
import { 
  AdminDashboardView 
} from './components/AdminDashboardView';
import { 
  BottomNav, 
  ActiveTab 
} from './components/BottomNav';
import { 
  ToastContainer, 
  ToastMessage 
} from './components/Toast';

import { 
  Product, 
  CategoryId, 
  CartItem, 
  Order, 
  OrderStatus, 
  OrderUnitType, 
  WarehouseConfig 
} from './types';
import { CATEGORIES } from './data/categories';
import { INITIAL_PRODUCTS } from './data/products';
import { 
  DEFAULT_WAREHOUSE_CONFIG, 
  STORAGE_KEYS, 
  formatDZD 
} from './utils/helpers';
import {
  GoogleSheetConfig,
  DEFAULT_SHEET_CONFIG,
  fetchProductsFromGoogleSheet,
} from './services/googleSheetsService';

import { 
  PackageSearch, 
  Sparkles, 
  Truck, 
  ShieldCheck, 
  PhoneCall, 
  ShoppingBag,
  Store,
  Layers,
  FileSpreadsheet
} from 'lucide-react';

export default function App() {
  // Google Sheets Config
  const [sheetConfig, setSheetConfig] = useState<GoogleSheetConfig>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.SHEET_CONFIG);
      return saved ? JSON.parse(saved) : DEFAULT_SHEET_CONFIG;
    } catch {
      return DEFAULT_SHEET_CONFIG;
    }
  });

  // Products & Configuration (Initialized with Synced Products if available, else INITIAL_PRODUCTS)
  const [products, setProducts] = useState<Product[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.SYNCED_PRODUCTS);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed;
        }
      }
    } catch {
      // fallback
    }
    return INITIAL_PRODUCTS;
  });

  const [warehouseConfig, setWarehouseConfig] = useState<WarehouseConfig>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.CONFIG);
      if (saved) {
        const parsed = JSON.parse(saved);
        let updated = { ...parsed };
        if (!parsed.warehouseName || parsed.warehouseName === 'مخزن النور للحلويات والمواد الغذائية بالجملة') {
          updated = { ...updated, warehouseName: DEFAULT_WAREHOUSE_CONFIG.warehouseName, warehouseSubtitle: DEFAULT_WAREHOUSE_CONFIG.warehouseSubtitle };
        }
        if (!parsed.address || parsed.address.includes('وادي السمار')) {
          updated = { ...updated, address: DEFAULT_WAREHOUSE_CONFIG.address };
        }
        return updated;
      }
      return DEFAULT_WAREHOUSE_CONFIG;
    } catch {
      return DEFAULT_WAREHOUSE_CONFIG;
    }
  });

  // Navigation & Filtering State
  const [activeTab, setActiveTab] = useState<ActiveTab>('catalog');
  const [selectedCategory, setSelectedCategory] = useState<CategoryId>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [sortOption, setSortOption] = useState<SortOption>('default');
  const [onlyInStock, setOnlyInStock] = useState<boolean>(false);

  // Cart State
  const [cartItems, setCartItems] = useState<CartItem[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.CART);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  // Orders State (initialize with 1 realistic initial order for demo tracking showcase)
  const [orders, setOrders] = useState<Order[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.ORDERS);
      if (saved) return JSON.parse(saved);
    } catch {
      // ignore
    }

    // Default sample order so the user sees order tracking immediately
    const sampleOrder: Order = {
      id: 'ORD-5542',
      createdAt: new Date(Date.now() - 3600 * 1000 * 5).toISOString(),
      customerName: 'أحمد بن علي',
      shopName: 'سوبرماركت التوفيق',
      phone: '0555123456',
      wilaya: '16 - الجزائر العاصمة',
      address: 'بلدية الحراش، شارع الاستقلال رقم 14',
      notes: 'يرجى التوصيل خلال الصباح وتوفير فاتورة تجارية.',
      items: [
        {
          product: INITIAL_PRODUCTS[0],
          quantity: 2,
          unitType: 'carton',
          unitPrice: INITIAL_PRODUCTS[0].priceCarton,
          totalPrice: INITIAL_PRODUCTS[0].priceCarton * 2,
        },
        {
          product: INITIAL_PRODUCTS[2],
          quantity: 1,
          unitType: 'carton',
          unitPrice: INITIAL_PRODUCTS[2].priceCarton,
          totalPrice: INITIAL_PRODUCTS[2].priceCarton * 1,
        },
      ],
      subtotal: INITIAL_PRODUCTS[0].priceCarton * 2 + INITIAL_PRODUCTS[2].priceCarton,
      deliveryFee: 400,
      total: INITIAL_PRODUCTS[0].priceCarton * 2 + INITIAL_PRODUCTS[2].priceCarton + 400,
      status: 'shipping',
      statusHistory: [
        {
          status: 'pending',
          timestamp: new Date(Date.now() - 3600 * 1000 * 5).toISOString(),
          note: 'تم إنشاء الطلب بنجاح',
        },
        {
          status: 'shipping',
          timestamp: new Date(Date.now() - 3600 * 1000 * 2).toISOString(),
          note: 'شاحنة التوزيع في الطريق إلى المحل',
        },
      ],
    };
    return [sampleOrder];
  });

  // Modal Dialogs State
  const [selectedProductForDetail, setSelectedProductForDetail] = useState<Product | null>(null);
  const [isCartOpen, setIsCartOpen] = useState<boolean>(false);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState<boolean>(false);
  const [isSuccessOpen, setIsSuccessOpen] = useState<boolean>(false);
  const [lastPlacedOrder, setLastPlacedOrder] = useState<Order | null>(null);
  const [isWarehouseInfoOpen, setIsWarehouseInfoOpen] = useState<boolean>(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState<boolean>(false);
  const [isGoogleSheetsOpen, setIsGoogleSheetsOpen] = useState<boolean>(false);
  const [isAdminLoginOpen, setIsAdminLoginOpen] = useState<boolean>(false);
  const [isAdminLoggedIn, setIsAdminLoggedIn] = useState<boolean>(() => {
    try {
      return sessionStorage.getItem('wholesale_admin_auth') === 'true';
    } catch {
      return false;
    }
  });

  const handleAdminLoginSuccess = () => {
    setIsAdminLoggedIn(true);
    try {
      sessionStorage.setItem('wholesale_admin_auth', 'true');
    } catch {
      // ignore
    }
    setActiveTab('admin');
    addToast('success', 'مرحباً بك يا صاحب المخزن!', 'تم تسجيل دخول المدير بنجاح. يمكنك الآن إدارة كافة الطلبيات.');
  };

  const handleAdminLogout = () => {
    setIsAdminLoggedIn(false);
    try {
      sessionStorage.removeItem('wholesale_admin_auth');
    } catch {
      // ignore
    }
    setActiveTab('catalog');
    addToast('info', 'تم تسجيل الخروج', 'تم قفل لوحة تحكم المدير.');
  };

  const handleUpdateOrderStatus = (orderId: string, nextStatus: OrderStatus) => {
    setOrders((prev) =>
      prev.map((o) => {
        if (o.id === orderId) {
          const updatedHistory = [
            ...(o.statusHistory || []),
            {
              status: nextStatus,
              timestamp: new Date().toISOString(),
              note: `تم تحديث الحالة بواسطة المدير إلى (${nextStatus})`,
            },
          ];
          return {
            ...o,
            status: nextStatus,
            statusHistory: updatedHistory,
          };
        }
        return o;
      })
    );
    addToast('success', `تم تحديث الطلب #${orderId}`, `الحالة الجديدة: ${nextStatus}`);
  };

  const handleDeleteOrder = (orderId: string) => {
    setOrders((prev) => prev.filter((o) => o.id !== orderId));
    addToast('info', 'تم حذف الطلبية', `تم إزالة الطلبية #${orderId} من النظام.`);
  };

  // Toast Notifications
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const addToast = (type: 'success' | 'error' | 'info', title: string, message?: string) => {
    const id = `${Date.now()}-${Math.random()}`;
    setToasts((prev) => [...prev, { id, type, title, message }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4000);
  };

  const dismissToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  // Sync Sheet Config to LocalStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.SHEET_CONFIG, JSON.stringify(sheetConfig));
    } catch {
      // ignore
    }
  }, [sheetConfig]);

  // Background Auto-Sync from Google Sheets on Mount if configured
  useEffect(() => {
    if (sheetConfig.sheetUrl && sheetConfig.autoSync) {
      fetchProductsFromGoogleSheet(sheetConfig.sheetUrl)
        .then((result) => {
          if (result.products && result.products.length > 0) {
            setProducts(result.products);
            localStorage.setItem(STORAGE_KEYS.SYNCED_PRODUCTS, JSON.stringify(result.products));
            setSheetConfig((prev) => ({
              ...prev,
              lastSyncedAt: new Date().toLocaleTimeString('fr-DZ', { hour: '2-digit', minute: '2-digit' }),
              syncStatus: 'success',
              totalSyncedCount: result.products.length,
            }));
          }
        })
        .catch(() => {
          // silently keep cached products
        });
    }
  }, []);

  const handleSyncProducts = (syncedProducts: Product[], newConfig: GoogleSheetConfig) => {
    setProducts(syncedProducts);
    setSheetConfig(newConfig);
    try {
      localStorage.setItem(STORAGE_KEYS.SYNCED_PRODUCTS, JSON.stringify(syncedProducts));
      localStorage.setItem(STORAGE_KEYS.SHEET_CONFIG, JSON.stringify(newConfig));
    } catch {
      // ignore
    }
    addToast('success', `تم تحديث المخزن من Google Sheets!`, `تم استيراد ${syncedProducts.length} صنف بنجاح.`);
  };

  // Sync Cart to LocalStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.CART, JSON.stringify(cartItems));
    } catch {
      // ignore
    }
  }, [cartItems]);

  // Sync Orders to LocalStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.ORDERS, JSON.stringify(orders));
    } catch {
      // ignore
    }
  }, [orders]);

  // Sync Config to LocalStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.CONFIG, JSON.stringify(warehouseConfig));
    } catch {
      // ignore
    }
  }, [warehouseConfig]);

  // Category counts calculation
  const categoryCounts = useMemo(() => {
    const counts: Record<CategoryId, number> = {
      all: products.length,
      sweets: 0,
      chocolates: 0,
      nuts: 0,
      chips: 0,
      biscuits: 0,
      drinks: 0,
      baking: 0,
    };
    products.forEach((p) => {
      if (counts[p.category] !== undefined) {
        counts[p.category]++;
      }
    });
    return counts;
  }, [products]);

  // Filtered & Sorted Products
  const filteredProducts = useMemo(() => {
    return products
      .filter((product) => {
        // Category filter
        if (selectedCategory !== 'all' && product.category !== selectedCategory) {
          return false;
        }
        // In stock filter
        if (onlyInStock && product.availability === 'out_of_stock') {
          return false;
        }
        // Search query filter
        if (searchQuery.trim()) {
          const query = searchQuery.trim().toLowerCase();
          const matchName = product.name.toLowerCase().includes(query);
          const matchSku = product.sku.toLowerCase().includes(query);
          const matchBrand = product.brand.toLowerCase().includes(query);
          const matchDesc = product.description.toLowerCase().includes(query);
          if (!matchName && !matchSku && !matchBrand && !matchDesc) {
            return false;
          }
        }
        return true;
      })
      .sort((a, b) => {
        if (sortOption === 'price_asc') {
          return a.priceCarton - b.priceCarton;
        }
        if (sortOption === 'price_desc') {
          return b.priceCarton - a.priceCarton;
        }
        if (sortOption === 'availability') {
          const orderMap: Record<string, number> = { in_stock: 1, low_stock: 2, out_of_stock: 3 };
          return (orderMap[a.availability] || 4) - (orderMap[b.availability] || 4);
        }
        return 0; // default order
      });
  }, [products, selectedCategory, onlyInStock, searchQuery, sortOption]);

  // Cart operations
  const handleAddToCart = (product: Product, unitType: OrderUnitType, quantity: number = 1) => {
    const unitPrice = unitType === 'carton' ? product.priceCarton : product.priceUnit;

    setCartItems((prev) => {
      const existingIndex = prev.findIndex(
        (it) => it.product.id === product.id && it.unitType === unitType
      );
      if (existingIndex > -1) {
        const updated = [...prev];
        const newQty = updated[existingIndex].quantity + quantity;
        updated[existingIndex] = {
          ...updated[existingIndex],
          quantity: newQty,
          totalPrice: newQty * updated[existingIndex].unitPrice,
        };
        return updated;
      } else {
        return [
          ...prev,
          {
            product,
            quantity,
            unitType,
            unitPrice,
            totalPrice: quantity * unitPrice,
          },
        ];
      }
    });

    const unitName = unitType === 'carton' ? 'كرتونة' : 'قطعة';
    addToast(
      'success',
      `تمت إضافة ${quantity} ${unitName} للسلة`,
      `${product.name} (${formatDZD(quantity * unitPrice)})`
    );
  };

  const handleUpdateQuantity = (productId: string, unitType: OrderUnitType, newQuantity: number) => {
    if (newQuantity <= 0) {
      handleRemoveItem(productId, unitType);
      return;
    }
    setCartItems((prev) =>
      prev.map((it) => {
        if (it.product.id === productId && it.unitType === unitType) {
          return {
            ...it,
            quantity: newQuantity,
            totalPrice: newQuantity * it.unitPrice,
          };
        }
        return it;
      })
    );
  };

  const handleRemoveItem = (productId: string, unitType: OrderUnitType) => {
    setCartItems((prev) =>
      prev.filter((it) => !(it.product.id === productId && it.unitType === unitType))
    );
    addToast('info', 'تم حذف السلعة من السلة');
  };

  const handleClearCart = () => {
    setCartItems([]);
    addToast('info', 'تم تفريغ سلة المشتريات');
  };

  // Order Placement
  const handleOrderCompleted = (newOrder: Order) => {
    setOrders((prev) => [newOrder, ...prev]);
    setCartItems([]);
    setIsCheckoutOpen(false);
    setIsCartOpen(false);
    setLastPlacedOrder(newOrder);
    setIsSuccessOpen(true);
    addToast('success', `تم تسجيل الطلب #${newOrder.id} بنجاح!`, 'سيتم تجهيز الكراتين في المخزن.');
  };

  // Confirm Receipt Action
  const handleConfirmReceived = (orderId: string) => {
    setOrders((prev) =>
      prev.map((ord) => {
        if (ord.id === orderId) {
          const now = new Date().toISOString();
          return {
            ...ord,
            status: 'received',
            statusHistory: [
              ...ord.statusHistory,
              {
                status: 'received',
                timestamp: now,
                note: 'تم تأكيد الاستلام من قبل الزبون بنجاح.',
              },
            ],
          };
        }
        return ord;
      })
    );
    addToast('success', 'تم تأكيد استلام الطلبية بنجاح 🎉', 'شكراً لتعاملك الدائم مع المخزن.');
  };

  // Status Simulation for Demo
  const handleUpdateStatusForDemo = (orderId: string, nextStatus: OrderStatus) => {
    setOrders((prev) =>
      prev.map((ord) => {
        if (ord.id === orderId) {
          return {
            ...ord,
            status: nextStatus,
          };
        }
        return ord;
      })
    );
    addToast('info', `تم تحديث حالة الطلب #${orderId} إلى: ${nextStatus}`);
  };

  // Reorder items back into cart
  const handleReorder = (items: CartItem[]) => {
    setCartItems((prev) => {
      let combined = [...prev];
      items.forEach((newItem) => {
        const idx = combined.findIndex(
          (c) => c.product.id === newItem.product.id && c.unitType === newItem.unitType
        );
        if (idx > -1) {
          combined[idx].quantity += newItem.quantity;
          combined[idx].totalPrice = combined[idx].quantity * combined[idx].unitPrice;
        } else {
          combined.push({ ...newItem });
        }
      });
      return combined;
    });
    setIsCartOpen(true);
    addToast('success', 'تمت إعادة إضافة السلع إلى سلة المشتريات');
  };

  // Reset Demo Data
  const handleResetDemoData = () => {
    localStorage.removeItem(STORAGE_KEYS.CART);
    localStorage.removeItem(STORAGE_KEYS.ORDERS);
    localStorage.removeItem(STORAGE_KEYS.CONFIG);
    localStorage.removeItem(STORAGE_KEYS.CUSTOMER);
    setCartItems([]);
    setWarehouseConfig(DEFAULT_WAREHOUSE_CONFIG);
    window.location.reload();
  };

  const totalCartCount = cartItems.reduce((acc, it) => acc + it.quantity, 0);
  const totalCartPrice = cartItems.reduce((acc, it) => acc + it.totalPrice, 0);

  return (
    <div className="min-h-screen bg-stone-100/60 text-stone-900 flex flex-col justify-between pb-24 font-sans select-none">
      {/* Toast Notification Layer */}
      <ToastContainer toasts={toasts} onDismiss={dismissToast} />

      {/* Main Top Header */}
      <Header
        config={warehouseConfig}
        onOpenInfo={() => setIsWarehouseInfoOpen(true)}
        onOpenSettings={() => setIsSettingsOpen(true)}
        onOpenGoogleSheets={() => setIsGoogleSheetsOpen(true)}
        sheetConfig={sheetConfig}
        totalOrdersCount={orders.length}
        isAdminLoggedIn={isAdminLoggedIn}
        onOpenAdmin={() => {
          if (isAdminLoggedIn) {
            setActiveTab('admin');
          } else {
            setIsAdminLoginOpen(true);
          }
        }}
      />

      {/* Primary Application Views */}
      <main className="flex-1 w-full max-w-5xl mx-auto">
        {/* VIEW 0: ADMIN DASHBOARD (PROTECTED) */}
        {activeTab === 'admin' && (
          isAdminLoggedIn ? (
            <AdminDashboardView
              orders={orders}
              onUpdateOrderStatus={handleUpdateOrderStatus}
              onDeleteOrder={handleDeleteOrder}
              warehouseConfig={warehouseConfig}
              onOpenSettings={() => setIsSettingsOpen(true)}
              onOpenGoogleSheets={() => setIsGoogleSheetsOpen(true)}
              sheetConfig={sheetConfig}
              products={products}
              onLogoutAdmin={handleAdminLogout}
              onNavigateToCatalog={() => setActiveTab('catalog')}
            />
          ) : (
            <div className="px-4 py-8 max-w-md mx-auto text-center">
              <div className="bg-white rounded-3xl border border-stone-200 p-8 shadow-md flex flex-col items-center">
                <div className="w-16 h-16 rounded-2xl bg-amber-100 text-amber-800 flex items-center justify-center mb-4">
                  <ShieldCheck className="w-8 h-8" />
                </div>
                <h3 className="text-lg font-black text-stone-900 mb-2">منطقة محمية خاصة بالمدير</h3>
                <p className="text-xs text-stone-600 mb-6">
                  يرجى إدخال رقم الهاتف المسجل والرقم السري للوصول إلى لوحة تحكم الطلبيات والمخزون.
                </p>
                <button
                  onClick={() => setIsAdminLoginOpen(true)}
                  className="w-full py-3 bg-amber-600 hover:bg-amber-700 text-white font-black text-sm rounded-xl shadow-md transition-colors cursor-pointer"
                >
                  تسجيل الدخول كمدير
                </button>
              </div>
            </div>
          )
        )}

        {/* VIEW 1: CATALOG & SEARCH */}
        {(activeTab === 'catalog' || activeTab === 'search') && (
          <div className="flex flex-col gap-2">
            {/* Search and Filters Bar */}
            <div className="sticky top-[73px] sm:top-[77px] z-20 shadow-xs">
              <SearchBar
                searchQuery={searchQuery}
                onSearchChange={setSearchQuery}
                sortOption={sortOption}
                onSortChange={setSortOption}
                onlyInStock={onlyInStock}
                onToggleInStock={() => setOnlyInStock(!onlyInStock)}
                totalResults={filteredProducts.length}
              />
            </div>

            {/* Horizontal Categories Scroll Bar */}
            <div className="bg-white/80 border-b border-stone-200/80">
              <div className="max-w-5xl mx-auto">
                <CategoryChips
                  categories={CATEGORIES}
                  selectedCategory={selectedCategory}
                  onSelectCategory={setSelectedCategory}
                  categoryCounts={categoryCounts}
                />
              </div>
            </div>

            {/* Wholesale Hero / Promotion Strip */}
            <div className="px-4 py-2">
              <div className="bg-gradient-to-r from-amber-900 via-stone-900 to-emerald-950 text-white rounded-2xl p-3.5 sm:p-4 shadow-sm flex items-center justify-between gap-3 border border-amber-500/20">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-emerald-500/20 border border-emerald-400/30 flex items-center justify-center shrink-0 text-lg">
                    🎁
                  </div>
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="font-black text-xs sm:text-sm text-amber-200">
                        معرض Fouzi Shop لتوزيع الجملة ونصف الجملة
                      </h3>
                      <span className="text-[10px] bg-emerald-600/90 text-white font-bold px-2 py-0.5 rounded-full border border-emerald-400/40">
                        توصيل مجاني 100% 🚚
                      </span>
                    </div>
                    <p className="text-[11px] text-stone-300 mt-0.5">
                      التوصيل مجاني كهدية على عاتق المخزن لكافة ولايات الشرق الجزائري (0 د.ج).
                    </p>
                  </div>
                </div>

                <div className="hidden sm:flex items-center gap-2 text-xs font-mono font-bold bg-white/10 px-3 py-1.5 rounded-xl border border-white/10 shrink-0">
                  <span>الحد الأدنى: {formatDZD(warehouseConfig.minOrderAmount)}</span>
                </div>
              </div>
            </div>

            {/* Products Grid */}
            <div className="px-4 py-2">
              {filteredProducts.length === 0 ? (
                /* Empty state when no products match search or category */
                <div className="bg-white rounded-3xl border border-stone-200 p-8 sm:p-12 text-center flex flex-col items-center justify-center my-4">
                  <div className="w-16 h-16 rounded-full bg-amber-50 flex items-center justify-center mb-3">
                    <PackageSearch className="w-8 h-8 text-amber-600/70" />
                  </div>
                  <h3 className="font-bold text-stone-900 text-base mb-1">
                    لم يتم العثور على أي سلعة
                  </h3>
                  <p className="text-xs text-stone-500 max-w-sm mb-4">
                    لا توجد منتجات تطابق كلمة البحث "{searchQuery}" في هذا القسم. جرب استخدام اسم مختلف أو مسح الفلاتر.
                  </p>
                  <button
                    onClick={() => {
                      setSearchQuery('');
                      setSelectedCategory('all');
                      setOnlyInStock(false);
                    }}
                    className="px-4 py-2 bg-amber-600 text-white font-bold text-xs rounded-xl shadow-xs hover:bg-amber-700 transition-colors cursor-pointer"
                  >
                    عرض جميع السلع المتوفرة
                  </button>
                </div>
              ) : (
                /* 2-column on mobile (~360-420px), 3 on tablet, 4 on desktop */
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
                  {filteredProducts.map((product) => {
                    return (
                      <ProductCard
                        key={product.id}
                        product={product}
                        cartItems={cartItems}
                        onOpenDetail={(prod) => setSelectedProductForDetail(prod)}
                        onAddToCart={(prod, unitType, qty) => handleAddToCart(prod, unitType, qty || 1)}
                        onUpdateQuantity={handleUpdateQuantity}
                      />
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        )}

        {/* VIEW 2: ORDERS TRACKING */}
        {activeTab === 'orders' && (
          <OrdersView
            orders={orders}
            onConfirmReceived={handleConfirmReceived}
            onUpdateStatusForDemo={handleUpdateStatusForDemo}
            onReorder={handleReorder}
            onNavigateToCatalog={() => setActiveTab('catalog')}
            warehouseConfig={warehouseConfig}
          />
        )}

        {/* VIEW 3: WAREHOUSE DIRECTORY & INFO TAB */}
        {activeTab === 'info' && (
          <div className="px-4 py-4 max-w-2xl mx-auto">
            <div className="bg-white rounded-3xl border border-stone-200 p-6 shadow-xs flex flex-col gap-4">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-2xl bg-amber-600 text-white flex items-center justify-center shadow-md">
                  <Truck className="w-6 h-6" />
                </div>
                <div>
                  <h2 className="text-lg font-black text-stone-900">{warehouseConfig.warehouseName}</h2>
                  <p className="text-xs text-stone-500">{warehouseConfig.warehouseSubtitle}</p>
                </div>
              </div>

              <div className="p-4 bg-amber-50 rounded-2xl border border-amber-200/80 flex flex-col gap-2 text-xs">
                <h3 className="font-bold text-amber-950">معلومات الطلب بالجملة:</h3>
                <p className="text-stone-700 leading-relaxed">
                  هذا المعرض الرقمي مخصص للتجار، أصحاب البقالات، السوبرماركت ومحلات الحلويات لتسهيل عملية الطلب المباشر من المخزن بأسعار تنافسية وتوصيل سريع.
                </p>
              </div>

              <div className="flex flex-col gap-2">
                <button
                  onClick={() => setIsGoogleSheetsOpen(true)}
                  className="w-full py-3 bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl font-bold text-xs flex items-center justify-center gap-2 transition-colors cursor-pointer shadow-xs"
                >
                  <FileSpreadsheet className="w-4 h-4" />
                  <span>ربط ومزامنة السلع والمخزون مع Google Sheets (Fiche de Stock)</span>
                </button>
                <button
                  onClick={() => setIsWarehouseInfoOpen(true)}
                  className="w-full py-2.5 bg-stone-900 hover:bg-stone-800 text-white rounded-xl font-bold text-xs flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  <span>عرض جميع شروط البيع والأسعار وسياسة التوصيل</span>
                </button>
                <button
                  onClick={() => setIsSettingsOpen(true)}
                  className="w-full py-2.5 bg-stone-100 hover:bg-stone-200 text-stone-700 rounded-xl font-semibold text-xs flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  <span>تعديل أرقام المخزن التجريبي (Settings)</span>
                </button>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Floating Action Cart Badge on Mobile if Cart has items */}
      {cartItems.length > 0 && !isCartOpen && (
        <div className="fixed bottom-20 left-4 z-40 animate-in fade-in slide-in-from-bottom-2 duration-200 sm:hidden">
          <button
            onClick={() => setIsCartOpen(true)}
            className="flex items-center gap-2 bg-amber-600 hover:bg-amber-700 text-white py-2.5 px-4 rounded-full shadow-xl border-2 border-white cursor-pointer active:scale-95 transition-transform"
          >
            <ShoppingBag className="w-4 h-4" />
            <span className="font-bold text-xs">
              {totalCartCount} عنصر بالسلة • {formatDZD(totalCartPrice)}
            </span>
          </button>
        </div>
      )}

      {/* Bottom Navigation */}
      <BottomNav
        activeTab={activeTab}
        onSelectTab={(tab) => {
          if (tab === 'admin' && !isAdminLoggedIn) {
            setIsAdminLoginOpen(true);
            return;
          }
          setActiveTab(tab);
          if (tab === 'catalog' || tab === 'search') {
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }
        }}
        onOpenCart={() => setIsCartOpen(true)}
        cartCount={totalCartCount}
        cartTotal={totalCartPrice}
        ordersCount={orders.length}
        isAdminLoggedIn={isAdminLoggedIn}
      />

      {/* MODAL: Admin Login (Protected Access) */}
      <AdminLoginModal
        isOpen={isAdminLoginOpen}
        onClose={() => setIsAdminLoginOpen(false)}
        onSuccessLogin={handleAdminLoginSuccess}
        warehouseConfig={warehouseConfig}
      />

      {/* MODAL: Product Detail */}
      <ProductDetailModal
        product={selectedProductForDetail}
        isOpen={Boolean(selectedProductForDetail)}
        onClose={() => setSelectedProductForDetail(null)}
        onAddToCart={handleAddToCart}
      />

      {/* DRAWER: Cart Drawer */}
      <CartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        items={cartItems}
        onUpdateQuantity={handleUpdateQuantity}
        onRemoveItem={handleRemoveItem}
        onClearCart={handleClearCart}
        onProceedToCheckout={() => {
          setIsCartOpen(false);
          setIsCheckoutOpen(true);
        }}
        warehouseConfig={warehouseConfig}
      />

      {/* MODAL: Checkout */}
      <CheckoutModal
        isOpen={isCheckoutOpen}
        onClose={() => setIsCheckoutOpen(false)}
        items={cartItems}
        warehouseConfig={warehouseConfig}
        onOrderCompleted={handleOrderCompleted}
      />

      {/* MODAL: Order Success Confirmation */}
      <OrderSuccessModal
        order={lastPlacedOrder}
        isOpen={isSuccessOpen}
        onClose={() => setIsSuccessOpen(false)}
        onTrackOrder={(orderId) => {
          setIsSuccessOpen(false);
          setActiveTab('orders');
        }}
        warehouseConfig={warehouseConfig}
      />

      {/* MODAL: Warehouse Information */}
      <WarehouseInfoModal
        isOpen={isWarehouseInfoOpen}
        onClose={() => setIsWarehouseInfoOpen(false)}
        config={warehouseConfig}
      />

      {/* MODAL: Settings */}
      <SettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        config={warehouseConfig}
        sheetConfig={sheetConfig}
        onOpenGoogleSheets={() => setIsGoogleSheetsOpen(true)}
        onOpenAdmin={() => {
          if (isAdminLoggedIn) {
            setActiveTab('admin');
          } else {
            setIsAdminLoginOpen(true);
          }
        }}
        onSaveConfig={(newConfig) => {
          setWarehouseConfig(newConfig);
          addToast('success', 'تم حفظ إعدادات المخزن بنجاح');
        }}
        onResetDemoData={handleResetDemoData}
      />

      {/* MODAL: Google Sheets Stock Sync */}
      <GoogleSheetsModal
        isOpen={isGoogleSheetsOpen}
        onClose={() => setIsGoogleSheetsOpen(false)}
        config={sheetConfig}
        onSaveConfig={(newConfig) => {
          setSheetConfig(newConfig);
        }}
        onSyncProducts={handleSyncProducts}
        currentProductsCount={products.length}
      />
    </div>
  );
}
