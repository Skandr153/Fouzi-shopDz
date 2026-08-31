import { Category } from '../types';

export const CATEGORIES: Category[] = [
  {
    id: 'all',
    name: 'جميع السلع',
    iconName: 'LayoutGrid',
    description: 'عرض كامل للمخزون المتوفر بالجملة',
  },
  {
    id: 'chocolates',
    name: 'شوكولاطة ومسليات',
    iconName: 'Cookie',
    description: 'ألواح، شوكولاطة محشوة، سبريد، ومسليات فاخرة',
  },
  {
    id: 'sweets',
    name: 'حلويات وسكاكر',
    iconName: 'Candy',
    description: 'حلوى جيلاتينية، مصاصات، سكاكر، وعلكة',
  },
  {
    id: 'nuts',
    name: 'مكسرات وفواكه جافة',
    iconName: 'Nut',
    description: 'فستق، لوز، كاجو، جوز، ومكسرات محمصة طازجة',
  },
  {
    id: 'chips',
    name: 'شيبس ومقرمشات',
    iconName: 'Sparkles',
    description: 'شيبس بطاطا، مقرمشات ذرة، ونكهات متنوعة',
  },
  {
    id: 'biscuits',
    name: 'قاطو وبسكويت',
    iconName: 'Layers',
    description: 'ويفر، بسكويت شاي، كوكيز، وكيك محشو',
  },
  {
    id: 'drinks',
    name: 'مشروبات وعصائر',
    iconName: 'CupSoda',
    description: 'عصائر طبيعية، مشروبات طاقة، ومياه معدنية',
  },
  {
    id: 'baking',
    name: 'لوازم الحلويات',
    iconName: 'Utensils',
    description: 'دلاء الشوكولاطة، كاكاو خام، مواد التزيين والمخابز',
  },
];
