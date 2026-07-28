import { Product, Banner } from '../types';
import { db } from '../lib/firebase';
import {
  collection,
  getDocs,
  doc,
  setDoc,
  deleteDoc,
  writeBatch,
  onSnapshot,
} from 'firebase/firestore';

const STORAGE_KEY = 'catalogo_productos_v1';
const BANNERS_STORAGE_KEY = 'catalogo_banners_v1';
const PRODUCTS_COLLECTION = 'products';
const BANNERS_COLLECTION = 'banners';

export const DEFAULT_BANNERS: Banner[] = [
  {
    id: 'banner-1',
    imageUrl: 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=1600&h=900&q=80',
    title: 'FERGOT INDUSTRIA FERRETERA',
    subtitle: 'Soluciones integrales para la construcción e industria con precios de mayoreo',
    createdAt: 1000
  },
  {
    id: 'banner-2',
    imageUrl: 'https://images.unsplash.com/photo-1504148455328-c376907d081c?auto=format&fit=crop&w=1600&h=900&q=80',
    title: 'HERRAMIENTAS Y EQUIPO PROFESIONAL',
    subtitle: 'Catálogo de más de 1,000 productos garantizados a nivel nacional',
    createdAt: 2000
  },
  {
    id: 'banner-3',
    imageUrl: 'https://images.unsplash.com/photo-1530124566582-a618bc2615dc?auto=format&fit=crop&w=1600&h=900&q=80',
    title: 'DESCUENTOS Y PROMOCIONES ESPECIALES',
    subtitle: 'Envíos a todo el país. Solicita tu cotización personalizada en línea',
    createdAt: 3000
  },
];

