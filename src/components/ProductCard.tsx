import React, { useState } from 'react';
import { Product, PriceType } from '../types';
import { Plus, Minus, Check, Tag, Info, ShoppingCart } from 'lucide-react';

interface ProductCardProps {
  product: Product;
  onAddToCart: (product: Product, quantity: number, priceType: PriceType) => void;
  onViewDetails?: (product: Product) => void;
  forcedPriceType?: PriceType | 'both';
}

export const ProductCard: React.FC<ProductCardProps> = ({
  product,
  onAddToCart,
  onViewDetails,
  forcedPriceType = 'both',
}) => {
  const [quantity, setQuantity] = useState<number>(1);
  const [selectedPriceType, setSelectedPriceType] = useState<PriceType>(
    forcedPriceType === 'publico' ? 'publico' : 'mayoreo'
  );
  const [isAdded, setIsAdded] = useState<boolean>(false);

  const effectivePriceType: PriceType =
    forcedPriceType === 'mayoreo'
      ? 'mayoreo'
      : forcedPriceType === 'publico'
      ? 'publico'
      : selectedPriceType;

  const handleAdd = () => {
    onAddToCart(product, quantity, effectivePriceType);
    setIsAdded(true);
    setTimeout(() => {
      setIsAdded(false);
    }, 1200);
  };

  const handleQuantityChange = (delta: number) => {
    setQuantity((prev) => Math.max(1, prev + delta));
  };

  // Determine pricing values
  const mayoreoPrice = product.pmayoreo || 0;
  const publicoPrice = product.ppublico || 0;

  return (
    <div className="group bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-lg hover:shadow-2xl hover:border-slate-700 transition-all duration-300 flex flex-col justify-between">
      <div>
        {/* Image Container / Placeholder */}
        <div
          onClick={() => onViewDetails?.(product)}
          className="relative aspect-square w-full bg-slate-950 overflow-hidden cursor-pointer group-hover:opacity-95 transition-opacity"
        >
          {product.imagen ? (
            <img
              src={product.imagen}
              alt={product.nombre}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              loading="lazy"
            />
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-slate-900 via-slate-800 to-slate-950 flex flex-col items-center justify-center p-6 text-center">
              <div className="w-16 h-16 rounded-2xl bg-amber-400/10 border border-amber-400/20 flex items-center justify-center text-amber-400 font-extrabold text-2xl mb-2">
                {product.marca ? product.marca.substring(0, 2).toUpperCase() : 'PR'}
              </div>
              <span className="text-xs text-slate-400 font-medium">{product.marca}</span>
            </div>
          )}

          {/* Brand Badge overlay */}
          <div translate="no" className="absolute top-3 left-3 bg-slate-950/90 backdrop-blur-md px-2.5 py-1 rounded-lg border border-amber-400/40 text-[11px] font-black uppercase text-amber-400 tracking-wider shadow-sm notranslate">
            {product.marca}
          </div>

          {/* Product Code Badge */}
          {product.codigo && (
            <div className="absolute bottom-2 left-3 bg-slate-900/90 text-slate-400 text-[10px] font-mono px-2 py-0.5 rounded border border-slate-800">
              COD: {product.codigo}
            </div>
          )}
        </div>

        {/* Content Body */}
        <div className="p-4 space-y-3">
          {/* Title */}
          <h3
            onClick={() => onViewDetails?.(product)}
            className="text-slate-100 font-bold text-sm leading-snug line-clamp-2 hover:text-amber-400 cursor-pointer transition-colors min-h-[2.5rem]"
            title={product.nombre}
          >
            {product.nombre}
          </h3>

          {/* Price Grid */}
          <div className="bg-slate-950/70 border border-slate-800/80 rounded-xl p-3 space-y-2">
            {forcedPriceType === 'mayoreo' ? (
              /* Exclusive Mayoreo Price Box */
              <div className="p-2.5 rounded-lg bg-amber-400/20 border border-amber-400/50 text-amber-300 ring-1 ring-amber-400/30">
                <div className="text-[10px] uppercase font-black tracking-wider text-amber-400/90 flex items-center justify-between">
                  <span>Precio de Mayoreo</span>
                  <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse"></span>
                </div>
                <div className="text-base font-extrabold text-amber-300 font-mono mt-0.5">
                  ${mayoreoPrice.toLocaleString('es-MX')}
                </div>
              </div>
            ) : forcedPriceType === 'publico' ? (
              /* Exclusive Public Price Box */
              <div className="p-2.5 rounded-lg bg-yellow-500/20 border border-yellow-500/50 text-yellow-300 ring-1 ring-yellow-500/30">
                <div className="text-[10px] uppercase font-black tracking-wider text-yellow-400/90 flex items-center justify-between">
                  <span>Precio al Público</span>
                  <span className="w-2 h-2 rounded-full bg-yellow-400 animate-pulse"></span>
                </div>
                <div className="text-base font-extrabold text-yellow-300 font-mono mt-0.5">
                  ${publicoPrice.toLocaleString('es-MX')}
                </div>
              </div>
            ) : (
              /* Dual Price Selection Grid */
              <div className="grid grid-cols-2 gap-2 text-xs">
                {/* Mayoreo */}
                <div
                  onClick={() => setSelectedPriceType('mayoreo')}
                  className={`p-2 rounded-lg cursor-pointer transition-all border ${
                    selectedPriceType === 'mayoreo'
                      ? 'bg-amber-400/20 border-amber-400/50 text-amber-300 ring-1 ring-amber-400/30'
                      : 'bg-slate-900/80 border-slate-800 text-slate-400 hover:border-slate-700'
                  }`}
                >
                  <div className="text-[10px] uppercase font-bold text-slate-400 flex items-center justify-between">
                    <span>P. Mayoreo</span>
                    {selectedPriceType === 'mayoreo' && (
                      <span className="w-1.5 h-1.5 rounded-full bg-amber-400"></span>
                    )}
                  </div>
                  <div className="text-sm font-extrabold text-amber-400 font-mono mt-0.5">
                    ${mayoreoPrice.toLocaleString('es-MX')}
                  </div>
                </div>

                {/* Público */}
                <div
                  onClick={() => setSelectedPriceType('publico')}
                  className={`p-2 rounded-lg cursor-pointer transition-all border ${
                    selectedPriceType === 'publico'
                      ? 'bg-yellow-500/20 border-yellow-500/50 text-yellow-300 ring-1 ring-yellow-500/30'
                      : 'bg-slate-900/80 border-slate-800 text-slate-400 hover:border-slate-700'
                  }`}
                >
                  <div className="text-[10px] uppercase font-bold text-slate-400 flex items-center justify-between">
                    <span>P. Público</span>
                    {selectedPriceType === 'publico' && (
                      <span className="w-1.5 h-1.5 rounded-full bg-yellow-400"></span>
                    )}
                  </div>
                  <div className="text-sm font-extrabold text-yellow-300 font-mono mt-0.5">
                    ${publicoPrice.toLocaleString('es-MX')}
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Quantity Selector */}
          <div className="flex items-center justify-between pt-1">
            <span className="text-xs font-semibold text-slate-400">Cantidad:</span>
            <div className="flex items-center space-x-1 bg-slate-950 border border-slate-800 rounded-lg p-1">
              <button
                onClick={() => handleQuantityChange(-1)}
                className="w-7 h-7 rounded-md bg-slate-800 text-slate-300 hover:bg-slate-700 hover:text-white flex items-center justify-center transition-colors"
                title="Disminuir"
              >
                <Minus className="w-3.5 h-3.5" />
              </button>
              <span className="w-8 text-center text-xs font-bold font-mono text-white">
                {quantity}
              </span>
              <button
                onClick={() => handleQuantityChange(1)}
                className="w-7 h-7 rounded-md bg-slate-800 text-slate-300 hover:bg-slate-700 hover:text-white flex items-center justify-center transition-colors"
                title="Aumentar"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Action Button - REQUIREMENT: 'un boton que diga "agregar a cotización"' */}
      <div className="p-4 pt-0">
        <button
          onClick={handleAdd}
          id={`btn-agregar-${product.id}`}
          className={`w-full py-3 px-4 rounded-xl font-black text-xs uppercase tracking-wider flex items-center justify-center space-x-2 transition-all duration-200 shadow-md ${
            isAdded
              ? 'bg-yellow-400 text-slate-950 shadow-yellow-400/30 scale-[0.98]'
              : 'bg-yellow-400 hover:bg-amber-300 text-slate-950 shadow-yellow-400/20 active:scale-[0.98]'
          }`}
        >
          {isAdded ? (
            <>
              <Check className="w-4 h-4 stroke-[3]" />
              <span>¡Agregado a cotización!</span>
            </>
          ) : (
            <>
              <ShoppingCart className="w-4 h-4" />
              <span>agregar a cotización</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
};
