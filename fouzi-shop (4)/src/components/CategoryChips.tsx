import React from 'react';
import { 
  LayoutGrid, 
  Cookie, 
  Candy, 
  Nut, 
  Sparkles, 
  Layers, 
  CupSoda, 
  Utensils 
} from 'lucide-react';
import { Category, CategoryId } from '../types';

interface CategoryChipsProps {
  categories: Category[];
  selectedCategory: CategoryId;
  onSelectCategory: (id: CategoryId) => void;
  categoryCounts: Record<CategoryId, number>;
}

export const CategoryChips: React.FC<CategoryChipsProps> = ({
  categories,
  selectedCategory,
  onSelectCategory,
  categoryCounts,
}) => {
  const getIcon = (iconName: string, isSelected: boolean) => {
    const iconClass = `w-4 h-4 ${isSelected ? 'text-amber-700' : 'text-stone-500'}`;
    switch (iconName) {
      case 'LayoutGrid':
        return <LayoutGrid className={iconClass} />;
      case 'Cookie':
        return <Cookie className={iconClass} />;
      case 'Candy':
        return <Candy className={iconClass} />;
      case 'Nut':
        return <Nut className={iconClass} />;
      case 'Sparkles':
        return <Sparkles className={iconClass} />;
      case 'Layers':
        return <Layers className={iconClass} />;
      case 'CupSoda':
        return <CupSoda className={iconClass} />;
      case 'Utensils':
        return <Utensils className={iconClass} />;
      default:
        return <LayoutGrid className={iconClass} />;
    }
  };

  return (
    <div className="w-full overflow-x-auto no-scrollbar py-2 px-4 scroll-smooth">
      <div className="flex items-center gap-2 min-w-max">
        {categories.map((cat) => {
          const isSelected = selectedCategory === cat.id;
          const count = categoryCounts[cat.id] ?? 0;

          return (
            <button
              key={cat.id}
              onClick={() => onSelectCategory(cat.id)}
              className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all duration-200 cursor-pointer border ${
                isSelected
                  ? 'bg-amber-500/15 border-amber-500 text-amber-950 shadow-xs'
                  : 'bg-white border-stone-200/90 text-stone-700 hover:bg-stone-50 hover:border-stone-300'
              }`}
            >
              {getIcon(cat.iconName, isSelected)}
              <span>{cat.name}</span>
              <span
                className={`text-[11px] px-1.5 py-0.5 rounded-md font-semibold transition-colors ${
                  isSelected
                    ? 'bg-amber-500 text-white'
                    : 'bg-stone-100 text-stone-600'
                }`}
              >
                {count}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
};
