import { CheckCircle2, Download, AlertCircle } from 'lucide-react';
import { useLanguage } from '../../../i18n/LanguageContext';

export default function InvoiceReceipt({ invoice, onClose, onPrint }) {
  const { t } = useLanguage();

  if (!invoice) return null;

  const rentAmount = Number(invoice.rent_amount || 0);
  const utilityAmount = Number(invoice.utility_amount || 0);
  const totalAmount = Number(invoice.total_amount || 0);
  
  const invoiceNumber = invoice.id.toString().padStart(5, '0');
  const invoiceDate = new Date();

  return (
    <div className="space-y-4">
      {/* Invoice Preview */}
      <div 
        className="bg-white dark:bg-slate-950 overflow-auto max-h-[65vh] shadow-lg"
        id="invoice-print"
      >
        {/* Header: Simple clean design */}
        <div className="border-b-2 border-blue-600 px-8 py-6">
          <div className="flex justify-between items-start mb-4">
            <div>
              <h1 className="text-3xl font-black text-blue-600">INVOICE</h1>
              <p className="text-xs text-slate-500 font-semibold mt-1">Rental Management</p>
            </div>
            <div className="text-right">
              <p className="text-2xl font-black text-slate-800 dark:text-white">INV-{invoiceNumber}</p>
              <p className="text-xs text-slate-500 mt-1">{invoiceDate.toLocaleDateString()}</p>
            </div>
          </div>
        </div>

        {/* Company & Billing Info */}
        <div className="grid grid-cols-2 gap-8 px-8 py-6 border-b border-slate-200 dark:border-slate-700">
          {/* From */}
          <div>
            <p className="text-xs font-black text-slate-600 dark:text-slate-400 uppercase tracking-wider mb-2">From</p>
            <p className="font-bold text-sm text-slate-800 dark:text-white">RENTALS</p>
            <p className="text-xs text-slate-600 dark:text-slate-400">Property Management</p>
            <p className="text-xs text-slate-600 dark:text-slate-400">Phnom Penh, Cambodia</p>
          </div>

          {/* To */}
          <div>
            <p className="text-xs font-black text-slate-600 dark:text-slate-400 uppercase tracking-wider mb-2">{t('BillTo')}</p>
            <p className="font-bold text-sm text-slate-800 dark:text-white">{invoice.tenant_name}</p>
            <p className="text-xs text-slate-600 dark:text-slate-400">{t('Room')}: {invoice.room_number}</p>
            <p className="text-xs text-slate-600 dark:text-slate-400">{invoice.building_name}</p>
          </div>
        </div>

        {/* Period & Details */}
        <div className="grid grid-cols-3 gap-6 px-8 py-6 border-b border-slate-200 dark:border-slate-700">
          <div>
            <p className="text-xs font-black text-slate-600 dark:text-slate-400 uppercase tracking-wider mb-1">{t('Period')}</p>
            <p className="text-sm font-bold text-slate-800 dark:text-white">{invoice.month}/{invoice.year}</p>
          </div>
          <div>
            <p className="text-xs font-black text-slate-600 dark:text-slate-400 uppercase tracking-wider mb-1">Invoice Date</p>
            <p className="text-sm font-bold text-slate-800 dark:text-white">{invoiceDate.toLocaleDateString()}</p>
          </div>
          <div>
            <p className="text-xs font-black text-slate-600 dark:text-slate-400 uppercase tracking-wider mb-1">Status</p>
            <p className={`text-sm font-black ${invoice.status === 'paid' ? 'text-emerald-600' : 'text-amber-600'}`}>
              {invoice.status.toUpperCase()}
            </p>
          </div>
        </div>

        {/* Items Table */}
        <div className="px-8 py-6">
          <table className="w-full mb-6">
            <thead>
              <tr className="border-b-2 border-slate-300 dark:border-slate-600">
                <th className="text-left text-xs font-black text-slate-700 dark:text-slate-300 uppercase py-3">Item</th>
                <th className="text-center text-xs font-black text-slate-700 dark:text-slate-300 uppercase py-3">Qty</th>
                <th className="text-right text-xs font-black text-slate-700 dark:text-slate-300 uppercase py-3">Amount</th>
              </tr>
            </thead>
            <tbody>
              {rentAmount > 0 && (
                <tr className="border-b border-slate-200 dark:border-slate-700">
                  <td className="py-4 text-sm text-slate-800 dark:text-white">{t('MonthlyRent')}</td>
                  <td className="text-center text-sm text-slate-600 dark:text-slate-400">1</td>
                  <td className="text-right text-sm font-bold text-slate-800 dark:text-white">${rentAmount.toFixed(2)}</td>
                </tr>
              )}
              {utilityAmount > 0 && (
                <tr className="border-b border-slate-200 dark:border-slate-700">
                  <td className="py-4 text-sm text-slate-800 dark:text-white">{t('Utilities')}</td>
                  <td className="text-center text-sm text-slate-600 dark:text-slate-400">1</td>
                  <td className="text-right text-sm font-bold text-slate-800 dark:text-white">${utilityAmount.toFixed(2)}</td>
                </tr>
              )}
            </tbody>
          </table>

          {/* Totals */}
          <div className="space-y-2 ml-auto w-64">
            <div className="flex justify-between text-sm text-slate-600 dark:text-slate-400">
              <span>{t('Subtotal')}:</span>
              <span>${totalAmount.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-sm text-slate-600 dark:text-slate-400">
              <span>{t('Tax')}:</span>
              <span>$0.00</span>
            </div>
            <div className="flex justify-between items-center pt-2 border-t-2 border-slate-300 dark:border-slate-600">
              <span className="text-sm font-black text-slate-800 dark:text-white">{t('FinalTotal')}:</span>
              <span className="text-2xl font-black text-blue-600">${totalAmount.toFixed(2)}</span>
            </div>
          </div>
        </div>

        {/* Paid/Unpaid Status */}
        {invoice.status === 'paid' && (
          <div className="px-8 py-4 bg-emerald-50 dark:bg-emerald-900/20 border-t border-b border-emerald-200 dark:border-emerald-800 flex items-center gap-3">
            <CheckCircle2 size={24} className="text-emerald-600" />
            <div>
              <p className="text-sm font-black text-emerald-700 dark:text-emerald-400">PAID</p>
              {invoice.payment_method && (
                <p className="text-xs text-emerald-600 dark:text-emerald-400">Via {invoice.payment_method.toUpperCase()}</p>
              )}
            </div>
          </div>
        )}

        {invoice.status !== 'paid' && (
          <div className="px-8 py-4 bg-amber-50 dark:bg-amber-900/20 border-t border-b border-amber-200 dark:border-amber-800 flex items-center gap-3">
            <AlertCircle size={24} className="text-amber-600" />
            <div>
              <p className="text-sm font-black text-amber-700 dark:text-amber-400">UNPAID</p>
              <p className="text-xs text-amber-600 dark:text-amber-400">Payment is required</p>
            </div>
          </div>
        )}

        {/* Footer */}
        <div className="px-8 py-6 text-center text-xs text-slate-600 dark:text-slate-400 border-t border-slate-200 dark:border-slate-700 space-y-2">
          <p className="font-bold text-slate-800 dark:text-white">Thank you for your business!</p>
          <p>support@rentals.com | +855-23-999-999</p>
          <p className="text-[10px] italic">{invoiceDate.toLocaleString()}</p>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex gap-3 pt-4 border-t border-slate-200 dark:border-slate-700">
        <button
          onClick={onClose}
          className="flex-1 py-3 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 font-bold rounded-lg transition-all"
        >
          {t('Cancel')}
        </button>
        <button
          onClick={onPrint}
          className="flex-1 py-3 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-lg transition-all flex items-center justify-center gap-2"
        >
          <Download size={18} /> {t('Print')}
        </button>
      </div>
    </div>
  );
}
