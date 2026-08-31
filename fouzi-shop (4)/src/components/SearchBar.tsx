import React from 'react';
import { Search, X, SlidersHorizontal, ArrowDownUp, Check } from 'lucide-react';

export type SortOption = 'default' | 'price_asc' | 'price_desc' | 'availability';

interface SearchBarProps {
  searchQuery: string;
  onSearchChange: (query: string) => void;
  sortOption: SortOption;
  onSortChange: (option: SortOption) => void;
  onlyInStock: boolean;
  onToggleInStock: () => void;
  totalResults: number;
}

export const SearchBar: React.FC<SearchBarProps> = ({
  searchQuery,
  onSearchChange,
  sortOption,
  onSortChange,
  onlyInStock,
  onToggleInStock,
  totalResults,
}) => {
  const [showFilters, setShowFilters] = React.useState(false);

  const sortLabels: Record<SortOption, string> = {
    default: 'الافتراضي (الأحدث)',
    price_asc: 'السعر: من الأقل للأعلى',
    price_desc: 'السعر: من الأعلى للأقل',
    availability: 'حسب الأكثر توفراً بالمخزن',
  };

  return (
    <div className="bg-stone-50/90 backdrop-blur-md border-b border-stone-200/80 px-4 py-2.5">
      <div className="max-w-5xl mx-auto flex flex-col gap-2">
        {/* Main Search Input & Filter Toggle */}
        <div className="flex items-center gap-2">
          <div className="relative flex-1">
            <div className="absolute inset-y-0 right-0 pr-3.5 flex items-center pointer-events-none text-stone-400">
              <Search className="w-4 h-4" />
            </div>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="ابحث باسم السلعة، الماركة، أو رمز الكود (SKU)..."
              className="w-full pr-10 pl-9 py-2.5 bg-white border border-stone-200 rounded-xl text-xs sm:text-sm font-medium text-stone-900 placeholder:text-stone-400 focus:outline-hidden focus:border-amber-500 focus:ring-2 focus:ring-amber-500/20 shadow-xs transition-all"
            />
            {searchQuery && (
              <button
                onClick={() => onSearchChange('')}
                className="absolute inset-y-0 left-0 pl-3 flex items-center text-stone-400 hover:text-stone-600 cursor-pointer"
                aria-label="مسح البحث"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Quick Filter Toggle Button */}
          <button
            onClick={() => setShowFilters(!showFilters)}
            className={`p-2.5 rounded-xl border flex items-center gap-1.5 text-xs font-bold transition-colors cursor-pointer shrink-0 ${
              showFilters || onlyInStock || sortOption !== 'default'
                ? 'bg-amber-600 text-white border-amber-600 shadow-xs'
                : 'bg-white text-stone-700 border-stone-200 hover:bg-stone-100'
            }`}
            title="خيارات الفرز والفلترة"
          >
            <SlidersHorizontal className="w-4 h-4" />
            <span className="hidden sm:inline">خيارات الفرز</span>
          </button>
        </div>

        {/* Collapsible Filter & Sort Controls */}
        {showFilters && (
          <div className="p-3 bg-white rounded-xl border border-stone-200 shadow-xs flex flex-wrap items-center justify-between gap-3 text-xs animate-in fade-in slide-in-from-top-1 duration-200">
            {/* Sort Selector */}
            <div className="flex items-center gap-2 flex-wrap">
              <div className="flex items-center gap-1 text-stone-600 font-bold">
                <ArrowDownUp className="w-3.5 h-3.5 text-amber-600" />
                <span>الترتيب حسب:</span>
              </div>
              <select
                value={sortOption}
                onChange={(e) => onSortChange(e.target.value as SortOption)}
                className="bg-stone-50 border border-stone-200 rounded-lg px-2.5 py-1.5 font-medium text-stone-800 focus:outline-hidden focus:border-amber-500 text-xs"
              >
                <option value="default">{sortLabels.default}</option>
                <option value="price_asc">{sortLabels.price_asc}</option>
                <option value="price_desc">{sortLabels.price_desc}</option>
                <option value="availability">{sortLabels.availability}</option>
              </select>
            </div>

            {/* In-Stock Only Toggle */}
            <button
              onClick={onToggleInStock}
              className={`flex items-center gap-2 px-3 py-1.5 rounded-lg border font-semibold transition-all cursor-pointer ${
                onlyInStock
                  ? 'bg-emerald-50 text-emerald-800 border-emerald-300'
                  : 'bg-stone-50 text-stone-600 border-stone-200 hover:bg-stone-100'
              }`}
            >
              <span
                className={`w-3.5 h-3.5 rounded flex items-center justify-center border text-white ${
                  onlyInStock ? 'bg-emerald-600 border-emerald-600' : 'border-stone-300 bg-white'
                }`}
              >
                {onlyInStock && <Check className="w-2.5 h-2.5" />}
              </span>
              <span>المتوفر بالمخزن فقط</span>
            </button>

            {/* Results count indicator */}
            <span className="text-stone-500 font-medium mr-auto">
              تم العثور على: <strong className="text-stone-900">{totalResults}</strong> سلعة
            </span>
          </div>
        )}
      </div>
    </div>
  );
};
