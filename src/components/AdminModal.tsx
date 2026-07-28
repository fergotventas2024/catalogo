import React, { useState } from 'react';
import { Product, ExcelUploadStats, Banner } from '../types';
import { parseExcelFile, syncDatabaseWithExcel, generateSampleExcelFile } from '../services/excel';
import { QRCodeSection } from './QRCodeSection';
import {
  X,
  UploadCloud,
  FileSpreadsheet,
  Download,
  AlertTriangle,
  CheckCircle,
  ShieldCheck,
  RefreshCw,
  Plus,
  Trash2,
  Edit2,
  Lock,
  ArrowRight,
  Database,
  Image as ImageIcon,
  QrCode,
} from 'lucide-react';

interface AdminModalProps {
  isOpen: boolean;
  onClose: () => void;
  products: Product[];
  banners: Banner[];
  onUpdateDatabase: (newProducts: Product[]) => void;
  onUpdateBanners: (newBanners: Banner[]) => void;
  onResetDatabase: () => void;
}

const SUPER_ADMIN_EMAIL = 'fergotventas2024@gmail.com';
const SUPER_ADMIN_PASSWORD = 'WuJ6nnT7CFrr';

export const AdminModal: React.FC<AdminModalProps> = ({
  isOpen,
  onClose,
  products,
  banners,
  onUpdateDatabase,
  onUpdateBanners,
  onResetDatabase,
}) => {
  const [email, setEmail] = useState<string>('');
  const [password, setPassword] = useState<string>('');
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const [authError, setAuthError] = useState<boolean>(false);

  // Excel state
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const [parsedProducts, setParsedProducts] = useState<Product[] | null>(null);
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [lastSyncStats, setLastSyncStats] = useState<ExcelUploadStats | null>(null);

  // Manual Product Creation/Edit state
  const [activeTab, setActiveTab] = useState<'excel' | 'manage' | 'banners' | 'qrcodes'>('excel');
  const [editingProduct, setEditingProduct] = useState<Partial<Product> | null>(null);

  // Banner creation state
  const [bannerTitle, setBannerTitle] = useState('');
  const [bannerSubtitle, setBannerSubtitle] = useState('');
  const [bannerUrl, setBannerUrl] = useState('');
  const [bannerFile, setBannerFile] = useState<File | null>(null);
  const [isAddingBanner, setIsAddingBanner] = useState(false);

  if (!isOpen) return null;

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (
      email.trim().toLowerCase() === SUPER_ADMIN_EMAIL.toLowerCase() &&
      password === SUPER_ADMIN_PASSWORD
    ) {
      setIsAuthenticated(true);
      setAuthError(false);
    } else {
      setAuthError(true);
    }
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadedFile(file);
    setIsProcessing(true);
    setErrorMessage(null);
    setParsedProducts(null);

    try {
      const parsed = await parseExcelFile(file);
      setParsedProducts(parsed);
    } catch (err) {
      setErrorMessage(
        err instanceof Error
          ? err.message
          : 'Error al procesar el archivo Excel. Asegúrate de incluir las columnas requeridas.'
      );
    } finally {
      setIsProcessing(false);
    }
  };

  const handleApplyExcelSync = () => {
    if (!parsedProducts || parsedProducts.length === 0) return;

    const { updatedDatabase, stats } = syncDatabaseWithExcel(products, parsedProducts);

    onUpdateDatabase(updatedDatabase);
    setLastSyncStats(stats);
    setParsedProducts(null);
    setUploadedFile(null);
  };

  const handleSaveManualProduct = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProduct?.marca || !editingProduct?.nombre) return;

    const newProd: Product = {
      id: editingProduct.id || `manual-${Date.now()}`,
      codigo: editingProduct.codigo || `SKU-${Date.now().toString().slice(-4)}`,
      marca: editingProduct.marca,
      nombre: editingProduct.nombre,
      preciooriginal: Number(editingProduct.preciooriginal || 0),
      pmayoreo: Number(editingProduct.pmayoreo || 0),
      ppublico: Number(editingProduct.ppublico || 0),
      imagen: editingProduct.imagen || undefined,
      categoria: editingProduct.categoria || undefined,
    };

    let updatedList: Product[];
    if (editingProduct.id) {
      updatedList = products.map((p) => (p.id === newProd.id ? newProd : p));
    } else {
      updatedList = [newProd, ...products];
    }

    onUpdateDatabase(updatedList);
    setEditingProduct(null);
  };

  const handleDeleteSingleProduct = (id: string) => {
    if (confirm('¿Estás seguro de eliminar este producto de la base de datos?')) {
      const updatedList = products.filter((p) => p.id !== id);
      onUpdateDatabase(updatedList);
    }
  };

  const compressImageFile = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        const img = new Image();
        img.onload = () => {
          const canvas = document.createElement('canvas');
          let width = img.width;
          let height = img.height;
          const maxDim = 900; // Optimal 16:9 banner width for web/mobile

          if (width > maxDim || height > maxDim) {
            if (width > height) {
              height = Math.round((height * maxDim) / width);
              width = maxDim;
            } else {
              width = Math.round((width * maxDim) / height);
              height = maxDim;
            }
          }

          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          if (!ctx) {
            resolve(e.target?.result as string);
            return;
          }

          ctx.drawImage(img, 0, 0, width, height);
          const compressedDataUrl = canvas.toDataURL('image/jpeg', 0.72);
          resolve(compressedDataUrl);
        };
        img.onerror = () => reject(new Error('Failed to load image'));
        img.src = e.target?.result as string;
      };
      reader.onerror = (err) => reject(err);
      reader.readAsDataURL(file);
    });
  };

  const handleAddBanner = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsAddingBanner(true);
    try {
      let finalImageUrl = bannerUrl.trim();

      if (bannerFile) {
        finalImageUrl = await compressImageFile(bannerFile);
      }

      if (!finalImageUrl) {
        alert('Por favor ingresa una URL de imagen o selecciona un archivo de imagen.');
        setIsAddingBanner(false);
        return;
      }

      const newBanner: Banner = {
        id: `banner-${Date.now()}`,
        imageUrl: finalImageUrl,
        title: bannerTitle.trim() || undefined,
        subtitle: bannerSubtitle.trim() || undefined,
        createdAt: Date.now(),
      };

      await onUpdateBanners([...banners, newBanner]);
      setBannerTitle('');
      setBannerSubtitle('');
      setBannerUrl('');
      setBannerFile(null);
      alert('¡Banner guardado con éxito en la base de datos Firestore! Ahora es visible en todos los dispositivos.');
    } catch (err) {
      console.error('Error adding banner:', err);
      alert('Ocurrió un error al guardar el banner en la base de datos Firestore.');
    } finally {
      setIsAddingBanner(false);
    }
  };

  const handleDeleteBanner = async (id: string) => {
    if (confirm('¿Estás seguro de que deseas eliminar este banner de la base de datos?')) {
      try {
        const remaining = banners.filter((b) => b.id !== id);
        await onUpdateBanners(remaining);
      } catch (err) {
        console.error('Error deleting banner:', err);
        alert('Error al eliminar el banner de la base de datos.');
      }
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/85 backdrop-blur-md p-4 animate-in fade-in duration-200">
      <div className="bg-slate-900 border border-slate-800 w-full max-w-4xl max-h-[90vh] rounded-3xl shadow-2xl flex flex-col overflow-hidden">
        {/* Header */}
        <div className="p-5 bg-slate-950 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-xl bg-amber-500/20 border border-amber-500/30 flex items-center justify-center text-amber-400">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-extrabold text-white">Panel Super Admin</h2>
              <p className="text-xs text-slate-400">
                Gestión de Base de Datos y Carga masiva por Excel
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-9 h-9 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white flex items-center justify-center transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {!isAuthenticated ? (
          /* Authentication Form */
          <div className="p-8 max-w-md mx-auto w-full text-center space-y-6 my-auto">
            <div className="w-16 h-16 rounded-2xl bg-amber-500/10 border border-amber-500/20 mx-auto flex items-center justify-center text-amber-400">
              <Lock className="w-8 h-8" />
            </div>

            <div>
              <h3 className="text-xl font-extrabold text-white">Acceso Restringido</h3>
              <p className="text-xs text-slate-400 mt-1">
                Ingresa las credenciales de Super Admin para acceder al panel de control
              </p>
            </div>

            <form onSubmit={handleLogin} className="space-y-4 text-left">
              <div>
                <label className="text-xs font-bold text-slate-300 block mb-1">
                  Usuario / Correo
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="fergotventas2024@gmail.com"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-white placeholder-slate-600 focus:outline-none focus:border-amber-500"
                  required
                />
              </div>

              <div>
                <label className="text-xs font-bold text-slate-300 block mb-1">
                  Contraseña
                </label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••••••"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-white placeholder-slate-600 focus:outline-none focus:border-amber-500"
                  required
                />
              </div>

              {authError && (
                <p className="text-xs text-rose-400 font-semibold text-center">
                  Credenciales incorrectas. Revisa el correo y la contraseña.
                </p>
              )}

              <div className="flex flex-col space-y-2 pt-2">
                <button
                  type="submit"
                  className="w-full py-3 px-4 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs uppercase tracking-wider flex items-center justify-center space-x-2 transition-all shadow-lg shadow-amber-500/20"
                >
                  <span>Ingresar como Super Admin</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </form>
          </div>
        ) : (
          /* Admin Dashboard Content */
          <div className="flex-1 flex flex-col overflow-hidden">
            {/* Tabs */}
            <div className="bg-slate-950/60 border-b border-slate-800 px-6 py-2 flex items-center justify-between">
              <div className="flex space-x-2">
                <button
                  onClick={() => setActiveTab('excel')}
                  className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center space-x-2 ${
                    activeTab === 'excel'
                      ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  <FileSpreadsheet className="w-4 h-4 text-amber-400" />
                  <span>Carga por Excel</span>
                </button>

                <button
                  onClick={() => setActiveTab('manage')}
                  className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center space-x-2 ${
                    activeTab === 'manage'
                      ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  <Database className="w-4 h-4 text-amber-400" />
                  <span>Gestión de Productos ({products.length})</span>
                </button>

                <button
                  onClick={() => setActiveTab('banners')}
                  className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center space-x-2 ${
                    activeTab === 'banners'
                      ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  <ImageIcon className="w-4 h-4 text-amber-400" />
                  <span>Banners Publicitarios ({banners.length})</span>
                </button>

                <button
                  onClick={() => setActiveTab('qrcodes')}
                  className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center space-x-2 ${
                    activeTab === 'qrcodes'
                      ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  <QrCode className="w-4 h-4 text-amber-400" />
                  <span>Códigos QR</span>
                </button>
              </div>

              <button
                onClick={onResetDatabase}
                className="text-xs text-slate-400 hover:text-rose-400 font-semibold flex items-center space-x-1.5 transition-colors"
                title="Restablece la base de datos con los productos de ejemplo iniciales"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Restablecer demo</span>
              </button>
            </div>

            {/* Tab Content */}
            <div className="flex-1 overflow-y-auto p-6 space-y-6">
              {activeTab === 'excel' && (
                <div className="space-y-6">
                  {/* Notice Banner */}
                  <div className="bg-amber-500/10 border border-amber-500/30 rounded-2xl p-4 text-amber-300 flex items-start space-x-3">
                    <AlertTriangle className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
                    <div className="text-xs space-y-1">
                      <p className="font-extrabold text-amber-400">
                        REGLA DE ACTUALIZACIÓN DE BASE DE DATOS:
                      </p>
                      <p className="leading-relaxed text-amber-200">
                        Al subir un nuevo Excel, el sistema actualizará los productos existentes y{' '}
                        <strong className="underline">
                          ELIMINARÁ automáticamente los productos que NO se encuentren en el archivo subido
                        </strong>.
                      </p>
                    </div>
                  </div>

                  {/* Template download & instructions */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="bg-slate-950/70 border border-slate-800 rounded-2xl p-4 space-y-2">
                      <h4 className="text-xs font-bold text-white uppercase tracking-wider flex items-center space-x-2">
                        <span className="w-5 h-5 rounded-full bg-amber-500/20 text-amber-400 flex items-center justify-center text-[10px]">
                          1
                        </span>
                        <span>Columnas requeridas en el Excel (6)</span>
                      </h4>
                      <p className="text-xs text-slate-400">
                        Tu archivo Excel debe contener los siguientes encabezados:
                      </p>
                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {['marca', 'nombre', 'codigo', 'imagen', 'pmayoreo', 'ppublico'].map(
                          (col) => (
                            <span
                              key={col}
                              className="px-2 py-0.5 rounded text-[11px] font-mono font-bold bg-slate-900 border border-slate-700 text-amber-400"
                            >
                              {col}
                            </span>
                          )
                        )}
                      </div>
                    </div>

                    <div className="bg-slate-950/70 border border-slate-800 rounded-2xl p-4 flex flex-col justify-between">
                      <div>
                        <h4 className="text-xs font-bold text-white uppercase tracking-wider flex items-center space-x-2">
                          <span className="w-5 h-5 rounded-full bg-amber-500/20 text-amber-400 flex items-center justify-center text-[10px]">
                            2
                          </span>
                          <span>Descargar Plantilla de Ejemplo</span>
                        </h4>
                        <p className="text-xs text-slate-400 mt-1">
                          Descarga un Excel ya formateado con los 6 campos para llenar tu inventario.
                        </p>
                      </div>

                      <button
                        onClick={generateSampleExcelFile}
                        className="mt-3 w-full py-2.5 px-4 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-amber-300 font-bold text-xs flex items-center justify-center space-x-2 transition-all"
                      >
                        <Download className="w-4 h-4 text-amber-400" />
                        <span>Descargar Plantilla .XLSX</span>
                      </button>
                    </div>
                  </div>

                  {/* Upload Drop Zone */}
                  <div className="bg-slate-950/90 border-2 border-dashed border-slate-700 hover:border-amber-500/70 rounded-3xl p-8 text-center transition-colors relative group">
                    <input
                      type="file"
                      accept=".xlsx, .xls, .csv"
                      onChange={handleFileChange}
                      className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                    />

                    <div className="space-y-3 pointer-events-none">
                      <div className="w-16 h-16 rounded-2xl bg-amber-500/10 border border-amber-500/20 mx-auto flex items-center justify-center text-amber-400 group-hover:scale-110 transition-transform">
                        <UploadCloud className="w-8 h-8" />
                      </div>

                      <div>
                        <p className="text-sm font-bold text-white">
                          Arrastra tu archivo Excel aquí o haz clic para examinar
                        </p>
                        <p className="text-xs text-slate-400 mt-1">
                          Soporta formatos .XLSX, .XLS y .CSV
                        </p>
                      </div>

                      {uploadedFile && (
                        <div className="inline-flex items-center space-x-2 px-3 py-1.5 rounded-xl bg-amber-400/20 border border-amber-400/30 text-amber-300 text-xs font-bold">
                          <FileSpreadsheet className="w-4 h-4 text-amber-400" />
                          <span>{uploadedFile.name}</span>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Errors */}
                  {errorMessage && (
                    <div className="p-4 bg-rose-500/10 border border-rose-500/30 rounded-2xl text-rose-300 text-xs flex items-center space-x-3">
                      <AlertTriangle className="w-5 h-5 text-rose-400 shrink-0" />
                      <span>{errorMessage}</span>
                    </div>
                  )}

                  {/* Stats notification */}
                  {lastSyncStats && (
                    <div className="p-4 bg-amber-400/10 border border-amber-400/30 rounded-2xl text-amber-300 text-xs space-y-1">
                      <div className="flex items-center space-x-2 font-bold text-amber-400 text-sm">
                        <CheckCircle className="w-5 h-5" />
                        <span>¡Base de datos actualizada con éxito!</span>
                      </div>
                      <p>
                        • Total en Excel: <strong>{lastSyncStats.totalInFile}</strong> | Nuevos: <strong>{lastSyncStats.addedCount}</strong> | Actualizados: <strong>{lastSyncStats.updatedCount}</strong> | Eliminados: <strong>{lastSyncStats.deletedCount}</strong>
                      </p>
                    </div>
                  )}

                  {/* Parsed Preview Table */}
                  {parsedProducts && parsedProducts.length > 0 && (
                    <div className="space-y-4 pt-2">
                      <div className="flex items-center justify-between">
                        <h4 className="text-sm font-extrabold text-white flex items-center space-x-2">
                          <span>Vista previa de productos a cargar ({parsedProducts.length})</span>
                        </h4>

                        <button
                          onClick={handleApplyExcelSync}
                          className="py-3 px-6 rounded-2xl bg-yellow-400 hover:bg-amber-300 text-slate-950 font-black text-xs uppercase tracking-wider flex items-center space-x-2 shadow-lg shadow-yellow-400/20"
                        >
                          <CheckCircle className="w-4 h-4 stroke-[3]" />
                          <span>Reemplazar e importar a la base de datos</span>
                        </button>
                      </div>

                      <div className="border border-slate-800 rounded-2xl overflow-hidden max-h-60 overflow-y-auto bg-slate-950">
                        <table className="w-full text-left text-xs text-slate-300">
                          <thead className="bg-slate-900 text-slate-400 font-bold sticky top-0 border-b border-slate-800">
                            <tr>
                              <th className="p-3">Código</th>
                              <th className="p-3">Marca</th>
                              <th className="p-3">Nombre</th>
                              <th className="p-3 text-right">Precio Orig.</th>
                              <th className="p-3 text-right">P. Mayoreo</th>
                              <th className="p-3 text-right">P. Público</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-800/60 font-mono">
                            {parsedProducts.slice(0, 25).map((p, i) => (
                              <tr key={i} className="hover:bg-slate-900/50">
                                <td className="p-3 text-slate-400">{p.codigo || '-'}</td>
                                <td className="p-3 font-extrabold text-amber-400">{p.marca}</td>
                                <td className="p-3 font-sans text-white">{p.nombre}</td>
                                <td className="p-3 text-right text-slate-500 line-through">
                                  ${p.preciooriginal}
                                </td>
                                <td className="p-3 text-right text-amber-400 font-bold">
                                  ${p.pmayoreo}
                                </td>
                                <td className="p-3 text-right text-yellow-300 font-bold">
                                  ${p.ppublico}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {activeTab === 'manage' && (
                <div className="space-y-6">
                  {/* Add / Edit Form */}
                  <div className="bg-slate-950/80 border border-slate-800 rounded-2xl p-5 space-y-4">
                    <h4 className="text-sm font-extrabold text-white flex items-center justify-between">
                      <span>{editingProduct?.id ? 'Editar Producto' : 'Agregar Producto Manual'}</span>
                      {editingProduct && (
                        <button
                          onClick={() => setEditingProduct(null)}
                          className="text-xs text-slate-400 hover:text-white"
                        >
                          Cancelar edición
                        </button>
                      )}
                    </h4>

                    <form onSubmit={handleSaveManualProduct} className="space-y-3">
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        <div>
                          <label className="text-[11px] font-bold text-slate-400 block mb-1">
                            Marca *
                          </label>
                          <input
                            type="text"
                            required
                            value={editingProduct?.marca || ''}
                            onChange={(e) =>
                              setEditingProduct((prev) => ({ ...prev, marca: e.target.value }))
                            }
                            placeholder="Ej. Nike"
                            className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white"
                          />
                        </div>

                        <div>
                          <label className="text-[11px] font-bold text-slate-400 block mb-1">
                            Código / SKU
                          </label>
                          <input
                            type="text"
                            value={editingProduct?.codigo || ''}
                            onChange={(e) =>
                              setEditingProduct((prev) => ({ ...prev, codigo: e.target.value }))
                            }
                            placeholder="Ej. NIK-001"
                            className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white"
                          />
                        </div>

                        <div>
                          <label className="text-[11px] font-bold text-slate-400 block mb-1">
                            Nombre del Producto *
                          </label>
                          <input
                            type="text"
                            required
                            value={editingProduct?.nombre || ''}
                            onChange={(e) =>
                              setEditingProduct((prev) => ({ ...prev, nombre: e.target.value }))
                            }
                            placeholder="Ej. Tenis Air Max"
                            className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        <div>
                          <label className="text-[11px] font-bold text-slate-400 block mb-1">
                            Precio Original
                          </label>
                          <input
                            type="number"
                            value={editingProduct?.preciooriginal || ''}
                            onChange={(e) =>
                              setEditingProduct((prev) => ({
                                ...prev,
                                preciooriginal: parseFloat(e.target.value) || 0,
                              }))
                            }
                            placeholder="1999"
                            className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white font-mono"
                          />
                        </div>

                        <div>
                          <label className="text-[11px] font-bold text-amber-400 block mb-1">
                            Precio Mayoreo *
                          </label>
                          <input
                            type="number"
                            required
                            value={editingProduct?.pmayoreo || ''}
                            onChange={(e) =>
                              setEditingProduct((prev) => ({
                                ...prev,
                                pmayoreo: parseFloat(e.target.value) || 0,
                              }))
                            }
                            placeholder="1200"
                            className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white font-mono"
                          />
                        </div>

                        <div>
                          <label className="text-[11px] font-bold text-yellow-300 block mb-1">
                            Precio Público *
                          </label>
                          <input
                            type="number"
                            required
                            value={editingProduct?.ppublico || ''}
                            onChange={(e) =>
                              setEditingProduct((prev) => ({
                                ...prev,
                                ppublico: parseFloat(e.target.value) || 0,
                              }))
                            }
                            placeholder="1599"
                            className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white font-mono"
                          />
                        </div>
                      </div>

                      <button
                        type="submit"
                        className="py-2.5 px-5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs flex items-center space-x-2 transition-all"
                      >
                        <Plus className="w-4 h-4" />
                        <span>{editingProduct?.id ? 'Guardar Cambios' : 'Agregar Producto'}</span>
                      </button>
                    </form>
                  </div>

                  {/* List of DB Products */}
                  <div className="border border-slate-800 rounded-2xl overflow-hidden bg-slate-950">
                    <table className="w-full text-left text-xs text-slate-300">
                      <thead className="bg-slate-900 text-slate-400 font-bold border-b border-slate-800">
                        <tr>
                          <th className="p-3">Marca</th>
                          <th className="p-3">Producto</th>
                          <th className="p-3 text-right">P. Mayoreo</th>
                          <th className="p-3 text-right">P. Público</th>
                          <th className="p-3 text-center">Acciones</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-800/60 font-mono">
                        {products.map((p) => (
                          <tr key={p.id} className="hover:bg-slate-900/50">
                            <td className="p-3 font-extrabold text-amber-400">{p.marca}</td>
                            <td className="p-3 font-sans text-white">{p.nombre}</td>
                            <td className="p-3 text-right text-amber-400 font-bold">
                              ${p.pmayoreo}
                            </td>
                            <td className="p-3 text-right text-yellow-300 font-bold">
                              ${p.ppublico}
                            </td>
                            <td className="p-3 text-center space-x-2">
                              <button
                                onClick={() => setEditingProduct(p)}
                                className="p-1 text-slate-400 hover:text-amber-400 transition-colors"
                                title="Editar"
                              >
                                <Edit2 className="w-3.5 h-3.5" />
                              </button>
                              <button
                                onClick={() => handleDeleteSingleProduct(p.id)}
                                className="p-1 text-slate-400 hover:text-rose-400 transition-colors"
                                title="Eliminar"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* BANNERS TAB */}
              {activeTab === 'banners' && (
                <div className="space-y-6">
                  {/* Form to Add New Banner */}
                  <div className="bg-slate-950/80 border border-slate-800 rounded-2xl p-5 space-y-4">
                    <div className="flex items-center space-x-2">
                      <ImageIcon className="w-5 h-5 text-amber-400" />
                      <h3 className="text-sm font-bold text-white">
                        Agregar Nuevo Banner Publicitario (Formato 16:9)
                      </h3>
                    </div>

                    <form onSubmit={handleAddBanner} className="space-y-4">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-xs font-semibold text-slate-400 mb-1">
                            Título Principal (Opcional)
                          </label>
                          <input
                            type="text"
                            value={bannerTitle}
                            onChange={(e) => setBannerTitle(e.target.value)}
                            placeholder="Ej. GRANDES DESCUENTOS EN HERRAMIENTAS"
                            className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-amber-400"
                          />
                        </div>

                        <div>
                          <label className="block text-xs font-semibold text-slate-400 mb-1">
                            Subtítulo / Leyenda (Opcional)
                          </label>
                          <input
                            type="text"
                            value={bannerSubtitle}
                            onChange={(e) => setBannerSubtitle(e.target.value)}
                            placeholder="Ej. Válido en compras mayores a $5,000 MXN"
                            className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-amber-400"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-xs font-semibold text-slate-400 mb-1">
                            URL de Imagen (16:9)
                          </label>
                          <input
                            type="text"
                            value={bannerUrl}
                            onChange={(e) => {
                              setBannerUrl(e.target.value);
                              if (e.target.value) setBannerFile(null);
                            }}
                            placeholder="https://ejemplo.com/imagen.jpg"
                            className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-amber-400"
                          />
                        </div>

                        <div>
                          <label className="block text-xs font-semibold text-slate-400 mb-1">
                            O Seleccionar Archivo Local
                          </label>
                          <input
                            type="file"
                            accept="image/*"
                            onChange={(e) => {
                              const file = e.target.files?.[0] || null;
                              setBannerFile(file);
                              if (file) setBannerUrl('');
                            }}
                            className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-1.5 text-xs text-slate-300 file:mr-3 file:py-1 file:px-2.5 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-amber-500/20 file:text-amber-300 hover:file:bg-amber-500/30"
                          />
                        </div>
                      </div>

                      {/* Image Preview */}
                      {(bannerUrl || bannerFile) && (
                        <div className="space-y-1">
                          <p className="text-[11px] font-semibold text-slate-400">Previsualización (16:9):</p>
                          <div className="relative aspect-[16/9] w-full max-w-sm rounded-xl overflow-hidden border border-slate-800 bg-slate-900">
                            <img
                              src={bannerFile ? URL.createObjectURL(bannerFile) : bannerUrl}
                              alt="Vista previa"
                              className="w-full h-full object-cover"
                            />
                          </div>
                        </div>
                      )}

                      <button
                        type="submit"
                        disabled={isAddingBanner || (!bannerUrl && !bannerFile)}
                        className="py-2.5 px-5 rounded-xl bg-amber-500 hover:bg-amber-400 disabled:opacity-50 text-slate-950 font-black text-xs uppercase tracking-wider flex items-center space-x-2 transition-all shadow-md shadow-amber-500/20"
                      >
                        <Plus className="w-4 h-4" />
                        <span>{isAddingBanner ? 'Guardando...' : 'Agregar Banner'}</span>
                      </button>
                    </form>
                  </div>

                  {/* Banners List */}
                  <div className="space-y-3">
                    <h3 className="text-sm font-bold text-slate-300">
                      Banners Actuales ({banners.length})
                    </h3>

                    {banners.length === 0 ? (
                      <div className="p-8 text-center text-slate-500 text-xs border border-dashed border-slate-800 rounded-2xl">
                        No hay banners configurados. Agrega uno usando el formulario arriba.
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {banners.map((banner, index) => (
                          <div
                            key={banner.id || index}
                            className="bg-slate-950 border border-slate-800 rounded-2xl p-3 flex flex-col space-y-3 relative group"
                          >
                            <div className="relative aspect-[16/9] w-full rounded-xl overflow-hidden bg-slate-900 border border-slate-800">
                              <img
                                src={banner.imageUrl}
                                alt={banner.title || `Banner ${index + 1}`}
                                className="w-full h-full object-cover"
                              />
                              {(banner.title || banner.subtitle) && (
                                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-transparent to-transparent flex flex-col justify-end p-3">
                                  {banner.title && (
                                    <p className="text-xs font-black text-white uppercase line-clamp-1">
                                      {banner.title}
                                    </p>
                                  )}
                                  {banner.subtitle && (
                                    <p className="text-[10px] text-amber-300/90 line-clamp-1">
                                      {banner.subtitle}
                                    </p>
                                  )}
                                </div>
                              )}
                            </div>

                            <div className="flex items-center justify-between pt-1">
                              <span className="text-[10px] font-mono text-slate-500">
                                Banner #{index + 1}
                              </span>
                              <button
                                type="button"
                                onClick={() => handleDeleteBanner(banner.id)}
                                className="px-3 py-1.5 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/30 text-xs font-semibold flex items-center space-x-1.5 transition-colors"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                                <span>Eliminar</span>
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* QR CODES TAB */}
              {activeTab === 'qrcodes' && <QRCodeSection />}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
