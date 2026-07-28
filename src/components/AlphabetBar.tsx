import React from 'react';

interface AlphabetBarProps {
  selectedLetter: string | null;
  onSelectLetter: (letter: string | null) => void;
  availableLetters: Set<string>;
  totalProductsCount: number;
}

const ALPHABET = [
  'A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J', 'K', 'L', 'M',
  'N', 'Ñ', 'O', 'P', 'Q', 'R', 'S', 'T', 'U', 'V', 'W', 'X', 'Y', 'Z'
];

export const AlphabetBar: React.FC<AlphabetBarProps> = ({
  selectedLetter,
  onSelectLetter,
  availableLetters,
  totalProductsCount,
}) => {
  return (
    <div className="bg-slate-900 border-b border-slate-800 py-3 px-4 shadow-inner">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-start gap-3 sm:gap-4">
        {/* Title / Info label */}
        <div className="flex items-center space-x-2 shrink-0">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            Filtrar por inicial:
          </span>
          {selectedLetter && (
            <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-bold bg-amber-400/20 text-amber-300 border border-amber-400/40">
              Letra "{selectedLetter}"
            </span>
          )}
        </div>

        {/* Alphabet Buttons Row */}
        <div className="overflow-x-auto pb-1 md:pb-0 no-scrollbar max-w-full" translate="no">
          <div className="flex items-center space-x-1 min-w-max notranslate" translate="no">
            {/* Individual Letter Buttons (A - Z, Ñ) */}
            {ALPHABET.map((letter) => {
              const hasBrands = availableLetters.has(letter);
              const isSelected = selectedLetter === letter;

              return (
                <button
                  key={letter}
                  disabled={!hasBrands && !isSelected}
                  onClick={() => onSelectLetter(isSelected ? null : letter)}
                  translate="no"
                  className={`w-7 h-7 sm:w-8 sm:h-8 rounded-lg text-xs font-black flex items-center justify-center transition-all duration-150 notranslate ${
                    isSelected
                      ? 'bg-yellow-400 text-slate-950 ring-2 ring-yellow-300 scale-105 shadow-md shadow-yellow-400/30'
                      : hasBrands
                      ? 'bg-slate-800 text-slate-100 hover:bg-amber-400/20 hover:text-amber-300 border border-slate-700 cursor-pointer'
                      : 'bg-slate-950/40 text-slate-600 border border-slate-900 cursor-not-allowed opacity-50'
                  }`}
                  title={
                    hasBrands
                      ? `Ver marcas con la letra ${letter}`
                      : `No hay marcas registradas con la letra ${letter}`
                  }
                >
                  {letter}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