export const DEFAULT_PRODUCTS: Product[] = [
  {
    id: 'prod-001',
    codigo: 'ADI-001',
    marca: 'Adidas',
    nombre: 'Tenis Runfalcon 3.0 Running',
    preciooriginal: 1499,
    pmayoreo: 890,
    ppublico: 1199,
    categoria: 'Calzado',
    imagen: 'https://images.unsplash.com/photo-1584735935682-2f2b69dff9d2?w=500&auto=format&fit=crop&q=80'
  },
  {
    id: 'prod-002',
    codigo: 'ADI-002',
    marca: 'Adidas',
    nombre: 'Playera Essentials Logo Algodón',
    preciooriginal: 599,
    pmayoreo: 320,
    ppublico: 449,
    categoria: 'Ropa',
    imagen: 'https://images.unsplash.com/photo-1521572267360-ee0c2909d518?w=500&auto=format&fit=crop&q=80'
  },
  {
    id: 'prod-003',
    codigo: 'BOS-001',
    marca: 'Bose',
    nombre: 'Audífonos Bluetooth QuietComfort 45',
    preciooriginal: 7499,
    pmayoreo: 4800,
    ppublico: 5999,
    categoria: 'Electrónica',
    imagen: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500&auto=format&fit=crop&q=80'
  },
  {
    id: 'prod-004',
    codigo: 'CAT-001',
    marca: 'Caterpillar',
    nombre: 'Botas de Trabajo Industrial Second Shift',
    preciooriginal: 2899,
    pmayoreo: 1750,
    ppublico: 2299,
    categoria: 'Calzado',
    imagen: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=500&auto=format&fit=crop&q=80'
  },
  {
    id: 'prod-005',
    codigo: 'DEL-001',
    marca: 'Dell',
    nombre: 'Laptop Inspiron 15 Core i5 16GB RAM',
    preciooriginal: 15999,
    pmayoreo: 10500,
    ppublico: 12899,
    categoria: 'Cómputo',
    imagen: 'https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?w=500&auto=format&fit=crop&q=80'
  },
  {
    id: 'prod-006',
    codigo: 'EPS-001',
    marca: 'Epson',
    nombre: 'Impresora EcoTank L3250 Multifuncional Wi-Fi',
    preciooriginal: 4899,
    pmayoreo: 3100,
    ppublico: 3899,
    categoria: 'Oficina',
    imagen: 'https://images.unsplash.com/photo-1612815150366-d81062a78f4b?w=500&auto=format&fit=crop&q=80'
  },
  {
    id: 'prod-007',
    codigo: 'FIL-001',
    marca: 'Fila',
    nombre: 'Tenis Disruptor II Premium Urban',
    preciooriginal: 1899,
    pmayoreo: 1100,
    ppublico: 1499,
    categoria: 'Calzado',
    imagen: 'https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?w=500&auto=format&fit=crop&q=80'
  },
  {
    id: 'prod-008',
    codigo: 'GAR-001',
    marca: 'Garmin',
    nombre: 'Reloj GPS Forerunner 55 Deportivo',
    preciooriginal: 4999,
    pmayoreo: 3200,
    ppublico: 3999,
    categoria: 'Accesorios',
    imagen: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=500&auto=format&fit=crop&q=80'
  },
  {
    id: 'prod-009',
    codigo: 'HP-001',
    marca: 'HP',
    nombre: 'Monitor LED 24 FHD IPS 75Hz',
    preciooriginal: 3299,
    pmayoreo: 2100,
    ppublico: 2599,
    categoria: 'Cómputo',
    imagen: 'https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?w=500&auto=format&fit=crop&q=80'
  },
  {
    id: 'prod-010',
    codigo: 'JBL-001',
    marca: 'JBL',
    nombre: 'Bocina Portátil Bluetooth Flip 6 Waterproof',
    preciooriginal: 2999,
    pmayoreo: 1850,
    ppublico: 2299,
    categoria: 'Audio',
    imagen: 'https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?w=500&auto=format&fit=crop&q=80'
  },
  {
    id: 'prod-011',
    codigo: 'KIN-001',
    marca: 'Kingston',
    nombre: 'Disco Duro SSD M.2 NVMe 1TB High Speed',
    preciooriginal: 1699,
    pmayoreo: 980,
    ppublico: 1299,
    categoria: 'Cómputo',
    imagen: 'https://images.unsplash.com/photo-1597872200969-2b65d56bd16b?w=500&auto=format&fit=crop&q=80'
  },
  {
    id: 'prod-012',
    codigo: 'LEV-001',
    marca: 'Levis',
    nombre: 'Pantalón Mezclilla 501 Original Fit',
    preciooriginal: 1599,
    pmayoreo: 920,
    ppublico: 1249,
    categoria: 'Ropa',
    imagen: 'https://images.unsplash.com/photo-1541099649105-f69ad21f3246?w=500&auto=format&fit=crop&q=80'
  },
  {
    id: 'prod-013',
    codigo: 'NIK-001',
    marca: 'Nike',
    nombre: 'Tenis Air Max SC Running Sneaker',
    preciooriginal: 2199,
    pmayoreo: 1350,
    ppublico: 1799,
    categoria: 'Calzado',
    imagen: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=500&auto=format&fit=crop&q=80'
  },
  {
    id: 'prod-014',
    codigo: 'NIK-002',
    marca: 'Nike',
    nombre: 'Mochila Deportiva Brasilia 24L',
    preciooriginal: 899,
    pmayoreo: 520,
    ppublico: 699,
    categoria: 'Accesorios',
    imagen: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=500&auto=format&fit=crop&q=80'
  },
  {
    id: 'prod-015',
    codigo: 'OAK-001',
    marca: 'Oakley',
    nombre: 'Lentes de Sol Holbrook Matte Black',
    preciooriginal: 3499,
    pmayoreo: 2150,
    ppublico: 2799,
    categoria: 'Accesorios',
    imagen: 'https://images.unsplash.com/photo-1511499767150-a48a237f0083?w=500&auto=format&fit=crop&q=80'
  },
  {
    id: 'prod-016',
    codigo: 'PUM-001',
    marca: 'Puma',
    nombre: 'Tenis Suede Classic XXI Unisex',
    preciooriginal: 1699,
    pmayoreo: 990,
    ppublico: 1349,
    categoria: 'Calzado',
    imagen: 'https://images.unsplash.com/photo-1608256246200-53e635b5b65f?w=500&auto=format&fit=crop&q=80'
  },
  {
    id: 'prod-017',
    codigo: 'RAY-001',
    marca: 'Ray-Ban',
    nombre: 'Lentes de Sol Aviator Classic Gold',
    preciooriginal: 3999,
    pmayoreo: 2400,
    ppublico: 3199,
    categoria: 'Accesorios',
    imagen: 'https://images.unsplash.com/photo-1572635196237-14b3f281503f?w=500&auto=format&fit=crop&q=80'
  },
  {
    id: 'prod-018',
    codigo: 'SAM-001',
    marca: 'Samsung',
    nombre: 'Smartphone Galaxy S24 256GB',
    preciooriginal: 19999,
    pmayoreo: 13900,
    ppublico: 16499,
    categoria: 'Telefonía',
    imagen: 'https://images.unsplash.com/photo-1610945265064-0e34e5519bbf?w=500&auto=format&fit=crop&q=80'
  },
  {
    id: 'prod-019',
    codigo: 'SON-001',
    marca: 'Sony',
    nombre: 'Audífonos Inalámbricos WH-1000XM5',
    preciooriginal: 8999,
    pmayoreo: 5800,
    ppublico: 7299,
    categoria: 'Audio',
    imagen: 'https://images.unsplash.com/photo-1546435770-a3e426bf472b?w=500&auto=format&fit=crop&q=80'
  },
  {
    id: 'prod-020',
    codigo: 'TIM-001',
    marca: 'Timberland',
    nombre: 'Botas Clasicas Premium 6-Inch Waterproof',
    preciooriginal: 4299,
    pmayoreo: 2650,
    ppublico: 3499,
    categoria: 'Calzado',
    imagen: 'https://images.unsplash.com/photo-1520639888713-7851133b1ed0?w=500&auto=format&fit=crop&q=80'
  },
  {
    id: 'prod-021',
    codigo: 'UND-001',
    marca: 'Under Armour',
    nombre: 'Playera Tech 2.0 Short Sleeve',
    preciooriginal: 649,
    pmayoreo: 360,
    ppublico: 499,
    categoria: 'Ropa',
    imagen: 'https://images.unsplash.com/photo-1581655353564-df123a1eb820?w=500&auto=format&fit=crop&q=80'
  },
  {
    id: 'prod-022',
    codigo: 'VAN-001',
    marca: 'Vans',
    nombre: 'Tenis Old Skool Core Classics Black/White',
    preciooriginal: 1399,
    pmayoreo: 840,
    ppublico: 1099,
    categoria: 'Calzado',
    imagen: 'https://images.unsplash.com/photo-1525966222134-fcfa99b8ae77?w=500&auto=format&fit=crop&q=80'
  },
  {
    id: 'prod-023',
    codigo: 'XIA-001',
    marca: 'Xiaomi',
    nombre: 'Smartwatch Mi Band 8 Pantalla AMOLED',
    preciooriginal: 999,
    pmayoreo: 580,
    ppublico: 749,
    categoria: 'Accesorios',
    imagen: 'https://images.unsplash.com/photo-1508685096489-7aacd43bd3b1?w=500&auto=format&fit=crop&q=80'
  },
  {
    id: 'prod-024',
    codigo: 'ZAR-001',
    marca: 'Zara',
    nombre: 'Saco Blazer Casual Estructurado',
    preciooriginal: 1999,
    pmayoreo: 1200,
    ppublico: 1599,
    categoria: 'Ropa',
    imagen: 'https://images.unsplash.com/photo-1591047139829-d91aecb6caea?w=500&auto=format&fit=crop&q=80'
  }
];

