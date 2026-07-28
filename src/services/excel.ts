import * as XLSX from 'xlsx';
import { Product, ExcelUploadStats } from '../types';

function cleanString(val: unknown): string {
  if (val === undefined || val === null) return '';
  const str = String(val).trim();
  if (str.toLowerCase() === 'undefined' || str.toLowerCase() === 'null') return '';
  return str;
}

/**
 * Normalizes header string to clean alphanumeric
 */
function normalizeHeader(header: string): string {
  if (!header) return '';
  return String(header)
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '') // remove accents
    .replace(/[^a-z0-9]/g, ''); // remove non-alphanumeric
}

/**
 * Parses numeric value safely
 */
function parseNumber(val: unknown, fallback = 0): number {
  if (val === undefined || val === null || val === '') return fallback;
  if (typeof val === 'number') return isNaN(val) ? fallback : val;
  const cleaned = String(val).replace(/[^0-9.-]+/g, '');
  const num = parseFloat(cleaned);
  return isNaN(num) ? fallback : num;
}

/**
 * Reads an uploaded Excel/CSV file and parses it into Product objects
 */
export async function parseExcelFile(file: File): Promise<Product[]> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = (e) => {
      try {
        const data = e.target?.result;
        if (!data) {
          reject(new Error('Archivo vacío o ilegible.'));
          return;
        }

        const workbook = XLSX.read(data, { type: 'array' });
        const firstSheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[firstSheetName];

        // Convert worksheet to JSON rows with raw values
        const rawRows = XLSX.utils.sheet_to_json<Record<string, unknown>>(worksheet, {
          defval: '',
        });

        if (rawRows.length === 0) {
          reject(new Error('El archivo no contiene filas de datos.'));
          return;
        }

        const parsedProducts: Product[] = [];

        rawRows.forEach((row, index) => {
          // Identify headers
          let marca = '';
          let nombre = '';
          let preciooriginal = 0;
          let pmayoreo = 0;
          let ppublico = 0;
          let codigo = '';
          let imagen = '';
          let categoria = '';

          Object.keys(row).forEach((rawKey) => {
            const keyNorm = normalizeHeader(rawKey);
            const val = row[rawKey];

            if (keyNorm.includes('marca') || keyNorm.includes('brand') || keyNorm.includes('fabricante')) {
              marca = cleanString(val);
            } else if (
              keyNorm.includes('nombre') ||
              keyNorm.includes('producto') ||
              keyNorm.includes('descripcion') ||
              keyNorm.includes('desc') ||
              keyNorm === 'title' ||
              keyNorm === 'description'
            ) {
              nombre = cleanString(val);
            } else if (
              keyNorm.includes('preciooriginal') ||
              keyNorm.includes('poriginal') ||
              keyNorm.includes('preciolista') ||
              keyNorm === 'original' ||
              keyNorm === 'priceoriginal' ||
              keyNorm === 'listprice'
            ) {
              preciooriginal = parseNumber(val);
            } else if (
              keyNorm.includes('pmayoreo') ||
              keyNorm.includes('preciomayoreo') ||
              keyNorm.includes('mayoreo') ||
              keyNorm === 'wholesaleprice'
            ) {
              pmayoreo = parseNumber(val);
            } else if (
              keyNorm.includes('ppublico') ||
              keyNorm.includes('preciopublico') ||
              keyNorm.includes('publico') ||
              keyNorm === 'retailprice'
            ) {
              ppublico = parseNumber(val);
            } else if (
              keyNorm.includes('codigo') ||
              keyNorm.includes('clave') ||
              keyNorm.includes('sku') ||
              keyNorm.includes('ref') ||
              keyNorm.includes('articulo') ||
              keyNorm.includes('id') ||
              keyNorm === 'code'
            ) {
              codigo = cleanString(val);
            } else if (
              keyNorm.includes('imagen') ||
              keyNorm.includes('image') ||
              keyNorm.includes('url') ||
              keyNorm.includes('foto') ||
              keyNorm.includes('link')
            ) {
              imagen = cleanString(val);
            } else if (keyNorm.includes('categoria') || keyNorm.includes('category')) {
              categoria = cleanString(val);
            }
          });

          // Accept rows with brand, name, or code
          if (marca || nombre || codigo) {
            // Default pricing fallbacks if missing
            if (preciooriginal === 0 && (ppublico > 0 || pmayoreo > 0)) {
              preciooriginal = Math.max(ppublico, pmayoreo);
            }
            if (ppublico === 0 && pmayoreo > 0) {
              ppublico = Math.round(pmayoreo * 1.15);
            }
            if (pmayoreo === 0 && ppublico > 0) {
              pmayoreo = Math.round(ppublico * 0.85);
            }

            const safeCode = codigo ? codigo.replace(/[\/\s#?\[\]]/g, '_') : '';
            const productId = safeCode
              ? `ext-${safeCode}-${index + 1}`
              : `excel-${index + 1}-${Date.now()}`;

            parsedProducts.push({
              id: productId,
              codigo: codigo || `EXC-${index + 1}`,
              marca: marca || 'General',
              nombre: nombre || `Producto ${index + 1}`,
              preciooriginal,
              pmayoreo,
              ppublico,
              categoria: categoria || undefined,
              imagen: imagen || undefined,
            });
          }
        });

        if (parsedProducts.length === 0) {
          reject(
            new Error(
              'No se pudieron mapear las columnas requeridas. Asegúrate de incluir las columnas: marca, nombre, codigo, imagen, pmayoreo, ppublico.'
            )
          );
          return;
        }

        resolve(parsedProducts);
      } catch (err) {
        reject(err instanceof Error ? err : new Error('Error al procesar el archivo Excel.'));
      }
    };

    reader.onerror = () => reject(new Error('Error de lectura del archivo.'));
    reader.readAsArrayBuffer(file);
  });
}

