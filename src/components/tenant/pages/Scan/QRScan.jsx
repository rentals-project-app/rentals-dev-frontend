import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { QrCode, ScanLine } from 'lucide-react';

export default function QRScan() {
  const navigate = useNavigate();
  const [isScanning, setIsScanning] = useState(false);

  const simulateScan = () => {
    setIsScanning(true);
    // Simulate API/processing delay then navigate to a specific room detail
    setTimeout(() => {
      navigate('/tenant/room/101');
    }, 1500);
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-[80vh] p-6 text-center transition-colors">
      <div className="relative mb-8">
        <div className="w-64 h-64 border-4 border-slate-200 dark:border-slate-700 rounded-3xl flex items-center justify-center relative overflow-hidden bg-white dark:bg-slate-800 shadow-sm transition-colors">
          {isScanning ? (
            <>
              <div className="absolute top-0 w-full h-1 bg-blue-500 shadow-[0_0_20px_4px_rgba(59,130,246,0.5)] animate-[scan_2s_ease-in-out_infinite]" />
              <div className="absolute inset-0 bg-blue-50/50 dark:bg-blue-500/10" />
            </>
          ) : (
            <div className="absolute inset-4 border-2 border-dashed border-blue-200 dark:border-slate-600 rounded-2xl" />
          )}
          <QrCode size={80} className={`transition-all duration-300 ${isScanning ? 'text-blue-500 scale-110' : 'text-slate-300 dark:text-slate-600'}`} />
        </div>
        
        {/* Corner brackets */}
        <div className="absolute -top-1 -left-1 w-8 h-8 border-t-4 border-l-4 border-blue-500 rounded-tl-xl" />
        <div className="absolute -top-1 -right-1 w-8 h-8 border-t-4 border-r-4 border-blue-500 rounded-tr-xl" />
        <div className="absolute -bottom-1 -left-1 w-8 h-8 border-b-4 border-l-4 border-blue-500 rounded-bl-xl" />
        <div className="absolute -bottom-1 -right-1 w-8 h-8 border-b-4 border-r-4 border-blue-500 rounded-br-xl" />
      </div>

      <div className="max-w-[280px]">
        <h2 className="text-2xl font-bold text-slate-800 dark:text-white tracking-tight">Access Room</h2>
        <p className="text-slate-500 dark:text-slate-400 mt-3 text-sm leading-relaxed">
          Position the door's QR code within the frame to view room details and book instantly.
        </p>
      </div>

      <button 
        onClick={simulateScan}
        disabled={isScanning}
        className="mt-12 w-full max-w-[280px] bg-blue-600 text-white font-semibold py-4 rounded-2xl shadow-lg shadow-blue-600/20 active:scale-95 transition-all flex items-center justify-center gap-2 disabled:opacity-70 disabled:active:scale-100"
      >
        <ScanLine size={20} />
        {isScanning ? 'Scanning...' : 'Open Scanner'}
      </button>

      <style>{`
        @keyframes scan {
          0%, 100% { top: 0; }
          50% { top: 100%; }
        }
      `}</style>
    </div>
  );
}
