import React, { useState } from 'react';
import { CartItem } from '../types';
import { X, Trash2, Send, Plus, Minus, ShoppingBag, CheckCircle, User, Phone, MapPin, MessageSquare } from 'lucide-react';

interface CartModalProps {
  isOpen: boolean;
  onClose: () => void;
  cartItems: CartItem[];
  onUpdateQuantity: (productId: string, priceType: string, delta: number) => void;
  onRemoveItem: (productId: string, priceType: string) => void;
  onClearCart: () => void;
}

const WHATSAPP_NUMBER = '523951177001'; // Target WhatsApp: +52 3951177001

export const CartModal: React.FC<CartModalProps> = ({
  isOpen,
  onClose,
  cartItems,
  onUpdateQuantity,
  onRemoveItem,
  onClearCart,
}) => {
  const [customerName, setCustomerName] = useState<string>('');
  const [customerPhone, setCustomerPhone] = useState<string>('');
  const [customerCity, setCustomerCity] = useState<string>('');
  const [customerNotes, setCustomerNotes] = useState<string>('');
  const [sentSuccess, setSentSuccess] = useState<boolean>(false);

  if (!isOpen) return null;

  // Calculate totals
  const totalAmount = cartItems.reduce((sum, item) => {
    const unitPrice =
      item.selectedPriceType === 'mayoreo'
        ? item.product.pmayoreo
        : item.product.ppublico;
    return sum + unitPrice * item.quantity;
  }, 0);

  const totalOriginalAmount = cartItems.reduce((sum, item) => {
    return sum + (item.product.preciooriginal || item.product.ppublico) * item.quantity;
  }, 0);

  const totalSaved = Math.max(0, totalOriginalAmount - totalAmount);

  const handleSendWhatsApp = () => {
    if (cartItems.length === 0) return;

    let message = `*SOLICITUD DE COTIZACIÓN DE CATÁLOGO*\n`;
    message += `-----------------------------------\n`;
    if (customerName.trim()) {
      message += `👤 *Cliente:* ${customerName.trim()}\n`;
    }
    if (customerPhone.trim()) {
      message += `📱 *Teléfono:* ${customerPhone.trim()}\n`;
    }
    if (customerCity.trim()) {
      message += `📍 *Ciudad/Estado:* ${customerCity.trim()}\n`;
    }
    message += `-----------------------------------\n\n`;
    message += `🛍️ *PRODUCTOS A COTIZAR (${cartItems.length}):*\n\n`;

    cartItems.forEach((item, index) => {
      const unitPrice =
        item.selectedPriceType === 'mayoreo'
          ? item.product.pmayoreo
          : item.product.ppublico;
      const subtotal = unitPrice * item.quantity;
      const tierLabel = item.selectedPriceType === 'mayoreo' ? 'Mayoreo' : 'Público';

      message += `${index + 1}. *${item.product.marca}* - ${item.product.nombre}\n`;
      if (item.product.codigo) {
        message += `   • COD: ${item.product.codigo}\n`;
      }
      message += `   • Cantidad: ${item.quantity} pza(s) x $${unitPrice.toLocaleString('es-MX')} (${tierLabel})\n`;
      message += `   • Subtotal: *$${subtotal.toLocaleString('es-MX')} MXN*\n\n`;
    });

    message += `-----------------------------------\n`;
    message += `💵 *TOTAL COTIZADO:* *$${totalAmount.toLocaleString('es-MX')} MXN*\n`;

    if (totalSaved > 0) {
      message += `🎉 *Ahorro Estimado:* $${totalSaved.toLocaleString('es-MX')} MXN\n`;
    }

    if (customerNotes.trim()) {
      message += `💬 *Notas/Preguntas:* ${customerNotes.trim()}\n`;
    }

    message += `-----------------------------------\n`;
    message += `_Enviado desde el Catálogo Interactivo_`;

    const encodedText = encodeURIComponent(message);
    const whatsappUrl = `https://api.whatsapp.com/send?phone=${WHATSAPP_NUMBER}&text=${encodedText}`;

    window.open(whatsappUrl, '_blank');
    setSentSuccess(true);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-end bg-slate-950/80 backdrop-blur-sm p-0 sm:p-4 animate-in fade-in duration-200">
      <div className="bg-slate-900 border border-slate-800 w-full max-w-xl h-full sm:h-[95vh] sm:rounded-3xl shadow-2xl flex flex-col justify-between overflow-hidden">
        {/* Modal Header */}
        <div className="p-5 bg-slate-950 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-xl bg-amber-400/20 border border-amber-400/30 flex items-center justify-center text-amber-400">
              <ShoppingBag className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-extrabold text-white">Resumen de Cotización</h2>
              <p className="text-xs text-slate-400">
                {cartItems.length} {cartItems.length === 1 ? 'producto' : 'productos'} seleccionados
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

        {/* Modal Body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-6">
          {sentSuccess && (
            <div className="bg-amber-400/10 border border-amber-400/30 rounded-2xl p-4 text-amber-300 flex items-center space-x-3">
              <CheckCircle className="w-6 h-6 text-amber-400 shrink-0" />
              <div className="text-xs">
                <p className="font-bold text-amber-400">¡Mensaje preparado en WhatsApp!</p>
                <p>Se abrió la ventana con tu cotización para ser enviada al +52 395 117 7001.</p>
              </div>
            </div>
          )}

          {cartItems.length === 0 ? (
            <div className="text-center py-12 text-slate-500 space-y-3">
              <div className="w-16 h-16 rounded-full bg-slate-800/60 mx-auto flex items-center justify-center text-slate-600">
                <ShoppingBag className="w-8 h-8" />
              </div>
              <p className="text-sm font-semibold">Tu carrito de cotización está vacío.</p>
              <p className="text-xs text-slate-600 max-w-xs mx-auto">
                Explora el catálogo y presiona "Agregar a cotización" en los productos que desees cotizar.
              </p>
            </div>
          ) : (
            <>
              {/* Product List */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                    Lista de Productos
                  </span>
                  <button
                    onClick={onClearCart}
                    className="text-xs text-rose-400 hover:text-rose-300 font-semibold flex items-center space-x-1"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Vaciar todo</span>
                  </button>
                </div>

                <div className="space-y-2.5">
                  {cartItems.map((item) => {
                    const unitPrice =
                      item.selectedPriceType === 'mayoreo'
                        ? item.product.pmayoreo
                        : item.product.ppublico;
                    const itemSubtotal = unitPrice * item.quantity;

                    return (
                      <div
                        key={`${item.product.id}-${item.selectedPriceType}`}
                        className="bg-slate-950/80 border border-slate-800 rounded-2xl p-3 flex items-center space-x-3"
                      >
                        {/* Thumbnail */}
                        <div className="w-14 h-14 rounded-xl bg-slate-900 shrink-0 overflow-hidden border border-slate-800 flex items-center justify-center">
                          {item.product.imagen ? (
                            <img
                              src={item.product.imagen}
                              alt={item.product.nombre}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <span className="text-xs font-bold text-amber-400">
                              {item.product.marca?.substring(0, 2).toUpperCase()}
                            </span>
                          )}
                        </div>

                        {/* Details */}
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center space-x-1.5">
                            <span className="text-[10px] font-black uppercase text-amber-400 bg-amber-400/10 px-1.5 py-0.5 rounded border border-amber-400/20">
                              {item.product.marca}
                            </span>
                            <span className="text-[10px] uppercase font-bold text-slate-400 bg-slate-800 px-1.5 py-0.5 rounded">
                              {item.selectedPriceType === 'mayoreo' ? 'P. Mayoreo' : 'P. Público'}
                            </span>
                          </div>

                          <h4 className="text-xs font-bold text-slate-100 truncate mt-1">
                            {item.product.nombre}
                          </h4>

                          <div className="text-xs text-amber-400 font-extrabold font-mono mt-0.5">
                            ${unitPrice.toLocaleString('es-MX')} x {item.quantity} = ${itemSubtotal.toLocaleString('es-MX')} MXN
                          </div>
                        </div>

                        {/* Quantity controls */}
                        <div className="flex flex-col items-end space-y-2">
                          <button
                            onClick={() => onRemoveItem(item.product.id, item.selectedPriceType)}
                            className="text-slate-500 hover:text-rose-400 p-1 transition-colors"
                            title="Eliminar producto"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>

                          <div className="flex items-center space-x-1 bg-slate-900 border border-slate-800 rounded-lg p-0.5">
                            <button
                              onClick={() => onUpdateQuantity(item.product.id, item.selectedPriceType, -1)}
                              className="w-6 h-6 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 flex items-center justify-center"
                            >
                              <Minus className="w-3 h-3" />
                            </button>
                            <span className="w-6 text-center text-xs font-bold font-mono text-white">
                              {item.quantity}
                            </span>
                            <button
                              onClick={() => onUpdateQuantity(item.product.id, item.selectedPriceType, 1)}
                              className="w-6 h-6 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 flex items-center justify-center"
                            >
                              <Plus className="w-3 h-3" />
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Customer Information Form */}
              <div className="bg-slate-950/60 border border-slate-800/80 rounded-2xl p-4 space-y-3">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-400 block">
                  Datos opcionales para la cotización
                </span>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="text-[11px] font-medium text-slate-400 flex items-center space-x-1 mb-1">
                      <User className="w-3 h-3 text-amber-400" />
                      <span>Nombre completo:</span>
                    </label>
                    <input
                      type="text"
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      placeholder="Ej. Juan Pérez"
                      className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-600 focus:outline-none focus:border-amber-400"
                    />
                  </div>

                  <div>
                    <label className="text-[11px] font-medium text-slate-400 flex items-center space-x-1 mb-1">
                      <Phone className="w-3 h-3 text-amber-400" />
                      <span>Teléfono / WhatsApp:</span>
                    </label>
                    <input
                      type="tel"
                      value={customerPhone}
                      onChange={(e) => setCustomerPhone(e.target.value)}
                      placeholder="Ej. 395 123 4567"
                      className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-600 focus:outline-none focus:border-amber-400"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-[11px] font-medium text-slate-400 flex items-center space-x-1 mb-1">
                    <MapPin className="w-3 h-3 text-amber-400" />
                    <span>Ciudad / Municipio:</span>
                  </label>
                  <input
                    type="text"
                    value={customerCity}
                    onChange={(e) => setCustomerCity(e.target.value)}
                    placeholder="Ej. Arandas, Jal."
                    className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-600 focus:outline-none focus:border-amber-400"
                  />
                </div>

                <div>
                  <label className="text-[11px] font-medium text-slate-400 flex items-center space-x-1 mb-1">
                    <MessageSquare className="w-3 h-3 text-amber-400" />
                    <span>Observaciones o dudas:</span>
                  </label>
                  <textarea
                    rows={2}
                    value={customerNotes}
                    onChange={(e) => setCustomerNotes(e.target.value)}
                    placeholder="Escribe algún requerimiento especial..."
                    className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-600 focus:outline-none focus:border-amber-400 resize-none"
                  />
                </div>
              </div>
            </>
          )}
        </div>

        {/* Modal Footer / Summary */}
        {cartItems.length > 0 && (
          <div className="p-5 bg-slate-950 border-t border-slate-800 space-y-4">
            <div className="space-y-1 text-xs">
              {totalSaved > 0 && (
                <div className="flex justify-between text-slate-400">
                  <span>Precio de Lista:</span>
                  <span className="line-through font-mono">${totalOriginalAmount.toLocaleString('es-MX')} MXN</span>
                </div>
              )}
              {totalSaved > 0 && (
                <div className="flex justify-between text-amber-400 font-semibold">
                  <span>Ahorro Estimado:</span>
                  <span className="font-mono">-${totalSaved.toLocaleString('es-MX')} MXN</span>
                </div>
              )}
              <div className="flex justify-between text-base font-black text-white pt-2 border-t border-slate-800">
                <span>Total de Cotización:</span>
                <span className="text-amber-400 font-mono text-lg">${totalAmount.toLocaleString('es-MX')} MXN</span>
              </div>
            </div>

            {/* WhatsApp Dispatch Button */}
            <button
              onClick={handleSendWhatsApp}
              className="w-full py-4 px-6 rounded-2xl bg-yellow-400 hover:bg-amber-300 text-slate-950 font-black text-sm uppercase tracking-wider flex items-center justify-center space-x-3 shadow-xl shadow-yellow-400/25 transition-all transform hover:-translate-y-0.5 active:translate-y-0"
            >
              <Send className="w-5 h-5 fill-slate-950" />
              <span>Enviar cotización por WhatsApp (+52 3951177001)</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
