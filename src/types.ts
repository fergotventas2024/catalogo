export interface Product {
  id: string;
  marca: string;
  nombre: string;
  preciooriginal: number;
  pmayoreo: number;
  ppublico: number;
  codigo?: string;
  imagen?: string;
  categoria?: string;
}

export type PriceType = 'mayoreo' | 'publico';

export interface CartItem {
  product: Product;
  quantity: number;
  selectedPriceType: PriceType;
}

export interface ExcelUploadStats {
  totalInFile: number;
  addedCount: number;
  updatedCount: number;
  deletedCount: number;
}

export interface Banner {
  id: string;
  imageUrl: string;
  title?: string;
  subtitle?: string;
  createdAt?: number;
}
