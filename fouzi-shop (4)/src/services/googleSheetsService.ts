import { Product, CategoryId, AvailabilityStatus } from '../types';

export interface GoogleSheetConfig {
  sheetUrl: string;
  autoSync: boolean;
  lastSyncedAt?: string;
  syncStatus?: 'idle' | 'loading' | 'success' | 'error';
  errorMessage?: string;
  totalSyncedCount?: number;
}

export const DEFAULT_SHEET_CONFIG: GoogleSheetConfig = {
  sheetUrl: '',
  autoSync: true,
};

export const SAMPLE_SHEET_TEMPLATE_URL = 'https://docs.google.com/spreadsheets/d/1BxiMVs0XRA5nFMdKvBdBZjgmUUqptlbs74OgvE2upms/edit?usp=sharing';

/**
 * Extracts a direct CSV export URL from standard Google Sheets sharing URLs.
 */
export function getGoogleSheetCsvUrl(inputUrl: string): string | null {
  if (!inputUrl || !inputUrl.trim()) return null;
  const trimmed = inputUrl.trim();

  // If already a direct CSV export url
  if (trimmed.includes('output=csv') || trimmed.includes('export?format=csv') || trimmed.includes('/gviz/tq?tqx=out:csv')) {
    return trimmed;
  }

  // Match /spreadsheets/d/{SHEET_ID}
  const match = trimmed.match(/\/spreadsheets\/d\/([a-zA-Z0-9-_]+)/);
  if (match && match[1]) {
    const sheetId = match[1];
    // Check if gid is present
    const gidMatch = trimmed.match(/[#&?]gid=([0-9]+)/);
    const gid = gidMatch ? gidMatch[1] : '0';
    return `https://docs.google.com/spreadsheets/d/${sheetId}/export?format=csv&gid=${gid}`;
  }

  // If user just pasted the raw ID
  if (/^[a-zA-Z0-9-_]{20,}$/.test(trimmed)) {
    return `https://docs.google.com/spreadsheets/d/${trimmed}/export?format=csv&gid=0`;
  }

  return trimmed;
}

/**
 * Parses CSV text into array of object rows safely handling quotes and commas.
 */
export function parseCSV(csvText: string): Record<string, string>[] {
  const lines: string[] = [];
  let currentLine = '';
  let inQuotes = false;

  for (let i = 0; i < csvText.length; i++) {
    const char = csvText[i];
    const nextChar = csvText[i + 1];

    if (char === '"' && inQuotes && nextChar === '"') {
      currentLine += '"';
      i++; // skip escaped quote
    } else if (char === '"') {
      inQuotes = !inQuotes;
    } else if ((char === '\r' && nextChar === '\n') || char === '\n' || char === '\r') {
      if (!inQuotes) {
        if (currentLine.trim()) {
          lines.push(currentLine);
        }
        currentLine = '';
        if (char === '\r' && nextChar === '\n') i++;
      } else {
        currentLine += '\n';
      }
    } else {
      currentLine += char;
    }
  }
  if (currentLine.trim()) {
    lines.push(currentLine);
  }

  if (lines.length === 0) return [];

  // Parse header
  const parseLine = (line: string): string[] => {
    const fields: string[] = [];
    let field = '';
    let inQuotesField = false;

    for (let j = 0; j < line.length; j++) {
      const c = line[j];
      const nextC = line[j + 1];

      if (c === '"' && inQuotesField && nextC === '"') {
        field += '"';
        j++;
      } else if (c === '"') {
        inQuotesField = !inQuotesField;
      } else if (c === ',' && !inQuotesField) {
        fields.push(field.trim());
        field = '';
      } else {
        field += c;
      }
    }
    fields.push(field.trim());
    return fields;
  };

  const headers = parseLine(lines[0]).map(h => h.replace(/^["']|["']$/g, '').trim().toLowerCase());
  const rows: Record<string, string>[] = [];

  for (let i = 1; i < lines.length; i++) {
    const values = parseLine(lines[i]);
    if (values.length === 0 || values.every(v => !v.trim())) continue;

    const rowObj: Record<string, string> = {};
    headers.forEach((header, index) => {
      rowObj[header] = values[index] ? values[index].replace(/^["']|["']$/g, '').trim() : '';
    });
    rows.push(rowObj);
  }

  return rows;
}

// Fallback high-res Unsplash images by category
const CATEGORY_IMAGES: Record<CategoryId, string> = {
  all: 'https://images.unsplash.com/photo-1549007994-cb92caebd54b?auto=format&fit=crop&w=600&q=80',
  sweets: 'https://images.unsplash.com/photo-1582058091505-f87a2e55a40f?auto=format&fit=crop&w=600&q=80',
  chocolates: 'https://images.unsplash.com/photo-1549007994-cb92caebd54b?auto=format&fit=crop&w=600&q=80',
  nuts: 'https://images.unsplash.com/photo-1599599810769-bcde5a160d32?auto=format&fit=crop&w=600&q=80',
  chips: 'https://images.unsplash.com/photo-1566478989037-eec170784d0b?auto=format&fit=crop&w=600&q=80',
  biscuits: 'https://images.unsplash.com/photo-1558961363-fa8fdf82db35?auto=format&fit=crop&w=600&q=80',
  drinks: 'https://images.unsplash.com/photo-1613478223719-2ab802602423?auto=format&fit=crop&w=600&q=80',
  baking: 'https://images.unsplash.com/photo-1589301760014-d929f3979dbc?auto=format&fit=crop&w=600&q=80',
};

/**
 * Normalizes category string to standard CategoryId
 */
function normalizeCategory(raw: string): CategoryId {
  const text = (raw || '').toLowerCase().trim();
  if (text.includes('شوكو') || text.includes('choc')) return 'chocolates';
  if (text.includes('مكسر') || text.includes('nut') || text.includes('لوز') || text.includes('كاوكاو') || text.includes('فستق')) return 'nuts';
  if (text.includes('شيبس') || text.includes('chip') || text.includes('سناك') || text.includes('مقرمش')) return 'chips';
  if (text.includes('بسكويت') || text.includes('قاطو') || text.includes('biscuit') || text.includes('gaufrette') || text.includes('ويفر') || text.includes('كوكيز')) return 'biscuits';
  if (text.includes('حلوى') || text.includes('سكاكر') || text.includes('علك') || text.includes('sweet') || text.includes('bonbon') || text.includes('جيلاتين')) return 'sweets';
  if (text.includes('مشروب') || text.includes('عصير') || text.includes('drink') || text.includes('jus') || text.includes('ماء')) return 'drinks';
  if (text.includes('مخبوز') || text.includes('عجين') || text.includes('حلويات') || text.includes('baking') || text.includes('كاكاو') || text.includes('سبريد')) return 'baking';
  return 'sweets';
}

/**
 * Normalizes availability status
 */
function normalizeAvailability(raw: string, stock: number): AvailabilityStatus {
  const text = (raw || '').toLowerCase().trim();
  if (stock <= 0 || text.includes('نفذ') || text.includes('out') || text.includes('épuisé') || text.includes('غير متوفر')) {
    return 'out_of_stock';
  }
  if (stock < 15 || text.includes('قليل') || text.includes('محدود') || text.includes('low') || text.includes('faible')) {
    return 'low_stock';
  }
  return 'in_stock';
}

/**
 * Helper to find field value across common Arabic and French/English column titles
 */
function findValue(row: Record<string, string>, keys: string[]): string {
  for (const key of keys) {
    const k = key.toLowerCase();
    for (const rowKey in row) {
      if (rowKey === k || rowKey.includes(k)) {
        if (row[rowKey] !== undefined && row[rowKey] !== '') {
          return row[rowKey];
        }
      }
    }
  }
  return '';
}

/**
 * Converts parsed CSV rows into typed Product array.
 */
export function convertRowsToProducts(rows: Record<string, string>[]): Product[] {
  return rows.map((row, index) => {
    const name = findValue(row, ['اسم السلعة', 'اسم المنتج', 'المنتج', 'السلعة', 'nom', 'name', 'product', 'designation', 'article']) || `منتج رقم ${index + 1}`;
    const categoryRaw = findValue(row, ['التصنيف', 'القسم', 'الفئة', 'category', 'categorie', 'famille']);
    const category = normalizeCategory(categoryRaw);

    const priceUnitRaw = parseFloat(findValue(row, ['سعر الحبة', 'سعر الوحدة', 'سعر القطعة', 'prix unitaire', 'prix unit', 'unit price', 'pu']) || '0');
    const priceCartonRaw = parseFloat(findValue(row, ['سعر الكرتونة', 'سعر الصندوق', 'سعر الكرتون', 'prix carton', 'carton price', 'pc', 'prix gros']) || '0');
    const cartonPiecesRaw = parseInt(findValue(row, ['عدد القطع في الكرتونة', 'قطع الكرتونة', 'حبات الكرتون', 'pieces carton', 'pieces per carton', 'nbr pieces', 'colisage']) || '0', 10);
    const stockCartonsRaw = parseInt(findValue(row, ['المخزون', 'عدد الكراتين', 'الكرتونات المتوفرة', 'الكمية', 'stock', 'stock cartons', 'qte', 'quantite']) || '0', 10);

    // Smart calculations if some price/pieces are missing
    let cartonPieces = cartonPiecesRaw > 0 ? cartonPiecesRaw : 24;
    let priceCarton = priceCartonRaw;
    let priceUnit = priceUnitRaw;

    if (priceCarton <= 0 && priceUnit > 0) {
      priceCarton = priceUnit * cartonPieces;
    } else if (priceUnit <= 0 && priceCarton > 0 && cartonPieces > 0) {
      priceUnit = Math.round(priceCarton / cartonPieces);
    }

    if (priceCarton <= 0) priceCarton = 1000;
    if (priceUnit <= 0) priceUnit = Math.round(priceCarton / cartonPieces);

    const stockCartons = isNaN(stockCartonsRaw) ? 50 : stockCartonsRaw;
    const availabilityRaw = findValue(row, ['الحالة', 'التوفر', 'status', 'disponibilite', 'etat']);
    const availability = normalizeAvailability(availabilityRaw, stockCartons);

    const brand = findValue(row, ['العلامة', 'الماركة', 'الشركة', 'brand', 'marque']) || 'Fouzi Shop';
    const weight = findValue(row, ['الوزن', 'الحجم', 'weight', 'poids']) || `${cartonPieces} قطعة / كرتونة`;
    const sku = findValue(row, ['الرمز', 'الكود', 'sku', 'code', 'ref', 'reference']) || `FZ-${(index + 1).toString().padStart(4, '0')}`;
    const imageRaw = findValue(row, ['الصورة', 'رابط الصورة', 'image', 'photo', 'img', 'url image']);
    const image = (imageRaw && imageRaw.startsWith('http')) ? imageRaw : CATEGORY_IMAGES[category];
    const description = findValue(row, ['الوصف', 'ملاحظات', 'تفاصيل', 'description', 'detail', 'notes']) || `${name} - متوفر للبيع بالجملة ونصف الجملة.`;
    const origin = findValue(row, ['المنشأ', 'بلد الصنع', 'المصدر', 'origin', 'provenance']) || 'الجزائر';
    const isPopular = findValue(row, ['مميز', 'شائع', 'popular', 'top']).toLowerCase() === 'نعم' || findValue(row, ['مميز', 'شائع', 'popular', 'top']).toLowerCase() === 'true';

    return {
      id: `gsheet-${index + 1}-${sku.toLowerCase().replace(/[^a-z0-9]/g, '')}`,
      name,
      category,
      sku,
      brand,
      weight,
      priceUnit,
      priceCarton,
      cartonPieces,
      minOrderPieces: cartonPieces,
      availability,
      stockCartons,
      image,
      description,
      origin,
      isPopular,
    };
  });
}

/**
 * Fetches and parses products from a Google Sheet URL.
 */
export async function fetchProductsFromGoogleSheet(sheetUrl: string): Promise<{ products: Product[]; rawCount: number }> {
  const csvUrl = getGoogleSheetCsvUrl(sheetUrl);
  if (!csvUrl) {
    throw new Error('رابط Google Sheet غير صالح. يرجى التأكد من نسخ رابط جدول البيانات بشكل صحيح.');
  }

  // Attempt fetch
  let response: Response;
  try {
    response = await fetch(csvUrl);
  } catch (err: any) {
    throw new Error(`تعذر الاتصال بـ Google Sheets. يرجى التأكد من نشر الجدول للويب (Publish to Web) أو جعله متاحاً لمن يملك الرابط (Anyone with link can view). (${err.message})`);
  }

  if (!response.ok) {
    throw new Error(`خطأ أثناء تحميل البيانات من Google Sheets (كود: ${response.status}). يرجى التحقق من صلاحيات المشاركة للجدول.`);
  }

  const csvText = await response.text();
  if (!csvText || !csvText.trim()) {
    throw new Error('تم استلام جدول بيانات فارغ من Google Sheets.');
  }

  // Check if Google returned HTML login page instead of CSV
  if (csvText.includes('<!DOCTYPE html>') || csvText.includes('<html')) {
    throw new Error('الجدول محمي بكلمة مرور أو غير منشور للعامة. يرجى الدخول إلى Google Sheets ثم: ملف > مشاركة > نشر على الويب (Publish to web) واختيار CSV.');
  }

  const rows = parseCSV(csvText);
  if (rows.length === 0) {
    throw new Error('لم يتم العثور على أسطر صالحة في جدول البيانات.');
  }

  const products = convertRowsToProducts(rows);
  return { products, rawCount: rows.length };
}

/**
 * Generates sample CSV template string for the user to copy or download.
 */
export function generateSampleCsvContent(): string {
  return `اسم السلعة,التصنيف,سعر الكرتونة,عدد القطع في الكرتونة,سعر الحبة,المخزون (كرتونات),الحالة,الماركة,الوزن,المنشأ,رابط الصورة,الوصف
شوكولاطة بريميوم بالبندق 100غ,شوكولاطة,3200,24,145,150,متوفر,شوكو ديلايت,100غ / الحبة,الجزائر,https://images.unsplash.com/photo-1549007994-cb92caebd54b,شوكولاطة حليبية فاخرة بالبندق
مكسرات مشكلة ومحمصة 250غ,مكسرات,9200,20,480,85,متوفر,طيبة للمكسرات,250غ / الكيس,استيراد نخب أول,https://images.unsplash.com/photo-1599599810769-bcde5a160d32,تشكيلة مكسرات فاخرة
شيبس بطاطا مقرمش بالجبن,شيبس,2200,36,65,320,متوفر,كرانشي سناكس,80غ / الكيس,الجزائر,https://images.unsplash.com/photo-1566478989037-eec170784d0b,شيبس بطاطا طبيعية 100%
ويفر شوكولاطة ميلانو 30 قطعة,بسكويت,1100,30,40,210,متوفر,غوفريت ميلانو,45غ / الحبة,الجزائر,https://images.unsplash.com/photo-1558961363-fa8fdf82db35,ويفر مقرمش بكريمة البندق
حلوى جيلاتين فواكه طرية,حلويات,1400,60,25,110,متوفر,فروتي بوب,20غ / الكيس,تركيا,https://images.unsplash.com/photo-1582058091505-f87a2e55a40f,سكاكر جيلاتينية بأشكال مبهجة
عصير فواكه استوائية 1 لتر,مشروبات,1550,12,135,180,متوفر,تروبيكانا بلادي,1 لتر / القارورة,الجزائر,https://images.unsplash.com/photo-1613478223719-2ab802602423,كوكتيل عصير طبيعي مشكل
شوكولاطة سبريد دلو 5 كغ,مستلزمات حلويات,6600,2,3400,45,متوفر,شوكوتوب,5 كغ / الدلو,الجزائر,https://images.unsplash.com/photo-1589301760014-d929f3979dbc,كريمة شوكولاطة للمخابز والحلويات`;
}
