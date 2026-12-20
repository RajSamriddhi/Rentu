import React from 'react';
import {
  Wrench,
  Tv,
  Tent,
  Coffee,
  Shirt,
  BookOpen,
  Dumbbell,
  Sparkles,
  LayoutGrid,
} from 'lucide-react';

export interface CategoryItem {
  name: string;
  label: string;
  icon: React.ReactNode;
  tint?: string;
}

export const CATEGORIES: CategoryItem[] = [
  { name: 'Tools & DIY', label: 'Tools', icon: <Wrench className="w-[18px] h-[18px]" />, tint: '#FFE58A' },
  { name: 'Electronics & Tech', label: 'Tech', icon: <Tv className="w-[18px] h-[18px]" />, tint: '#A8D8FF' },
  { name: 'Camping & Outdoor', label: 'Outdoor', icon: <Tent className="w-[18px] h-[18px]" />, tint: '#B8F2D0' },
  { name: 'Home & Appliances', label: 'Home', icon: <Coffee className="w-[18px] h-[18px]" />, tint: '#FFCBA4' },
  { name: 'Clothing & Fits', label: 'Fashion', icon: <Shirt className="w-[18px] h-[18px]" />, tint: '#FFC8DD' },
  { name: 'Books & Media', label: 'Books', icon: <BookOpen className="w-[18px] h-[18px]" />, tint: '#CDB4FF' },
  { name: 'Sports & Fitness', label: 'Sports', icon: <Dumbbell className="w-[18px] h-[18px]" />, tint: '#FFE58A' },
  { name: 'Other', label: 'More', icon: <Sparkles className="w-[18px] h-[18px]" />, tint: '#B8F2D0' },
];

interface CategoryTilesProps {
  selectedCategory: string;
  onSelectCategory: (cat: string) => void;
}

export const CategoryTiles: React.FC<CategoryTilesProps> = ({
  selectedCategory,
  onSelectCategory,
}) => {
  const chips: CategoryItem[] = [
    { name: 'All', label: 'All', icon: <LayoutGrid className="w-[18px] h-[18px]" />, tint: '#FFFFFF' },
    ...CATEGORIES,
  ];

  return (
    <div className="py-8">
      <div className="section-head mb-6">
        <span className="num">02</span>
        <h2 className="font-display font-extrabold text-3xl sm:text-4xl text-ink">Browse by category</h2>
      </div>

      <div className="flex flex-wrap gap-2.5 sm:gap-3">
        {chips.map((cat) => {
          const isSelected = selectedCategory === cat.name;
          return (
            <button
              key={cat.name}
              type="button"
              aria-pressed={isSelected}
              onClick={() => onSelectCategory(isSelected && cat.name !== 'All' ? 'All' : cat.name)}
              className={`group inline-flex items-center gap-2.5 pl-2 pr-4 py-2 rounded-2xl border-2 border-[#1A1A1A] font-bold text-sm shadow-md press cursor-pointer ${
                isSelected ? 'bg-[#1A1A1A] text-[#FFF8EF]' : 'bg-surface text-ink'
              }`}
            >
              <span
                className="w-8 h-8 rounded-xl border-2 border-[#1A1A1A] grid place-items-center text-[#1A1A1A] transition-transform group-hover:-rotate-12"
                style={{ background: cat.tint }}
              >
                {cat.icon}
              </span>
              {cat.label}
            </button>
          );
        })}
      </div>
    </div>
  );
};