export function getStoredProducts(): Product[] {
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    if (!data) {
      saveProductsLocalOnly(DEFAULT_PRODUCTS);
      return DEFAULT_PRODUCTS;
    }
    const parsed = JSON.parse(data);
    if (Array.isArray(parsed) && parsed.length > 0) {
      return parsed;
    }
    saveProductsLocalOnly(DEFAULT_PRODUCTS);
    return DEFAULT_PRODUCTS;
  } catch (err) {
    console.error('Error reading products from localStorage:', err);
    return DEFAULT_PRODUCTS;
  }
}

function saveProductsLocalOnly(products: Product[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(products));
  } catch (err) {
    console.error('Error saving products to localStorage:', err);
  }
}

// Subscribe to real-time updates from Firestore
export function subscribeToProducts(onProductsChange: (products: Product[]) => void): () => void {
  try {
    const colRef = collection(db, PRODUCTS_COLLECTION);
    
    return onSnapshot(colRef, async (snapshot) => {
      if (snapshot.empty) {
        const local = getStoredProducts();
        await saveProductsToFirestore(local);
        onProductsChange(local);
      } else {
        const productsList: Product[] = [];
        snapshot.forEach((docSnap) => {
          productsList.push(docSnap.data() as Product);
        });
        saveProductsLocalOnly(productsList);
        onProductsChange(productsList);
      }
    }, (error) => {
      console.warn('Firestore subscription quota or network issue, fallback to local storage:', error.message || error);
      onProductsChange(getStoredProducts());
    });
  } catch (err) {
    console.warn('Error setting up products listener, using local storage:', err);
    onProductsChange(getStoredProducts());
    return () => {};
  }
}

