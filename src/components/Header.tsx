import React from 'react';
import { ShoppingBag, ShieldAlert, Image as ImageIcon, Tag } from 'lucide-react';
import { FergotLogo } from './FergotLogo';
import { PriceType } from '../types';

interface HeaderProps {
  cartItemCount: number;
  onOpenCart: () => void;
  onOpenAdmin: () => void;
  onOpenBanners?: () => void;
  onShuffleProducts?: () => void;
  isRandomMode?: boolean;
  forcedPriceType?: PriceType | 'both';
}

export const Header: React.FC<HeaderProps> = ({
  cartItemCount,
  onOpenCart,
  onOpenAdmin,
  onOpenBanners,
  forcedPriceType = 'both',
}) => {
  return (
    <header className="sticky top-0 z-30 bg-slate-900/95 backdrop-blur-md border-b border-slate-800 text-white shadow-xl">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between gap-4">
        {/* Brand Logo & Mode Badge */}
        <div className="flex items-center space-x-3">
          <FergotLogo height={48} />

          {forcedPriceType === 'mayoreo' && (
            <div className="hidden md:flex items-center space-x-1.5 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-400 text-xs font-black uppercase tracking-wider">
              <Tag className="w-3.5 h-3.5" />
              <span>Precios Mayoreo</span>
            </div>
          )}

          {forcedPriceType === 'publico' && (
            <div className="hidden md:flex items-center space-x-1.5 px-3 py-1 rounded-full bg-yellow-500/10 border border-yellow-500/30 text-yellow-300 text-xs font-black uppercase tracking-wider">
              <Tag className="w-3.5 h-3.5" />
              <span>Precios Público</span>
            </div>
          )}
        </div>

        {/* Actions Group */}
        <div className="flex items-center space-x-2 sm:space-x-3">
          {/* Promociones / Banners Button */}
          {onOpenBanners && (
            <button
              onClick={onOpenBanners}
              className="flex items-center space-x-1.5 px-3 py-2 rounded-lg bg-slate-800/80 hover:bg-slate-700 text-amber-300 border border-amber-500/30 text-xs font-semibold transition-all duration-150 hover:border-amber-400/50"
              title="Ver anuncios y banners publicitarios"
            >
              <ImageIcon className="w-4 h-4 text-amber-400" />
              <span className="hidden sm:inline">Anuncios</span>
            </button>
          )}

          {/* Super Admin Access */}
          <button
            onClick={onOpenAdmin}
            className="flex items-center space-x-1.5 px-3 py-2 rounded-lg bg-slate-800/80 hover:bg-slate-700 text-amber-300 border border-amber-500/30 text-xs font-semibold transition-all duration-150 hover:border-amber-400/50"
          >
            <ShieldAlert className="w-4 h-4 text-amber-400" />
            <span className="hidden sm:inline">Super Admin</span>
          </button>

          {/* Cart & Send Quotation Button */}
          <button
            onClick={onOpenCart}
            id="btn-enviar-cotizacion-header"
            className="relative flex items-center space-x-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-yellow-400 to-amber-400 hover:from-yellow-300 hover:to-amber-300 text-slate-950 font-black text-sm shadow-lg shadow-amber-400/25 border border-yellow-300 transition-all duration-200 transform hover:-translate-y-0.5 active:translate-y-0"
          >
            <div className="relative">
              <ShoppingBag className="w-5 h-5 text-slate-950" />
              {cartItemCount > 0 && (
                <span className="absolute -top-2 -right-2 bg-slate-950 text-amber-400 text-[10px] font-black w-4 h-4 rounded-full flex items-center justify-center border border-amber-400 animate-pulse">
                  {cartItemCount}
                </span>
              )}
            </div>
            <span>Enviar cotización</span>
          </button>
        </div>
      </div>
    </header>
  );
};
