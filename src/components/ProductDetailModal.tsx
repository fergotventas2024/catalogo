import React, { useState } from 'react';
import { Product, PriceType } from '../types';
import { X, ShoppingCart, Check, Tag, Info } from 'lucide-react';

interface ProductDetailModalProps {
  product: Product | null;
  onClose: () => void;
  onAddToCart: (product: Product, quantity: number, priceType: PriceType) => void;
  forcedPriceType?: PriceType | 'both';
}

export const ProductDetailModal: React.FC<ProductDetailModalProps> = ({
  product,
  onClose,
  onAddToCart,
  forcedPriceType = 'both',
}) => {
  const [quantity, setQuantity] = useState<number>(1);
  const [selectedPriceType, setSelectedPriceType] = useState<PriceType>(
    forcedPriceType === 'publico' ? 'publico' : 'mayoreo'
  );
  const [isAdded, setIsAdded] = useState<boolean>(false);

  if (!product) return null;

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
      onClose();
    }, 1000);
  };

  const mayoreoPrice = product.pmayoreo || 0;
  const publicoPrice = product.ppublico || 0;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-md p-4 animate-in fade-in duration-200">
      <div className="bg-slate-900 border border-slate-800 w-full max-w-2xl rounded-3xl shadow-2xl overflow-hidden flex flex-col md:flex-row">
        {/* Image Section */}
        <div className="md:w-1/2 aspect-square bg-slate-950 relative overflow-hidden flex items-center justify-center p-4 border-b md:border-b-0 md:border-r border-slate-800">
          {product.imagen ? (
            <img
              src={product.imagen}
              alt={product.nombre}
              className="w-full h-full object-cover rounded-2xl"
            />
          ) : (
            <div className="w-full h-full rounded-2xl bg-slate-900 border border-slate-800 flex flex-col items-center justify-center p-6 text-center">
              <div className="w-20 h-20 rounded-2xl bg-amber-400/10 border border-amber-400/20 flex items-center justify-center text-amber-400 font-extrabold text-3xl mb-2">
                {product.marca ? product.marca.substring(0, 2).toUpperCase() : 'PR'}
              </div>
              <span className="text-sm font-extrabold text-slate-300">{product.marca}</span>
            </div>
          )}

          <div className="absolute top-4 left-4 bg-slate-950/90 backdrop-blur-md px-3 py-1 rounded-xl border border-amber-400/40 text-xs font-black uppercase text-amber-400">
            {product.marca}
          </div>
        </div>

        {/* Details Section */}
        <div className="md:w-1/2 p-6 flex flex-col justify-between space-y-4 bg-slate-900">
          <div>
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-mono font-bold text-slate-500 uppercase">
                {product.codigo ? `COD: ${product.codigo}` : 'CATÁLOGO OFICIAL'}
              </span>
              <button
                onClick={onClose}
                className="w-8 h-8 rounded-full bg-slate-800 text-slate-400 hover:text-white flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <h3 className="text-lg font-extrabold text-white leading-snug mt-2">
              {product.nombre}
            </h3>

            {/* Price Box */}
            <div className="mt-4 bg-slate-950 border border-slate-800 rounded-2xl p-4 space-y-3">
              {forcedPriceType === 'mayoreo' ? (
                <div className="p-3 rounded-xl bg-amber-400/20 border border-amber-400/50 text-amber-300">
                  <div className="text-[11px] font-black uppercase text-amber-400">
                    Precio de Mayoreo
                  </div>
                  <div className="text-xl font-black text-amber-300 font-mono mt-1">
                    ${mayoreoPrice.toLocaleString('es-MX')}
                  </div>
                </div>
              ) : forcedPriceType === 'publico' ? (
                <div className="p-3 rounded-xl bg-yellow-500/20 border border-yellow-500/50 text-yellow-300">
                  <div className="text-[11px] font-black uppercase text-yellow-400">
                    Precio al Público
                  </div>
                  <div className="text-xl font-black text-yellow-300 font-mono mt-1">
                    ${publicoPrice.toLocaleString('es-MX')}
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div
                    onClick={() => setSelectedPriceType('mayoreo')}
                    className={`p-2.5 rounded-xl cursor-pointer border transition-all ${
                      selectedPriceType === 'mayoreo'
                        ? 'bg-amber-400/20 border-amber-400/50 text-amber-300 ring-1 ring-amber-400'
                        : 'bg-slate-900 border-slate-800 text-slate-400'
                    }`}
                  >
                    <div className="text-[10px] font-bold uppercase">P. Mayoreo</div>
                    <div className="text-base font-extrabold text-amber-400 font-mono mt-0.5">
                      ${mayoreoPrice.toLocaleString('es-MX')}
                    </div>
                  </div>

                  <div
                    onClick={() => setSelectedPriceType('publico')}
                    className={`p-2.5 rounded-xl cursor-pointer border transition-all ${
                      selectedPriceType === 'publico'
                        ? 'bg-yellow-500/20 border-yellow-500/50 text-yellow-300 ring-1 ring-yellow-500'
                        : 'bg-slate-900 border-slate-800 text-slate-400'
                    }`}
                  >
                    <div className="text-[10px] font-bold uppercase">P. Público</div>
                    <div className="text-base font-extrabold text-yellow-300 font-mono mt-0.5">
                      ${publicoPrice.toLocaleString('es-MX')}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          <button
            onClick={handleAdd}
            className={`w-full py-3.5 px-4 rounded-xl font-black text-xs uppercase tracking-wider flex items-center justify-center space-x-2 transition-all shadow-lg ${
              isAdded
                ? 'bg-yellow-400 text-slate-950 shadow-yellow-400/30'
                : 'bg-yellow-400 hover:bg-amber-300 text-slate-950 shadow-yellow-400/20'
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
    </div>
  );
};
