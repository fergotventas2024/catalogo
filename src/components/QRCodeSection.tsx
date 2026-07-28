import React, { useState, useEffect } from 'react';
import { QrCode, Download, Copy, Check, ExternalLink, Sparkles } from 'lucide-react';
import { generateQRDataUrl, downloadFormattedQRCode } from '../utils/qrGenerator';

export const QRCodeSection: React.FC = () => {
  const [mayoreoUrl, setMayoreoUrl] = useState('');
  const [publicoUrl, setPublicoUrl] = useState('');

  const [mayoreoQrImg, setMayoreoQrImg] = useState<string>('');
  const [publicoQrImg, setPublicoQrImg] = useState<string>('');

  const [copiedMayoreo, setCopiedMayoreo] = useState(false);
  const [copiedPublico, setCopiedPublico] = useState(false);

  const [isDownloadingMayoreo, setIsDownloadingMayoreo] = useState(false);
  const [isDownloadingPublico, setIsDownloadingPublico] = useState(false);

  useEffect(() => {
    const origin = window.location.origin;
    const pathname = window.location.pathname;

    const urlMayoreo = `${origin}${pathname}?precio=mayoreo`;
    const urlPublico = `${origin}${pathname}?precio=publico`;

    setMayoreoUrl(urlMayoreo);
    setPublicoUrl(urlPublico);

    generateQRDataUrl(urlMayoreo, 280).then(setMayoreoQrImg).catch(console.error);
    generateQRDataUrl(urlPublico, 280).then(setPublicoQrImg).catch(console.error);
  }, []);

  const handleCopy = (url: string, type: 'mayoreo' | 'publico') => {
    navigator.clipboard.writeText(url);
    if (type === 'mayoreo') {
      setCopiedMayoreo(true);
      setTimeout(() => setCopiedMayoreo(false), 2000);
    } else {
      setCopiedPublico(true);
      setTimeout(() => setCopiedPublico(false), 2000);
    }
  };

  const handleDownloadMayoreo = async () => {
    setIsDownloadingMayoreo(true);
    try {
      await downloadFormattedQRCode({
        url: mayoreoUrl,
        title: 'FERGOT INDUSTRIA FERRETERA',
        subtitle: 'Catálogo de Productos y Precios',
        badgeText: 'PRECIOS DE MAYOREO',
        badgeColor: '#fbbf24', // amber-400
        filename: 'QR_Catalogo_Mayoreo_FERGOT.png',
      });
    } catch (err) {
      console.error('Error downloading Mayoreo QR:', err);
    } finally {
      setIsDownloadingMayoreo(false);
    }
  };

  const handleDownloadPublico = async () => {
    setIsDownloadingPublico(true);
    try {
      await downloadFormattedQRCode({
        url: publicoUrl,
        title: 'FERGOT INDUSTRIA FERRETERA',
        subtitle: 'Catálogo de Productos y Precios',
        badgeText: 'PRECIOS AL PÚBLICO',
        badgeColor: '#eab308', // yellow-500
        filename: 'QR_Catalogo_Publico_FERGOT.png',
      });
    } catch (err) {
      console.error('Error downloading Publico QR:', err);
    } finally {
      setIsDownloadingPublico(false);
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      {/* Header Description */}
      <div className="bg-slate-950/80 border border-slate-800 rounded-2xl p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center space-x-2">
            <QrCode className="w-5 h-5 text-amber-400" />
            <h3 className="text-base font-black text-white">
              Códigos QR del Catálogo (Precios Personalizados)
            </h3>
          </div>
          <p className="text-xs text-slate-400 max-w-2xl leading-relaxed">
            Descarga o comparte los códigos QR oficiales. Al escanear el primer código QR, los clientes verán únicamente los <strong className="text-amber-400">precios de mayoreo</strong>. Al escanear el segundo, verán únicamente los <strong className="text-yellow-400">precios al público</strong>.
          </p>
        </div>
      </div>

      {/* Grid of 2 QR Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Card 1: QR Mayoreo */}
        <div className="bg-slate-950 border border-slate-800 hover:border-amber-500/40 rounded-3xl p-6 flex flex-col justify-between space-y-5 transition-all shadow-xl group">
          <div className="space-y-4">
            {/* Card Header */}
            <div className="flex items-center justify-between border-b border-slate-800/80 pb-3">
              <span className="px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-400 font-extrabold text-xs uppercase tracking-wider">
                1. Precio Mayoreo
              </span>
              <span className="text-[11px] font-mono text-slate-500">
                P. Mayoreo
              </span>
            </div>

            <div className="text-center space-y-1">
              <h4 className="text-lg font-black text-white uppercase tracking-tight">
                Catálogo - Precios Mayoreo
              </h4>
              <p className="text-xs text-slate-400">
                Muestra de forma exclusiva los precios de mayoreo a los clientes.
              </p>
            </div>

            {/* QR Preview Box */}
            <div className="flex flex-col items-center justify-center p-4 bg-white rounded-2xl border-4 border-amber-400/30 shadow-inner my-2">
              {mayoreoQrImg ? (
                <img
                  src={mayoreoQrImg}
                  alt="QR Precio Mayoreo"
                  className="w-48 h-48 object-contain"
                />
              ) : (
                <div className="w-48 h-48 flex items-center justify-center text-slate-400 text-xs">
                  Generando QR...
                </div>
              )}
            </div>

            {/* URL Box & Copy */}
            <div className="space-y-1.5">
              <label className="text-[11px] font-semibold text-slate-400 block">
                Enlace Directo:
              </label>
              <div className="flex items-center space-x-2">
                <input
                  type="text"
                  readOnly
                  value={mayoreoUrl}
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-xs font-mono text-slate-300 focus:outline-none select-all"
                />
                <button
                  type="button"
                  onClick={() => handleCopy(mayoreoUrl, 'mayoreo')}
                  className="px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white border border-slate-700 text-xs font-semibold flex items-center space-x-1.5 transition-colors shrink-0"
                  title="Copiar enlace"
                >
                  {copiedMayoreo ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-400" />
                      <span className="text-emerald-400">Copiado</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>Copiar</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>

          {/* Download Button */}
          <button
            type="button"
            onClick={handleDownloadMayoreo}
            disabled={isDownloadingMayoreo || !mayoreoUrl}
            className="w-full py-3.5 px-5 rounded-2xl bg-amber-500 hover:bg-amber-400 disabled:opacity-50 text-slate-950 font-black text-xs uppercase tracking-wider flex items-center justify-center space-x-2.5 transition-all shadow-lg shadow-amber-500/25 active:scale-[0.98]"
          >
            <Download className="w-4 h-4 stroke-[2.5]" />
            <span>
              {isDownloadingMayoreo ? 'Generando Imagen...' : 'Descargar QR (Precio Mayoreo)'}
            </span>
          </button>
        </div>

        {/* Card 2: QR Público */}
        <div className="bg-slate-950 border border-slate-800 hover:border-yellow-500/40 rounded-3xl p-6 flex flex-col justify-between space-y-5 transition-all shadow-xl group">
          <div className="space-y-4">
            {/* Card Header */}
            <div className="flex items-center justify-between border-b border-slate-800/80 pb-3">
              <span className="px-3 py-1 rounded-full bg-yellow-500/10 border border-yellow-500/30 text-yellow-400 font-extrabold text-xs uppercase tracking-wider">
                2. Precio Público
              </span>
              <span className="text-[11px] font-mono text-slate-500">
                P. Público
              </span>
            </div>

            <div className="text-center space-y-1">
              <h4 className="text-lg font-black text-white uppercase tracking-tight">
                Catálogo - Precios Público
              </h4>
              <p className="text-xs text-slate-400">
                Muestra de forma exclusiva los precios al público a los clientes.
              </p>
            </div>

            {/* QR Preview Box */}
            <div className="flex flex-col items-center justify-center p-4 bg-white rounded-2xl border-4 border-yellow-500/30 shadow-inner my-2">
              {publicoQrImg ? (
                <img
                  src={publicoQrImg}
                  alt="QR Precio Público"
                  className="w-48 h-48 object-contain"
                />
              ) : (
                <div className="w-48 h-48 flex items-center justify-center text-slate-400 text-xs">
                  Generando QR...
                </div>
              )}
            </div>

            {/* URL Box & Copy */}
            <div className="space-y-1.5">
              <label className="text-[11px] font-semibold text-slate-400 block">
                Enlace Directo:
              </label>
              <div className="flex items-center space-x-2">
                <input
                  type="text"
                  readOnly
                  value={publicoUrl}
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-xs font-mono text-slate-300 focus:outline-none select-all"
                />
                <button
                  type="button"
                  onClick={() => handleCopy(publicoUrl, 'publico')}
                  className="px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white border border-slate-700 text-xs font-semibold flex items-center space-x-1.5 transition-colors shrink-0"
                  title="Copiar enlace"
                >
                  {copiedPublico ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-400" />
                      <span className="text-emerald-400">Copiado</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>Copiar</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>

          {/* Download Button */}
          <button
            type="button"
            onClick={handleDownloadPublico}
            disabled={isDownloadingPublico || !publicoUrl}
            className="w-full py-3.5 px-5 rounded-2xl bg-yellow-400 hover:bg-yellow-300 disabled:opacity-50 text-slate-950 font-black text-xs uppercase tracking-wider flex items-center justify-center space-x-2.5 transition-all shadow-lg shadow-yellow-400/25 active:scale-[0.98]"
          >
            <Download className="w-4 h-4 stroke-[2.5]" />
            <span>
              {isDownloadingPublico ? 'Generando Imagen...' : 'Descargar QR (Precio Público)'}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
};
