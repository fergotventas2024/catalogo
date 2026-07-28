import React, { useState, useEffect, useMemo } from 'react';
import { Product, CartItem, PriceType, Banner } from './types';
import {
  getStoredProducts,
  subscribeToProducts,
  saveProducts,
  resetToDefaultProducts,
  shuffleArray,
  getStoredBanners,
  subscribeToBanners,
  saveBanners,
} from './services/storage';
import { Header } from './components/Header';
import { AlphabetBar } from './components/AlphabetBar';
import { BrandSelector } from './components/BrandSelector';
import { ProductCard } from './components/ProductCard';
import { CartModal } from './components/CartModal';
import { AdminModal } from './components/AdminModal';
import { ProductDetailModal } from './components/ProductDetailModal';
import { BannerModal } from './components/BannerModal';
import { Pagination } from './components/Pagination';
import { Search, Sparkles, Filter, PackageX, RefreshCw, ArrowUpDown, ArrowUp, ArrowDown } from 'lucide-react';

const ITEMS_PER_PAGE = 24;

export default function App() {
  // Database products state
  const [products, setProducts] = useState<Product[]>([]);
  // Random shuffled array generated on load / reset
  const [shuffledProducts, setShuffledProducts] = useState<Product[]>([]);
  // Display products (shuffled or brand filtered)
  const [displayProducts, setDisplayProducts] = useState<Product[]>([]);

  // Filters
  const [selectedLetter, setSelectedLetter] = useState<string | null>(null);
  const [selectedBrand, setSelectedBrand] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [priceSort, setPriceSort] = useState<'none' | 'asc' | 'desc'>('none');
  const [currentPage, setCurrentPage] = useState<number>(1);

  // Cart / Quotation state
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [isCartOpen, setIsCartOpen] = useState<boolean>(false);

  // Banners state
  const [banners, setBanners] = useState<Banner[]>([]);
  const [isBannerModalOpen, setIsBannerModalOpen] = useState<boolean>(true);

  // Forced Price Mode state from URL query param (e.g. ?precio=mayoreo or ?precio=publico)
  const [forcedPriceType, setForcedPriceType] = useState<PriceType | 'both'>('both');

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const p = params.get('precio') || params.get('price') || params.get('tipo');
    if (p === 'mayoreo') {
      setForcedPriceType('mayoreo');
    } else if (p === 'publico') {
      setForcedPriceType('publico');
    }
  }, []);

  // Modals state
  const [isAdminOpen, setIsAdminOpen] = useState<boolean>(false);
  const [detailProduct, setDetailProduct] = useState<Product | null>(null);

  // Load initial products and subscribe to real-time Cloud Firestore updates
  useEffect(() => {
    const loaded = getStoredProducts();
    if (loaded && loaded.length > 0) {
      setProducts(loaded);
      setShuffledProducts(shuffleArray(loaded));
    }

    const unsubscribe = subscribeToProducts((cloudProducts) => {
      if (cloudProducts && cloudProducts.length > 0) {
        setProducts(cloudProducts);
        setShuffledProducts(shuffleArray(cloudProducts));
      }
    });

    return () => unsubscribe();
  }, []);

  // Load initial banners and subscribe to Firestore updates
  useEffect(() => {
    const loadedBanners = getStoredBanners();
    if (loadedBanners && loadedBanners.length > 0) {
      setBanners(loadedBanners);
    }

    const unsubscribeBanners = subscribeToBanners((cloudBanners) => {
      if (cloudBanners && cloudBanners.length > 0) {
        setBanners(cloudBanners);
      }
    });

    return () => unsubscribeBanners();
  }, []);

  const handleUpdateBanners = async (newBanners: Banner[]) => {
    setBanners(newBanners);
    await saveBanners(newBanners);
  };

  // Compute available letters from existing brands in DB
  const availableLetters = useMemo(() => {
    const letters = new Set<string>();
    products.forEach((p) => {
      if (p.marca && p.marca.trim().length > 0) {
        let firstChar = p.marca.trim()[0].toUpperCase();
        if (firstChar === 'N' && p.marca.trim().toUpperCase().startsWith('Ñ')) {
          firstChar = 'Ñ';
        }
        letters.add(firstChar);
      }
    });
    return letters;
  }, [products]);

  // Compute brands matching selected letter or search
  const availableBrands = useMemo(() => {
    const brandCounts = new Map<string, number>();

    products.forEach((p) => {
      if (!p.marca) return;
      const brandName = p.marca.trim();
      let firstChar = brandName[0].toUpperCase();
      if (brandName.toUpperCase().startsWith('Ñ')) firstChar = 'Ñ';

      // Filter by selected letter if active
      if (selectedLetter && firstChar !== selectedLetter.toUpperCase()) {
        return;
      }

      const existingCount = brandCounts.get(brandName) || 0;
      brandCounts.set(brandName, existingCount + 1);
    });

    return Array.from(brandCounts.entries())
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => a.name.localeCompare(b.name));
  }, [products, selectedLetter]);

  // Update display products based on filters
  useEffect(() => {
    let result: Product[] = [];

    // Filter by Brand if selected
    if (selectedBrand) {
      result = products.filter(
        (p) => p.marca?.toLowerCase() === selectedBrand.toLowerCase()
      );
    } else if (selectedLetter) {
      // Filter by letter if letter selected without brand
      result = products.filter((p) => {
        if (!p.marca) return false;
        let firstChar = p.marca.trim()[0].toUpperCase();
        if (p.marca.trim().toUpperCase().startsWith('Ñ')) firstChar = 'Ñ';
        return firstChar === selectedLetter.toUpperCase();
      });
    } else if (searchQuery.trim()) {
      // Filter by search query if typed
      const q = searchQuery.toLowerCase().trim();
      result = products.filter(
        (p) =>
          p.nombre.toLowerCase().includes(q) ||
          p.marca.toLowerCase().includes(q) ||
          (p.codigo && p.codigo.toLowerCase().includes(q))
      );
    } else {
      // REQUIREMENT: Show random products initially (25 per page) and when filters cleared
      result = shuffledProducts.length > 0 ? shuffledProducts : shuffleArray(products);
    }

    // Sort by P. Mayoreo if priceSort filter is active
    if (priceSort === 'asc') {
      result = [...result].sort((a, b) => (a.pmayoreo || 0) - (b.pmayoreo || 0));
    } else if (priceSort === 'desc') {
      result = [...result].sort((a, b) => (b.pmayoreo || 0) - (a.pmayoreo || 0));
    }

    setDisplayProducts(result);
    setCurrentPage(1);
  }, [products, shuffledProducts, selectedBrand, selectedLetter, searchQuery, priceSort]);

  // Pagination calculation
  const totalPages = Math.max(1, Math.ceil(displayProducts.length / ITEMS_PER_PAGE));

  const paginatedProducts = useMemo(() => {
    const start = (currentPage - 1) * ITEMS_PER_PAGE;
    return displayProducts.slice(start, start + ITEMS_PER_PAGE);
  }, [displayProducts, currentPage]);

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Handle letter select
  const handleSelectLetter = (letter: string | null) => {
    setSelectedLetter(letter);
    setSelectedBrand(null); // Reset brand when changing letter
    setCurrentPage(1);
  };

  // Handle brand select
  const handleSelectBrand = (brand: string | null) => {
    setSelectedBrand(brand);
    setCurrentPage(1);
  };

  // Handle shuffle products
  const handleShuffleProducts = () => {
    setSelectedLetter(null);
    setSelectedBrand(null);
    setSearchQuery('');
    setPriceSort('none');
    setCurrentPage(1);
    setShuffledProducts(shuffleArray(products));
  };

  // Cart operations
  const handleAddToCart = (
    product: Product,
    quantity: number,
    priceType: PriceType
  ) => {
    setCartItems((prevItems) => {
      const existingIndex = prevItems.findIndex(
        (item) =>
          item.product.id === product.id && item.selectedPriceType === priceType
      );

      if (existingIndex > -1) {
        const updated = [...prevItems];
        updated[existingIndex].quantity += quantity;
        return updated;
      } else {
        return [
          ...prevItems,
          { product, quantity, selectedPriceType: priceType },
        ];
      }
    });
  };

  const handleUpdateCartQuantity = (
    productId: string,
    priceType: string,
    delta: number
  ) => {
    setCartItems((prevItems) => {
      return prevItems
        .map((item) => {
          if (
            item.product.id === productId &&
            item.selectedPriceType === priceType
          ) {
            const newQty = item.quantity + delta;
            return newQty > 0 ? { ...item, quantity: newQty } : null;
          }
          return item;
        })
        .filter(Boolean) as CartItem[];
    });
  };

  const handleRemoveCartItem = (productId: string, priceType: string) => {
    setCartItems((prev) =>
      prev.filter(
        (item) =>
          !(item.product.id === productId && item.selectedPriceType === priceType)
      )
    );
  };

  // Super Admin updates database
  const handleUpdateDatabase = async (newProducts: Product[]) => {
    setProducts(newProducts);
    setDisplayProducts(shuffleArray(newProducts));
    setSelectedLetter(null);
    setSelectedBrand(null);
    await saveProducts(newProducts);
  };

  // Reset database to default
  const handleResetDatabase = async () => {
    const defaults = await resetToDefaultProducts();
    setProducts(defaults);
    setDisplayProducts(shuffleArray(defaults));
    setSelectedLetter(null);
    setSelectedBrand(null);
  };

  const cartTotalItemCount = cartItems.reduce(
    (sum, item) => sum + item.quantity,
    0
  );

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans selection:bg-yellow-400 selection:text-slate-950">
      {/* Header */}
      <Header
        cartItemCount={cartTotalItemCount}
        onOpenCart={() => setIsCartOpen(true)}
        onOpenAdmin={() => setIsAdminOpen(true)}
        onOpenBanners={() => setIsBannerModalOpen(true)}
        onShuffleProducts={handleShuffleProducts}
        isRandomMode={!selectedBrand && !selectedLetter && !searchQuery}
        forcedPriceType={forcedPriceType}
      />

      {/* Alphabet Navigation Bar (REQUIREMENT: "El catálogo tendrá en la parte superiror las letras del abecedario...") */}
      <AlphabetBar
        selectedLetter={selectedLetter}
        onSelectLetter={handleSelectLetter}
        availableLetters={availableLetters}
        totalProductsCount={products.length}
      />

      {/* Main Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
        {/* Search & Filter Controls */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
          {/* Search bar & Price sort filter container */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full sm:max-w-2xl">
            {/* Search bar */}
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Buscar por producto, marca o código..."
                className="w-full bg-slate-900 border border-slate-800 rounded-xl pl-10 pr-4 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-400 transition-colors shadow-inner"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-slate-400 hover:text-white"
                >
                  ✕
                </button>
              )}
            </div>

            {/* Price Sort Button (Filter based on P. Mayoreo) */}
            <button
              type="button"
              onClick={() => {
                setPriceSort((prev) => {
                  if (prev === 'none') return 'asc';
                  if (prev === 'asc') return 'desc';
                  return 'none';
                });
              }}
              className={`flex items-center justify-center space-x-2 px-3.5 py-2.5 rounded-xl border text-xs font-semibold whitespace-nowrap transition-all duration-200 select-none cursor-pointer ${
                priceSort === 'asc'
                  ? 'bg-amber-500/15 border-amber-500/50 text-amber-400 shadow-md shadow-amber-500/10'
                  : priceSort === 'desc'
                  ? 'bg-amber-500/15 border-amber-500/50 text-amber-400 shadow-md shadow-amber-500/10'
                  : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-200 hover:border-slate-700'
              }`}
              title="Haz clic para cambiar el orden por Precio Mayoreo"
            >
              {priceSort === 'none' && (
                <>
                  <ArrowUpDown className="w-3.5 h-3.5 text-slate-400" />
                  <span>Precio: Neutro</span>
                </>
              )}
              {priceSort === 'asc' && (
                <>
                  <ArrowUp className="w-3.5 h-3.5 text-amber-400" />
                  <span>P. Mayoreo: Menor a Mayor</span>
                </>
              )}
              {priceSort === 'desc' && (
                <>
                  <ArrowDown className="w-3.5 h-3.5 text-amber-400" />
                  <span>P. Mayoreo: Mayor a Menor</span>
                </>
              )}
            </button>
          </div>

          {/* Active Status Badge */}
          <div className="flex items-center space-x-3 text-xs text-slate-400 self-end sm:self-auto">
            <span>
              Total: <strong className="text-amber-400">{displayProducts.length}</strong> productos
              {totalPages > 1 && (
                <span className="ml-1 text-slate-400 font-medium">
                  (Pág. <strong className="text-white">{currentPage}</strong> de {totalPages})
                </span>
              )}
            </span>
            {(!selectedBrand && !selectedLetter && !searchQuery) && (
              <span className="inline-flex items-center space-x-1 text-amber-400 bg-amber-500/10 px-2.5 py-1 rounded-lg border border-amber-500/20 font-medium">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Orden aleatorio</span>
              </span>
            )}
          </div>
        </div>

        {/* Brand Selector Bar */}
        <BrandSelector
          selectedLetter={selectedLetter}
          brands={availableBrands}
          selectedBrand={selectedBrand}
          onSelectBrand={handleSelectBrand}
          isRandomMode={!selectedBrand && !selectedLetter && !searchQuery}
        />

        {/* Products Grid */}
        {displayProducts.length > 0 ? (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {paginatedProducts.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  onAddToCart={handleAddToCart}
                  onViewDetails={(p) => setDetailProduct(p)}
                  forcedPriceType={forcedPriceType}
                />
              ))}
            </div>

            {/* Pagination Controls */}
            <Pagination
              currentPage={currentPage}
              totalPages={totalPages}
              onPageChange={handlePageChange}
              totalItems={displayProducts.length}
              itemsPerPage={ITEMS_PER_PAGE}
            />
          </>
        ) : (
          <div className="bg-slate-900/60 border border-slate-800 rounded-3xl p-12 text-center my-8 space-y-4">
            <div className="w-16 h-16 rounded-2xl bg-slate-800 mx-auto flex items-center justify-center text-slate-500">
              <PackageX className="w-8 h-8" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white">No se encontraron productos</h3>
              <p className="text-xs text-slate-400 max-w-sm mx-auto mt-1">
                Intenta seleccionar otra letra del abecedario, otra marca o limpiar la búsqueda.
              </p>
            </div>
            <button
              onClick={handleShuffleProducts}
              className="py-2.5 px-5 rounded-xl bg-yellow-400 text-slate-950 font-black text-xs inline-flex items-center space-x-2 hover:bg-amber-300 transition-colors shadow-md shadow-yellow-400/20"
            >
              <RefreshCw className="w-4 h-4" />
              <span>Ver todos los productos</span>
            </button>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="bg-slate-900 border-t border-slate-800 py-6 mt-12 text-center text-xs text-slate-500">
        <div className="max-w-7xl mx-auto px-4 space-y-2">
          <p className="font-semibold text-slate-400">
            Catálogo Comercial con Cotizador directo a WhatsApp
          </p>
          <p>
            Envío directo de cotización a: <strong className="text-amber-400">+52 395 117 7001</strong>
          </p>
        </div>
      </footer>

      {/* Modals */}
      <CartModal
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        cartItems={cartItems}
        onUpdateQuantity={handleUpdateCartQuantity}
        onRemoveItem={handleRemoveCartItem}
        onClearCart={() => setCartItems([])}
      />

      <AdminModal
        isOpen={isAdminOpen}
        onClose={() => setIsAdminOpen(false)}
        products={products}
        banners={banners}
        onUpdateDatabase={handleUpdateDatabase}
        onUpdateBanners={handleUpdateBanners}
        onResetDatabase={handleResetDatabase}
      />

      <ProductDetailModal
        product={detailProduct}
        onClose={() => setDetailProduct(null)}
        onAddToCart={handleAddToCart}
        forcedPriceType={forcedPriceType}
      />

      <BannerModal
        isOpen={isBannerModalOpen}
        onClose={() => setIsBannerModalOpen(false)}
        banners={banners}
      />
    </div>
  );
}
