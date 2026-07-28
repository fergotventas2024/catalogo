import React, { useState, useEffect } from 'react';
import { Banner } from '../types';
import { ChevronLeft, ChevronRight, ShoppingBag, ArrowRight, X } from 'lucide-react';
import { FergotLogo } from './FergotLogo';

interface BannerModalProps {
  isOpen: boolean;
  onClose: () => void;
  banners: Banner[];
}

export const BannerModal: React.FC<BannerModalProps> = ({
  isOpen,
  onClose,
  banners,
}) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [progress, setProgress] = useState(0);

  // Auto-advance banner every 8 seconds (8000ms)
  useEffect(() => {
    if (!isOpen || !banners || banners.length === 0) return;

    setProgress(0);
    const intervalMs = 100;
    const totalMs = 8000;
    const step = (intervalMs / totalMs) * 100;

    const timer = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          setCurrentIndex((idx) => (idx + 1) % banners.length);
          return 0;
        }
        return prev + step;
      });
    }, intervalMs);

    return () => clearInterval(timer);
  }, [isOpen, currentIndex, banners]);

  if (!isOpen || !banners || banners.length === 0) return null;

  const currentBanner = banners[currentIndex] || banners[0];

  const handlePrev = () => {
    setCurrentIndex((prev) => (prev === 0 ? banners.length - 1 : prev - 1));
    setProgress(0);
  };

  const handleNext = () => {
    setCurrentIndex((prev) => (prev + 1) % banners.length);
    setProgress(0);
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/95 backdrop-blur-xl flex flex-col justify-between p-4 sm:p-6 md:p-8 animate-in fade-in duration-300 select-none overflow-hidden">
      {/* Top Header Row */}
      <div className="w-full max-w-5xl mx-auto flex items-center justify-between z-10">
        <FergotLogo height={42} />

        <div className="flex items-center space-x-3">
          <span className="text-xs font-mono font-bold text-amber-400 bg-amber-500/10 border border-amber-500/20 px-3 py-1 rounded-full">
            {currentIndex + 1} / {banners.length}
          </span>
          <button
            onClick={onClose}
            className="p-2 rounded-xl bg-slate-900 border border-slate-800 hover:bg-slate-800 text-slate-400 hover:text-white transition-colors"
            title="Cerrar y ver catálogo"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Center 16:9 Banner Carousel */}
      <div className="w-full max-w-5xl mx-auto my-auto flex flex-col items-center justify-center">
        <div className="relative w-full aspect-[16/9] max-h-[65vh] rounded-2xl sm:rounded-3xl overflow-hidden border border-slate-800 bg-slate-900 shadow-2xl group flex items-center justify-center">
          {/* Banner Image */}
          <img
            key={currentBanner.id || currentIndex}
            src={currentBanner.imageUrl}
            alt={currentBanner.title || `Banner ${currentIndex + 1}`}
            className="w-full h-full object-cover transition-all duration-700 ease-out"
          />

          {/* Dark Overlay Gradient for Text Readability */}
          {(currentBanner.title || currentBanner.subtitle) && (
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/30 to-transparent flex flex-col justify-end p-6 sm:p-10 text-left">
              {currentBanner.title && (
                <h2 className="text-xl sm:text-3xl md:text-4xl font-black text-white uppercase tracking-tight drop-shadow-md">
                  {currentBanner.title}
                </h2>
              )}
              {currentBanner.subtitle && (
                <p className="text-xs sm:text-base text-amber-300/90 font-medium mt-1 sm:mt-2 max-w-2xl drop-shadow">
                  {currentBanner.subtitle}
                </p>
              )}
            </div>
          )}

          {/* Left Arrow Button */}
          {banners.length > 1 && (
            <button
              onClick={handlePrev}
              className="absolute left-3 sm:left-5 top-1/2 -translate-y-1/2 p-2.5 sm:p-3 rounded-2xl bg-slate-950/70 border border-slate-700/80 text-white hover:bg-amber-500 hover:text-slate-950 transition-all duration-200 shadow-lg backdrop-blur-sm opacity-80 group-hover:opacity-100"
              title="Anterior"
            >
              <ChevronLeft className="w-5 h-5 sm:w-6 sm:h-6" />
            </button>
          )}

          {/* Right Arrow Button */}
          {banners.length > 1 && (
            <button
              onClick={handleNext}
              className="absolute right-3 sm:right-5 top-1/2 -translate-y-1/2 p-2.5 sm:p-3 rounded-2xl bg-slate-950/70 border border-slate-700/80 text-white hover:bg-amber-500 hover:text-slate-950 transition-all duration-200 shadow-lg backdrop-blur-sm opacity-80 group-hover:opacity-100"
              title="Siguiente"
            >
              <ChevronRight className="w-5 h-5 sm:w-6 sm:h-6" />
            </button>
          )}

          {/* Progress Bar for 8s Timer */}
          <div className="absolute top-0 left-0 right-0 h-1.5 bg-slate-950/50">
            <div
              className="h-full bg-gradient-to-r from-amber-500 to-yellow-400 transition-all duration-100 ease-linear"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>

        {/* Carousel Dots */}
        {banners.length > 1 && (
          <div className="flex items-center space-x-2 mt-4">
            {banners.map((_, idx) => (
              <button
                key={idx}
                onClick={() => {
                  setCurrentIndex(idx);
                  setProgress(0);
                }}
                className={`h-2 rounded-full transition-all duration-300 ${
                  idx === currentIndex
                    ? 'w-8 bg-amber-400'
                    : 'w-2 bg-slate-700 hover:bg-slate-500'
                }`}
                title={`Ir al anuncio ${idx + 1}`}
              />
            ))}
          </div>
        )}
      </div>

      {/* Bottom Action Area with "Ver catálogo" button */}
      <div className="w-full max-w-md mx-auto flex flex-col items-center pt-4 z-10">
        <button
          onClick={onClose}
          id="btn-ver-catalogo-popup"
          className="w-full py-4 px-8 rounded-2xl bg-gradient-to-r from-yellow-400 via-amber-400 to-amber-500 hover:from-yellow-300 hover:to-amber-400 text-slate-950 font-black text-base sm:text-lg uppercase tracking-wider flex items-center justify-center space-x-3 transition-all duration-200 shadow-xl shadow-amber-400/25 border border-yellow-300 hover:scale-[1.02] active:scale-[0.98] cursor-pointer"
        >
          <ShoppingBag className="w-6 h-6 text-slate-950" />
          <span>Ver catálogo</span>
          <ArrowRight className="w-6 h-6 text-slate-950" />
        </button>
        <p className="text-[11px] text-slate-400 mt-2 font-medium">
          Haz clic para explorar todo el catálogo de productos y precios
        </p>
      </div>
    </div>
  );
};