// Helper to chunk batch writes (Firestore limits batch to 500 operations)
export async function saveProductsToFirestore(products: Product[]): Promise<void> {
  saveProductsLocalOnly(products);
  try {
    const colRef = collection(db, PRODUCTS_COLLECTION);
    const existingDocs = await getDocs(colRef);
    
    // Sanitize document IDs for Firestore (cannot contain '/')
    const getSafeDocId = (id: string) => String(id || 'prod').replace(/[\/\s#?\[\]]/g, '_');

    const newDocIds = new Set(products.map(p => getSafeDocId(p.id)));
    
    // Delete obsolete docs
    const toDeleteRefs = existingDocs.docs
      .filter(docSnap => !newDocIds.has(docSnap.id))
      .map(docSnap => docSnap.ref);

    let batch = writeBatch(db);
    let count = 0;

    for (const ref of toDeleteRefs) {
      batch.delete(ref);
      count++;
      if (count === 400) {
        await batch.commit();
        batch = writeBatch(db);
        count = 0;
      }
    }

    for (const p of products) {
      const safeDocId = getSafeDocId(p.id);
      const docRef = doc(db, PRODUCTS_COLLECTION, safeDocId);
      // Clean undefined fields
      const cleanProduct: Record<string, unknown> = {};
      Object.entries(p).forEach(([k, v]) => {
        if (v !== undefined) {
          cleanProduct[k] = v;
        }
      });
      batch.set(docRef, cleanProduct);
      count++;
      if (count === 400) {
        await batch.commit();
        batch = writeBatch(db);
        count = 0;
      }
    }

    if (count > 0) {
      await batch.commit();
    }
    console.log(`Successfully synced ${products.length} products to Firestore`);
  } catch (err) {
    console.error('Error saving products to Firestore:', err);
  }
}

export async function saveProducts(products: Product[]): Promise<void> {
  await saveProductsToFirestore(products);
}

export async function fetchProductsFromServer(): Promise<Product[]> {
  try {
    const colRef = collection(db, PRODUCTS_COLLECTION);
    const snapshot = await getDocs(colRef);
    if (!snapshot.empty) {
      const productsList: Product[] = [];
      snapshot.forEach((docSnap) => {
        productsList.push(docSnap.data() as Product);
      });
      saveProductsLocalOnly(productsList);
      return productsList;
    } else {
      const local = getStoredProducts();
      await saveProductsToFirestore(local);
      return local;
    }
  } catch (err) {
    console.error('Error fetching products from Firestore:', err);
    return getStoredProducts();
  }
}

export async function resetToDefaultProducts(): Promise<Product[]> {
  await saveProducts(DEFAULT_PRODUCTS);
  return DEFAULT_PRODUCTS;
}

export function shuffleArray<T>(array: T[]): T[] {
  const arr = [...array];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

// BANNERS STORAGE FUNCTIONS

export function getStoredBanners(): Banner[] {
  try {
    const data = localStorage.getItem(BANNERS_STORAGE_KEY);
    if (!data) return DEFAULT_BANNERS;
    const parsed = JSON.parse(data);
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : DEFAULT_BANNERS;
  } catch (e) {
    console.error('Error reading banners from localStorage:', e);
    return DEFAULT_BANNERS;
  }
}

export function saveBannersLocalOnly(banners: Banner[]): void {
  try {
    localStorage.setItem(BANNERS_STORAGE_KEY, JSON.stringify(banners));
  } catch (e) {
    console.error('Error saving banners to localStorage:', e);
  }
}

export async function saveBannersToFirestore(banners: Banner[]): Promise<void> {
  saveBannersLocalOnly(banners);
  try {
    const colRef = collection(db, BANNERS_COLLECTION);
    const existingDocs = await getDocs(colRef);
    
    const getSafeDocId = (id: string) => String(id || 'banner').replace(/[\/\s#?\[\]]/g, '_');
    const newDocIds = new Set(banners.map(b => getSafeDocId(b.id)));
    
    // Delete obsolete docs from Firestore
    for (const docSnap of existingDocs.docs) {
      if (!newDocIds.has(docSnap.id)) {
        await deleteDoc(docSnap.ref);
      }
    }

    // Save/update each banner in Firestore
    for (const b of banners) {
      const safeDocId = getSafeDocId(b.id);
      const docRef = doc(db, BANNERS_COLLECTION, safeDocId);
      const cleanBanner: Record<string, unknown> = {};
      Object.entries(b).forEach(([k, v]) => {
        if (v !== undefined) cleanBanner[k] = v;
      });
      await setDoc(docRef, cleanBanner, { merge: true });
    }

    console.log(`[Firestore] Banners successfully updated in database: ${banners.length} banners.`);
  } catch (err) {
    console.error('Error saving banners to Firestore:', err);
    throw err;
  }
}

export async function saveBanners(banners: Banner[]): Promise<void> {
  await saveBannersToFirestore(banners);
}

export async function fetchBannersFromServer(): Promise<Banner[]> {
  try {
    const colRef = collection(db, BANNERS_COLLECTION);
    const snapshot = await getDocs(colRef);
    if (!snapshot.empty) {
      const list: Banner[] = [];
      snapshot.forEach((docSnap) => {
        list.push(docSnap.data() as Banner);
      });
      list.sort((a, b) => (a.createdAt || 0) - (b.createdAt || 0));
      saveBannersLocalOnly(list);
      return list;
    } else {
      const local = getStoredBanners();
      await saveBannersToFirestore(local);
      return local;
    }
  } catch (err) {
    console.error('Error fetching banners:', err);
    return getStoredBanners();
  }
}

export function subscribeToBanners(callback: (banners: Banner[]) => void): () => void {
  try {
    const colRef = collection(db, BANNERS_COLLECTION);
    return onSnapshot(
      colRef,
      async (snapshot) => {
        if (!snapshot.empty) {
          const list: Banner[] = [];
          snapshot.forEach((docSnap) => {
            list.push(docSnap.data() as Banner);
          });
          list.sort((a, b) => (a.createdAt || 0) - (b.createdAt || 0));
          saveBannersLocalOnly(list);
          callback(list);
        } else {
          // If Firestore collection is empty, seed it with DEFAULT_BANNERS or local banners
          const local = getStoredBanners();
          callback(local);
          try {
            await saveBannersToFirestore(local);
          } catch (e) {
            console.warn('Could not seed initial banners to Firestore:', e);
          }
        }
      },
      (error) => {
        console.warn('Firestore banners subscription fallback to local storage:', error.message || error);
        callback(getStoredBanners());
      }
    );
  } catch (e) {
    console.warn('Error setting up banners listener, using local storage:', e);
    callback(getStoredBanners());
    return () => {};
  }
}

