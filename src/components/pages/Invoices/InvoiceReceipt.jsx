import { CheckCircle2, Download, Printer, AlertCircle, Building2, MapPin, Phone, Mail, Globe, Hash } from 'lucide-react';
import { useLanguage } from '../../../i18n/LanguageContext';

export default function InvoiceReceipt({ invoice, onClose, onPrint, onDownload }) {
  const { t } = useLanguage();

  if (!invoice) return null;

  const rentAmount = Number(invoice.room_rent_price || 0);
  const utilityAmount = Number(invoice.utility_amount || 0);
  const waterUsage = Math.max(0, (Number(invoice.water_current) || 0) - (Number(invoice.water_previous) || 0));
  const electricityUsage = Math.max(0, (Number(invoice.electricity_current) || 0) - (Number(invoice.electricity_previous) || 0));
  const waterCost = Number(invoice.water_total || 0);
  const electricityCost = Number(invoice.electricity_total || 0);
  const totalAmount = rentAmount + utilityAmount;
  
  const invoiceNumber = invoice.id.toString().padStart(5, '0');
  const invoiceDate = new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });

  return (
    <div className="space-y-6" id="invoice-container">
      <style dangerouslySetInnerHTML={{ __html: `
        @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@200;300;400;500;600;700;800&family=Kantumruy+Pro:ital,wght@0,100..700;1,100..700&family=Moul&display=swap');
        
        #invoice-container {
          font-family: 'Plus Jakarta Sans', 'Kantumruy Pro', serif !important;
          -webkit-font-smoothing: antialiased;
        }

        .font-khmer-title {
          font-family: 'Moul', serif !important;
        }

        @media print {
          @page { size: A4; margin: 0; }
          html, body { 
            margin: 0 !important;
            padding: 0 !important;
            width: 100% !important;
            height: 100% !important;
          }
          body { 
            -webkit-print-color-adjust: exact !important; 
            print-color-adjust: exact !important; 
            background: white !important; 
            display: flex !important;
            justify-content: center !important;
            align-items: flex-start !important;
          }
          .no-print { display: none !important; }
          #invoice-container {
            padding: 0 !important;
            margin: 0 !important;
            box-shadow: none !important;
            border: none !important;
            width: 210mm !important;
            display: block !important;
            background: white !important;
          }
          #invoice-paper {
            width: 210mm !important;
            min-height: 297mm !important;
            margin: 0 !important;
            padding: 30mm !important;
            box-shadow: none !important;
            border: none !important;
            box-sizing: border-box !important;
          }
        }

        .paid-stamp {
          transform: rotate(-12deg);
          border: 4px dashed #10b981;
          color: #10b981;
          font-size: 24px;
          font-weight: 900;
          padding: 8px 16px;
          text-transform: uppercase;
          opacity: 0.6;
        }
      `}} />

      {/* Top Action Bar - Hidden on Print */}
      <div className="flex justify-end gap-3 px-1 pb-2 no-print">
        <button
          onClick={onPrint}
          className="flex items-center gap-2 px-5 py-2.5 bg-slate-800 hover:bg-slate-700 text-white font-black uppercase tracking-widest text-[10px] rounded-xl shadow-lg shadow-slate-900/20 transition-all active:scale-95"
        >
          <Printer size={14} /> {t('Print')}
        </button>
        <button
          onClick={onDownload}
          className="flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-black uppercase tracking-widest text-[10px] rounded-xl shadow-lg shadow-blue-600/20 transition-all active:scale-95"
        >
          <Download size={14} /> {t('Download')}
        </button>
      </div>

      {/* Invoice Preview / Paper Wrapper (Centered A4 Look) */}
      <div className="bg-slate-100/50 dark:bg-slate-900/50 overflow-auto max-h-[75vh] p-8 md:p-12">
        <div 
          className="mx-auto bg-white text-slate-950 shadow-2xl relative min-h-[297mm] p-[30mm] border border-slate-200" 
          id="invoice-paper"
          style={{ fontFamily: 'serif', width: '210mm' }}
        >
          
          {/* PAID STAMP */}
          {invoice.status === 'paid' && (
            <div className="absolute top-24 right-20 pointer-events-none select-none z-50">
              <div className="paid-stamp">PAID</div>
            </div>
          )}

          {/* Official Header (Matching Contract Style) */}
          <div className="text-center mb-4 border-b-4 border-slate-200 pb-2">
            <h1 className="text-2xl font-black mb-2 tracking-wide font-khmer-title">វិក្កយបត្របង់ប្រាក់</h1>
            <h2 className="text-xl font-bold uppercase tracking-widest text-slate-700">Official Payment Invoice</h2>
            <div className="mt-4 inline-block px-4 py-1 border border-slate-300 rounded-sm">
                <p className="text-[10px] font-bold tracking-widest uppercase text-slate-500">Invoice Ref: INV-{invoiceNumber}</p>
            </div>
          </div>

          <div className="space-y-8 text-sm">
            {/* Parties Section (Matching Contract Style) */}
            <div className="space-y-3">
              <h3 className="font-bold underline decoration-2 underline-offset-4 text-base uppercase">១. ភាគីពាក់ព័ន្ធ (Parties Involved)</h3>
              
              <div className="grid grid-cols-2 gap-6">
                <div className="border p-4 rounded-sm border-slate-300 bg-slate-50">
                  <h4 className="font-bold mb-2 uppercase text-[9px] tracking-widest text-slate-500">ភាគីក (Party A - Landlord)</h4>
                  <p className="font-black text-sm leading-none mb-1">{invoice.owner_company || 'RENTALS-DEV MANAGEMENT'}</p>
                  <p className="italic text-slate-600 text-[10px] mb-2 tracking-tighter">{invoice.owner_name || 'Premium Property Management Co.'}</p>
                  <div className="text-[10px] space-y-0.5 text-slate-700">
                    <p className="flex items-center gap-2"><MapPin size={10} strokeWidth={3} /> {invoice.owner_address || 'Phnom Penh, CBD'}</p>
                    <p className="flex items-center gap-2"><Phone size={10} strokeWidth={3} /> {invoice.owner_phone || '023 999 888'}</p>
                    <p className="flex items-center gap-2"><Mail size={10} strokeWidth={3} /> {invoice.owner_email || 'billing@rentals.dev'}</p>
                  </div>
                </div>

                <div className="border p-4 rounded-sm border-slate-300">
                  <h4 className="font-bold mb-2 uppercase text-[9px] tracking-widest text-slate-500">ភាគីខ (Party B - Tenant)</h4>
                  <p className="font-black text-sm leading-none mb-1">{invoice.tenant_name}</p>
                  <p className="italic text-slate-600 text-[10px] mb-2 tracking-tighter">Primary Resident / Lessee</p>
                  <div className="text-[10px] space-y-0.5 text-slate-700">
                    <p className="flex items-center gap-2"><strong>ID:</strong> {invoice.tenant_id}</p>
                    <p className="flex items-center gap-2"><Phone size={10} strokeWidth={3} /> {invoice.tenant_phone}</p>
                    <p className="flex items-center gap-2"><Mail size={10} strokeWidth={3} /> {invoice.tenant_email}</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Property Details */}
            <div>
              <h3 className="font-bold underline decoration-2 underline-offset-4 text-base uppercase mb-3">២. គោលដៅ និងកាលបរិច្ឆេទ (Property & Period)</h3>
              <div className="pl-4 grid grid-cols-3 gap-6 font-bold text-sm">
                <div>
                  <p className="text-[10px] text-slate-400 uppercase mb-0.5">អគារ (Building)</p>
                  <p className="text-slate-900">{invoice.building_name}</p>
                </div>
                <div>
                  <p className="text-[10px] text-slate-400 uppercase mb-0.5">បន្ទប់ (Room)</p>
                  <p className="text-blue-700 uppercase tracking-tighter">RM {invoice.room_number}</p>
                </div>
                <div>
                  <p className="text-[10px] text-slate-400 uppercase mb-0.5">កាលបរិច្ឆេទ (Period)</p>
                  <p className="text-slate-900">{invoice.month} / {invoice.year}</p>
                </div>
              </div>
            </div>

            {/* Breakdown Table (Matching Formal Aesthetics) */}
            <div>
              <h3 className="font-bold underline decoration-2 underline-offset-4 text-base uppercase mb-4">៣. តារាងតម្លៃលម្អិត (Billing Breakdown)</h3>
              <div className="border border-slate-200 overflow-hidden">
                <table className="w-full text-left">
                  <thead className="bg-slate-50 text-slate-700 font-bold uppercase tracking-widest text-[9px] border-b border-slate-200">
                    <tr>
                      <th className="py-3 px-4 border-r border-slate-200">{t('Description')}</th>
                      <th className="py-3 px-4 text-center border-r border-slate-200">{t('UsageMetrics')}</th>
                      <th className="py-3 px-4 text-right">{t('Amount')}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {rentAmount > 0 && (
                      <tr className="bg-slate-50 font-bold">
                        <td className="py-4 px-4 border-r border-slate-200">
                          <p>{t('MonthlyRentCapital')}</p>
                          <p className="text-[10px] text-slate-500 font-normal mt-0.5 italic tracking-tight">
                            {t('MonthlyRentDesc')}
                          </p>
                        </td>
                        <td className="py-4 px-4 text-center border-r border-slate-200 text-xs">FIXED TERM</td>
                        <td className="py-4 px-4 text-right text-blue-700 font-black tracking-tight">${rentAmount.toFixed(2)}</td>
                      </tr>
                    )}
                    {electricityCost > 0 && (
                      <tr className="font-medium">
                        <td className="py-4 px-4 border-r border-slate-200">
                          <p className="font-bold">{t('ElectricityService') || 'Electricity consumption'}</p>
                          <p className="text-[9px] text-slate-500 mt-1 uppercase tracking-wider font-bold">
                            {t('Prev')}: {invoice.electricity_previous} | {t('Curr')}: {invoice.electricity_current}
                          </p>
                        </td>
                        <td className="py-4 px-4 text-center border-r border-slate-200 text-xs font-bold">{electricityUsage} kWh</td>
                        <td className="py-4 px-4 text-right font-black tracking-tight">${electricityCost.toFixed(2)}</td>
                      </tr>
                    )}
                    {waterCost > 0 && (
                      <tr className="font-medium">
                        <td className="py-4 px-4 border-r border-slate-200">
                          <p className="font-bold">{t('WaterService') || 'Water supply usage'}</p>
                          <p className="text-[9px] text-slate-500 mt-1 uppercase tracking-wider font-bold">
                            {t('Prev')}: {invoice.water_previous} | {t('Curr')}: {invoice.water_current}
                          </p>
                        </td>
                        <td className="py-4 px-4 text-center border-r border-slate-200 text-xs font-bold">{waterUsage} m³</td>
                        <td className="py-4 px-4 text-right font-black tracking-tight">${waterCost.toFixed(2)}</td>
                      </tr>
                    )}
                    <tr className="bg-slate-50 border-t border-slate-200 text-slate-900 font-black text-base">
                      <td colSpan="2" className="py-4 px-4 text-right uppercase tracking-widest text-[10px]">{t('TotalPayable')}</td>
                      <td className="py-4 px-4 text-right">${totalAmount.toFixed(2)}</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            {/* Terms Summary */}
            <div className="pt-4 text-[11px] leading-relaxed italic text-slate-500 border-t border-slate-100 italic">
               <p>* វិក្កយបត្រនេះត្រូវបង់ឲ្យបានមុនថ្ងៃទី ៥ នៃខែបន្ទាប់។ (Payment due within 5 days of issuance).</p>
               <p>* សូមរក្សាលិខិតនេះទុកជាឯកសារយោងសម្រាប់ការបង់ប្រាក់។ (Please keep this document for your records).</p>
            </div>

            <div className="text-center pt-20 border-t border-slate-100 italic">
              <p className="text-[10px] text-slate-400 uppercase tracking-[0.3em]">
                  DOCUMENT GENERATED ON {new Date().toLocaleDateString()} • ELECTRONICALLY VERIFIED • NO SIGNATURE REQUIRED
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Close Button */}
      <div className="flex gap-4 no-print">
        <button
          onClick={onClose}
          className="flex-1 py-3.5 px-6 bg-white dark:bg-slate-800 hover:bg-rose-50 dark:hover:bg-rose-950/20 hover:text-rose-600 dark:hover:text-rose-400 text-slate-700 dark:text-slate-200 font-black uppercase tracking-widest text-[10px] rounded-2xl border border-slate-200 dark:border-slate-700 transition-all active:scale-95 flex items-center justify-center gap-2"
        >
          {t('Close')}
        </button>
      </div>
    </div>
  );
}