/**
 * Replaces the database with products from the uploaded Excel file.
 * Returns statistics about added, updated, deleted items.
 */
export function syncDatabaseWithExcel(
  existingProducts: Product[],
  newExcelProducts: Product[]
): { updatedDatabase: Product[]; stats: ExcelUploadStats } {
  // Requirement: "cuando un producto no se encuentre en el excel que sube el super admin será eliminado de la base de datos"
  // So the new database is strictly the Excel products (or merged with custom image/category if SKU matches).

  const existingByCodeOrName = new Map<string, Product>();
  existingProducts.forEach((p) => {
    const key = (p.codigo || p.nombre || p.id).toLowerCase();
    existingByCodeOrName.set(key, p);
  });

  let addedCount = 0;
  let updatedCount = 0;

  const updatedDatabase: Product[] = newExcelProducts.map((p) => {
    const key = (p.codigo || p.nombre || p.id).toLowerCase();
    const existing = existingByCodeOrName.get(key);

    if (existing) {
      updatedCount++;
      // Preserve existing custom image if Excel row didn't specify one
      return {
        ...p,
        id: existing.id,
        imagen: p.imagen || existing.imagen,
        categoria: p.categoria || existing.categoria,
      };
    } else {
      addedCount++;
      return p;
    }
  });

  const deletedCount = Math.max(0, existingProducts.length - updatedCount);

  return {
    updatedDatabase,
    stats: {
      totalInFile: newExcelProducts.length,
      addedCount,
      updatedCount,
      deletedCount,
    },
  };
}

/**
 * Generates and triggers download of a pre-populated sample Excel file
 */
export function generateSampleExcelFile(): void {
  const sampleData = [
    {
      marca: 'Adir',
      nombre: 'Reflector SMD de 50 W 8065 Mavrik',
      codigo: '8065',
      imagen: 'https://casamarquez.com.mx/wp-content/uploads/2021/04/AD-8065.jpg',
      pmayoreo: 141.75,
      ppublico: 152.25,
    },
    {
      marca: 'Adir',
      nombre: 'Lampara reflector power led 10W luz blanca AD-1673-B Adir',
      codigo: 'AD-1673-B',
      imagen: '',
      pmayoreo: 71.55,
      ppublico: 76.85,
    },
    {
      marca: 'Adir',
      nombre: 'Enfriador de aire 3 en 1 AD-4821 Adir',
      codigo: 'AD-4821',
      imagen: '',
      pmayoreo: 1466.1,
      ppublico: 1574.7,
    },
    {
      marca: 'Adir',
      nombre: 'Fumigadora de mochila 20LT 349 ADIR',
      codigo: '349',
      imagen: '',
      pmayoreo: 457.65,
      ppublico: 491.55,
    },
    {
      marca: 'Adir',
      nombre: 'Hidrolavadora de presión 1200W 2030PSI AD-411 Adir',
      codigo: 'AD-411',
      imagen: '',
      pmayoreo: 1301.4,
      ppublico: 1397.8,
    },
  ];

  const worksheet = XLSX.utils.json_to_sheet(sampleData, {
    header: ['marca', 'nombre', 'codigo', 'imagen', 'pmayoreo', 'ppublico'],
  });

  // Set column widths
  worksheet['!cols'] = [
    { wch: 15 }, // marca
    { wch: 55 }, // nombre
    { wch: 15 }, // codigo
    { wch: 45 }, // imagen
    { wch: 15 }, // pmayoreo
    { wch: 15 }, // ppublico
  ];

  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Catalogo_Productos');

  XLSX.writeFile(workbook, 'Plantilla_Catalogo_Productos.xlsx');
}
