import React from 'react';
import { Tag, Check, X, Sparkles } from 'lucide-react';

interface BrandInfo {
  name: string;
  count: number;
}

interface BrandSelectorProps {
  selectedLetter: string | null;
  brands: BrandInfo[];
  selectedBrand: string | null;
  onSelectBrand: (brand: string | null) => void;
  isRandomMode: boolean;
}

export const BrandSelector: React.FC<BrandSelectorProps> = ({
  selectedLetter,
  brands,
  selectedBrand,
  onSelectBrand,
  isRandomMode,
}) => {
  if (brands.length === 0 && selectedLetter) {
    return (
      <div className="bg-slate-800/50 border border-slate-700/60 rounded-xl p-4 text-center my-4 text-slate-300">
        <p className="text-sm font-medium">
          No hay marcas registradas con la letra <span className="text-amber-400 font-bold">"{selectedLetter}"</span>.
        </p>
      </div>
    );
  }

  return (
    <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-4 my-4 backdrop-blur-sm shadow-lg">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center space-x-2">
          <Tag className="w-4 h-4 text-amber-400" />
          <h2 className="text-xs font-extrabold uppercase tracking-wider text-slate-200">
            {selectedLetter
              ? `Marcas con la letra "${selectedLetter}" (${brands.length})`
              : `Selecciona una letra en el abecedario superior`}
          </h2>
        </div>

        {selectedBrand && (
          <button
            onClick={() => onSelectBrand(null)}
            className="flex items-center space-x-1 px-2.5 py-1 rounded-lg bg-amber-400/20 text-amber-300 border border-amber-400/30 text-xs font-bold hover:bg-amber-400/30 transition-colors"
          >
            <span>Ver todas las de "{selectedLetter}"</span>
            <X className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      {/* Brand Chips / Buttons */}
      <div className="flex flex-wrap gap-2 max-h-36 overflow-y-auto pr-1 no-scrollbar" translate="no">
        {brands.map((brand) => {
          const isSelected = selectedBrand?.toLowerCase() === brand.name.toLowerCase();

          return (
            <button
              key={brand.name}
              onClick={() => onSelectBrand(isSelected ? null : brand.name)}
              translate="no"
              className={`flex items-center space-x-2 px-3.5 py-1.5 rounded-xl text-xs font-black transition-all duration-150 border notranslate ${
                isSelected
                  ? 'bg-yellow-400 text-slate-950 border-yellow-300 shadow-md scale-105 shadow-yellow-400/20'
                  : 'bg-slate-800 text-slate-200 border-slate-700 hover:border-amber-400/50 hover:bg-slate-700/90'
              }`}
            >
              <span className="notranslate" translate="no">{brand.name}</span>
              <span
                className={`px-1.5 py-0.2 rounded-full text-[10px] ${
                  isSelected
                    ? 'bg-slate-950/20 text-slate-950 font-extrabold'
                    : 'bg-slate-700 text-slate-300'
                }`}
              >
                {brand.count}
              </span>
              {isSelected && <Check className="w-3.5 h-3.5 stroke-[3]" />}
            </button>
          );
        })}
      </div>

      {isRandomMode && !selectedBrand && (
        <p className="mt-2.5 text-[11px] text-slate-400 italic flex items-center space-x-1">
          <Sparkles className="w-3 h-3 text-amber-400 inline" />
          <span>
            Haz clic en cualquier marca para ver sus productos específicos.
          </span>
        </p>
      )}
    </div>
  );
};
