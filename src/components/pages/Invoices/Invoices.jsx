import { useState, useEffect, Fragment } from 'react';
import { Receipt, DollarSign, Calendar, Search, Filter, CheckCircle2, Clock, CreditCard, Building2, Wallet, Image as ImageIcon, Eye, Droplets, Zap, Plus, X, Download, FileText, Activity, ShieldAlert, CalendarDays, User, ArrowRight, Save } from 'lucide-react';
import StatusBadge from '../../ui/StatusBadge/StatusBadge';
import Modal from '../../ui/Modal/Modal';
import InvoiceReceipt from './InvoiceReceipt';
import config from '../../../config/config';
import { useLanguage } from '../../../i18n/LanguageContext';
import { useNotification } from '../../../context/NotificationContext';
import { useUser } from '../../../context/UserContext';
import { formatDateDDMMYY } from '../../../utils/dateUtils';

const METHOD_LABELS = { cash: 'Cash', bank: 'Bank Transfer', aba: 'ABA', acleda: 'ACLEDA', wing: 'Wing' };
const METHOD_ICONS = { cash: Wallet, bank: Building2, aba: CreditCard, acleda: CreditCard, wing: CreditCard };

const getInvoiceType = (inv) => {
  const hasRent = Number(inv.rent_amount) > 0;
  const hasUtility = Number(inv.utility_amount) > 0;
  if (hasRent && hasUtility) return { type: 'monthly', label: 'Monthly', color: 'blue', icon: Receipt };
  if (hasUtility && !hasRent) return { type: 'utility', label: 'Utility', color: 'amber', icon: Droplets };
  if (hasRent && !hasUtility) return { type: 'rent', label: 'Rent', color: 'emerald', icon: DollarSign };
  return { type: 'other', label: 'Other', color: 'slate', icon: Receipt };
};

const TYPE_COLORS = {
  blue: { bg: 'bg-blue-50 dark:bg-blue-900/20', text: 'text-blue-600 dark:text-blue-400', border: 'border-blue-200 dark:border-blue-800' },
  amber: { bg: 'bg-amber-50 dark:bg-amber-900/20', text: 'text-amber-600 dark:text-amber-400', border: 'border-amber-200 dark:border-amber-800' },
  emerald: { bg: 'bg-emerald-50 dark:bg-emerald-900/20', text: 'text-emerald-600 dark:text-emerald-400', border: 'border-emerald-200 dark:border-emerald-800' },
  slate: { bg: 'bg-slate-50 dark:bg-slate-900/20', text: 'text-slate-600 dark:text-slate-400', border: 'border-slate-200 dark:border-slate-700' }
};

export default function Invoices() {
  const { t, language } = useLanguage();
  const { notify } = useNotification();
  const { hasPermission } = useUser();
  const [list, setList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [payItem, setPayItem] = useState(null);
  const [payLoading, setPayLoading] = useState(false);
  const [viewSlip, setViewSlip] = useState(null);
  const [utilityModalOpen, setUtilityModalOpen] = useState(false);
  const [rooms, setRooms] = useState([]);
  const [utilityMonth, setUtilityMonth] = useState(new Date().getMonth() + 1);
  const [utilityYear, setUtilityYear] = useState(new Date().getFullYear());
  const [utilityRates, setUtilityRates] = useState({ water: 0, electricity: 0 });
  const [utilityReadings, setUtilityReadings] = useState({});
  const [savingUtility, setSavingUtility] = useState(false);
  const [selectedRoomIds, setSelectedRoomIds] = useState([]);
  const [addRoomId, setAddRoomId] = useState('');
  const [utilityError, setUtilityError] = useState('');
  const [downloadInvoice, setDownloadInvoice] = useState(null);
  const [editInvoice, setEditInvoice] = useState(null);
  const [editForm, setEditForm] = useState({ rent_amount: 0, utility_amount: 0, total_amount: 0 });
  const [editLoading, setEditLoading] = useState(false);

  const fetchData = async () => {
    try {
      setLoading(true);
      const res = await fetch(`${config.API_BASE_URL}/invoices`, {
        headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
      });
      const data = await res.json();
      if (res.ok) setList(data.list || []);
      else {
        console.error(data.message);
        notify((data.message || 'Failed to load invoices'), 'error');
      }
    } catch (err) {
      console.error(err);
      notify('Failed to sync invoices', 'error');
    }
    finally { setLoading(false); }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const openUtilityModal = async () => {
    try {
      setUtilityError('');

      if (!hasPermission('Invoice.Create')) {
        notify(t('NoPermission') || 'You do not have permission to manage utilities', 'error');
        return;
      }

      const roomListRes = await fetch(`${config.API_BASE_URL}/rooms`, {
        headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
      });
      if (!roomListRes.ok) throw new Error('Failed to load rooms');
      const roomData = await roomListRes.json();
      const roomList = roomData.list || [];
      setRooms(roomList);

      const ratesRes = await fetch(`${config.API_BASE_URL}/utilities/rates`, {
        headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
      });
      if (!ratesRes.ok) throw new Error('Failed to load utility rates');
      const ratesData = await ratesRes.json();
      const rateMap = {};
      (ratesData.rates || []).forEach(r => { rateMap[r.type] = parseFloat(r.price_per_unit); });
      setUtilityRates({ water: rateMap.water || 0, electricity: rateMap.electricity || 0 });

      const existingRes = await fetch(`${config.API_BASE_URL}/utilities?month=${utilityMonth}&year=${utilityYear}`, {
        headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
      });
      if (!existingRes.ok) throw new Error('Failed to load existing utilities');
      const existingData = await existingRes.json();
      const existing = existingData.list || [];

      // Build initial readings: zeros for all rooms, then overwrite with existing data
      const readings = {};
      roomList.forEach(r => {
        readings[r.id] = { water_previous: 0, water_current: 0, electricity_previous: 0, electricity_current: 0 };
      });
      existing.forEach(item => {
        readings[item.room_id] = {
          water_previous: parseFloat(item.water_previous) || 0,
          water_current: parseFloat(item.water_current) || 0,
          electricity_previous: parseFloat(item.electricity_previous) || 0,
          electricity_current: parseFloat(item.electricity_current) || 0
        };
      });

      setUtilityReadings(readings);
      setSelectedRoomIds(existing.map(c => c.room_id));
      setAddRoomId('');
      setUtilityModalOpen(true);
    } catch (err) {
      console.error(err);
      notify(err.message || 'Failed to load utility data', 'error');
    }
  };

  const handleAddRoom = () => {
    const roomId = parseInt(addRoomId);
    if (!roomId || selectedRoomIds.includes(roomId)) return;
    setSelectedRoomIds(prev => [...prev, roomId]);
    if (!utilityReadings[roomId]) {
      setUtilityReadings(prev => ({
        ...prev,
        [roomId]: { water_previous: 0, water_current: 0, electricity_previous: 0, electricity_current: 0 }
      }));
    }
    setAddRoomId('');
  };

  const handleRemoveRoom = (roomId) => {
    setSelectedRoomIds(prev => prev.filter(id => id !== roomId));
  };

  const handleReadingChange = (roomId, field, value) => {
    setUtilityReadings(prev => ({
      ...prev,
      [roomId]: { ...prev[roomId], [field]: value === '' ? '' : parseFloat(value) || 0 }
    }));
  };

  const handleRateChange = (type, value) => {
    setUtilityRates(prev => ({ ...prev, [type]: parseFloat(value) || 0 }));
  };

  const handlePeriodChange = async (month, year) => {
    setUtilityMonth(month);
    setUtilityYear(year);
    try {
      const res = await fetch(`${config.API_BASE_URL}/utilities?month=${month}&year=${year}`, {
        headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
      });
      const data = await res.json();
      if (res.ok) {
        const existing = data.list || [];
        setSelectedRoomIds(prev => {
          const merged = new Set([...prev, ...existing.map(c => c.room_id)]);
          return [...merged];
        });
        const map = {};
        existing.forEach(item => {
          map[item.room_id] = {
            water_previous: parseFloat(item.water_previous) || 0,
            water_current: parseFloat(item.water_current) || 0,
            electricity_previous: parseFloat(item.electricity_previous) || 0,
            electricity_current: parseFloat(item.electricity_current) || 0
          };
        });
        setUtilityReadings(prev => ({ ...prev, ...map }));
      } else {
        notify((data.message || 'Failed to load utilities'), 'error');
      }
    } catch (err) {
      console.error(err);
      notify('Failed to load utilities for the selected period', 'error');
    }
  };

  const calcRoomTotal = (roomId) => {
    const r = utilityReadings[roomId] || {};
    const waterDiff = (parseFloat(r.water_current) || 0) - (parseFloat(r.water_previous) || 0);
    const elecDiff = (parseFloat(r.electricity_current) || 0) - (parseFloat(r.electricity_previous) || 0);
    const waterUsage = waterDiff >= 0 ? waterDiff : (parseFloat(r.water_current) || 0);
    const elecUsage = elecDiff >= 0 ? elecDiff : (parseFloat(r.electricity_current) || 0);
    return (waterUsage * utilityRates.water + elecUsage * utilityRates.electricity).toFixed(2);
  };

  const handleSaveUtility = async () => {
    try {
      setUtilityError('');

      if (!hasPermission('Invoice.Create')) {
        notify(t('NoPermission') || 'You do not have permission to manage utilities', 'error');
        return;
      }

      if (selectedRoomIds.length === 0) {
        setUtilityError(t('NoRoomsSelected') || 'Please select at least one room');
        return;
      }

      // Validate that all rooms have readings
      for (const roomId of selectedRoomIds) {
        const r = utilityReadings[roomId];
        if (!r || r.water_current === '' || r.electricity_current === '') {
          setUtilityError(`Room readings are incomplete. Please fill all fields.`);
          return;
        }
      }

      setSavingUtility(true);

      // First save rates
      const ratesRes = await fetch(`${config.API_BASE_URL}/utilities/rates`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${localStorage.getItem('token')}` },
        body: JSON.stringify({
          rates: [
            { type: 'water', price_per_unit: utilityRates.water },
            { type: 'electricity', price_per_unit: utilityRates.electricity }
          ]
        })
      });

      if (!ratesRes.ok) {
        const err = await ratesRes.json();
        throw new Error(err.message || 'Failed to save utility rates');
      }

      // Then save readings
      const items = selectedRoomIds.map(roomId => {
        const r = utilityReadings[roomId] || {};
        return {
          room_id: roomId,
          month: utilityMonth,
          year: utilityYear,
          water_previous: r.water_previous || 0,
          water_current: r.water_current || 0,
          electricity_previous: r.electricity_previous || 0,
          electricity_current: r.electricity_current || 0
        };
      });

      const res = await fetch(`${config.API_BASE_URL}/utilities/bulk`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${localStorage.getItem('token')}` },
        body: JSON.stringify({ items })
      });

      const data = await res.json();

      if (res.ok) {
        notify(data.message || t('UtilitiesSaved') || 'Utilities saved successfully', 'success');
        setUtilityModalOpen(false);
        fetchData();
      } else {
        throw new Error(data.message || 'Error saving utilities');
      }
    } catch (err) {
      console.error(err);
      const errorMsg = err.message || t('ConnectionFailed');
      setUtilityError(errorMsg);
      notify(errorMsg, 'error');
    } finally {
      setSavingUtility(false);
    }
  };

  const handleMarkPaid = async () => {
    console.log('Record Payment button clicked:', payItem);
    if (!payItem) return;

    if (!hasPermission('Payment.Create')) {
      notify(t('NoPermission') || 'You do not have permission to record payments', 'error');
      return;
    }

    try {
      setPayLoading(true);
      const res = await fetch(`${config.API_BASE_URL}/payments`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({
          invoice_id: payItem.id,
          room_id: payItem.room_id,
          tenant_id: payItem.tenant_id,
          amount: payItem.total_amount,
          payment_type: 'rent',
          method: 'cash',
          note: 'Marked paid by admin',
          payment_date: new Date().toISOString().split('T')[0]
        })
      });

      const data = await res.json();

      if (res.ok) {
        fetchData();
        notify(data.message || t('PaymentRecorded') || 'Payment recorded successfully', 'success');
        setPayItem(null);
      } else {
        notify(data.message || 'Error recording payment', 'error');
      }
    } catch (err) {
      console.error(err);
      notify(t('ConnectionFailedMessage'), 'error');
    } finally {
      setPayLoading(false);
    }
  };

  const handleDownloadInvoice = (inv) => {
    console.log('Download button clicked:', inv);
    setDownloadInvoice(inv);
  };

  const openEditInvoice = (inv) => {
    console.log('Edit button clicked:', inv);
    setEditInvoice(inv);
    const rent = Number(inv.rent_amount) || 0;
    const util = Number(inv.utility_amount) || 0;
    setEditForm({
      rent_amount: rent,
      utility_amount: util,
      total_amount: rent + util
    });
  };

  const handleUpdateInvoice = async () => {
    if (!editInvoice) return;
    try {
      setEditLoading(true);
      const res = await fetch(`${config.API_BASE_URL}/invoices/${editInvoice.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify(editForm)
      });
      const data = await res.json();
      if (res.ok) {
        notify(data.message || t('InvoiceUpdated'), 'success');
        setEditInvoice(null);
        fetchData();
      } else {
        notify(data.message || t('FailedToUpdate'), 'error');
      }
    } catch (err) {
      console.error(err);
      notify(t('ConnectionFailed'), 'error');
    } finally {
      setEditLoading(false);
    }
  };

  const handleEditFormChange = (field, value) => {
    const rent = field === 'rent_amount' ? Number(value) : Number(editForm.rent_amount);
    const util = field === 'utility_amount' ? Number(value) : Number(editForm.utility_amount);
    setEditForm({
      ...editForm,
      [field]: value,
      total_amount: (rent + util).toFixed(2)
    });
  };

  const filteredList = list.filter(i =>
    i.tenant_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    i.room_number?.toString().includes(searchTerm)
  );

  const totalUnpaid = filteredList.filter(i => i.status === 'unpaid').reduce((acc, i) => acc + Number(i.total_amount), 0);

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-10">
      {/* Stats Header */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-white dark:bg-slate-800 p-6 rounded-[2rem] border border-slate-100 dark:border-slate-700 shadow-sm flex items-center gap-5 transition-all">
          <div className="w-14 h-14 bg-blue-50 dark:bg-blue-900/20 rounded-2xl flex items-center justify-center text-blue-600">
            <Receipt size={28} />
          </div>
          <div>
            <div className="text-[11px] font-black text-slate-400 uppercase tracking-widest leading-none mb-1.5">{t('TotalReceivables')}</div>
            <div className="text-2xl font-black text-slate-800 dark:text-white">${totalUnpaid.toLocaleString()}</div>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-800 p-6 rounded-[2rem] border border-slate-100 dark:border-slate-700 shadow-sm flex items-center gap-5 transition-all">
          <div className="w-14 h-14 bg-emerald-50 dark:bg-emerald-900/20 rounded-2xl flex items-center justify-center text-emerald-600">
            <DollarSign size={28} />
          </div>
          <div>
            <div className="text-[11px] font-black text-slate-400 uppercase tracking-widest leading-none mb-1.5">{t('CollectionRate')}</div>
            <div className="text-2xl font-black text-slate-800 dark:text-white">92.4%</div>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-800 p-6 rounded-[2rem] border border-slate-100 dark:border-slate-700 shadow-sm flex items-center gap-5 transition-all">
          <div className="w-14 h-14 bg-amber-50 dark:bg-amber-900/20 rounded-2xl flex items-center justify-center text-amber-600">
            <Clock size={28} />
          </div>
          <div>
            <div className="text-[11px] font-black text-slate-400 uppercase tracking-widest leading-none mb-1.5">{t('PendingReview')}</div>
            <div className="text-2xl font-black text-slate-800 dark:text-white">{filteredList.filter(i => i.status === 'unpaid').length}</div>
          </div>
        </div>
      </div>

      <div className="bg-white dark:bg-slate-800 rounded-[2.5rem] shadow-sm border border-slate-100 dark:border-slate-700 p-8 transition-colors">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-10">
          <div>
            <h2 className="text-2xl font-black text-slate-800 dark:text-white flex items-center gap-3 tracking-tight">
              {t('BillingStatements')}
            </h2>
            <p className="text-slate-500 dark:text-slate-400 text-sm mt-1 font-bold uppercase tracking-widest text-xs">{t('InvoicesSubtitle') || 'Monthly rent & utility cycle'}</p>
          </div>
          <div className="flex items-center gap-3">
            <div className="relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
              <input
                type="text"
                placeholder={t('SearchPlaceholder')}
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
                className="pl-11 pr-4 py-3 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-2xl text-xs font-bold w-56 focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 outline-none transition-all dark:text-white"
              />
            </div>
            <button
              onClick={openUtilityModal}
              disabled={!hasPermission('Invoice.Create')}
              className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 disabled:bg-slate-300 dark:disabled:bg-slate-700 text-white disabled:text-slate-400 text-xs font-black px-5 py-3 rounded-2xl transition-all shadow-xl shadow-blue-600/20 active:scale-95"
              title={!hasPermission('Invoice.Create') ? t('NoPermission') : t('ManageUtilityReadings')}
            >
              <Droplets size={14} /> {t('Utilities') || 'Utilities'}
            </button>
            <button className="flex items-center gap-2 bg-slate-900 text-white text-xs font-black px-5 py-3 rounded-2xl transition-all shadow-xl shadow-black/10 active:scale-95">
              <Filter size={14} /> {t('Filter') || 'Filter'}
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-slate-400 dark:text-slate-500 text-left uppercase tracking-widest text-[9px] font-black border-b border-slate-50 dark:border-slate-700/50">
                <th className="pb-4 px-4">{t('StatementNumber')}</th>
                <th className="pb-4 pr-4">{t('RecipientParty')}</th>
                <th className="pb-4 pr-4 text-center">{t('Cycle') || 'Cycle'}</th>
                <th className="pb-4 pr-4 text-right">{t('Amount')}</th>
                <th className="pb-4 pr-4 text-right">{t('Utilities') || 'Utilities'}</th>
                <th className="pb-4 pr-4 text-right font-black text-slate-800 dark:text-slate-200">{t('FinalTotal')}</th>
                <th className="pb-4 pr-4">{t('Status')}</th>
                <th className="pb-4 text-right">{t('Actions')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50 dark:divide-slate-700/30">
              {loading ? (
                <tr><td colSpan="8" className="py-20 text-center text-slate-400 font-black italic tracking-tighter">{t('Loading')}</td></tr>
              ) : filteredList.length === 0 ? (
                <tr><td colSpan="8" className="py-20 text-center text-slate-400 font-black italic tracking-tighter">{t('NoData')}</td></tr>
              ) : filteredList.map(inv => (
                <tr key={inv.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-700/20 transition-all group">
                  <td className="py-6 px-4">
                    <div className="flex items-center gap-3">
                      <span className="font-mono text-[10px] font-black text-slate-400 bg-slate-100 dark:bg-slate-900 px-2 py-1 rounded-lg">INV-{inv.id.toString().padStart(5, '0')}</span>
                      {(() => {
                        const invType = getInvoiceType(inv);
                        const colors = TYPE_COLORS[invType.color];
                        const IconComponent = invType.icon;
                        return (
                          <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[9px] font-black uppercase tracking-wider ${colors.bg} ${colors.text}`}>
                            <IconComponent size={10} /> {invType.label}
                          </span>
                        );
                      })()}
                    </div>
                  </td>
                  <td className="py-6 pr-4">
                    <div className="font-black text-slate-800 dark:text-slate-200 text-base">{inv.tenant_name}</div>
                    <div className="text-[10px] font-black text-blue-600 uppercase tracking-tighter">RM {inv.room_number} • {inv.building_name}</div>
                  </td>
                  <td className="py-6 pr-4 text-center">
                    <div className="inline-flex flex-col items-center bg-slate-50 dark:bg-slate-900 px-3 py-1.5 rounded-xl border border-slate-100 dark:border-slate-800">
                      <span className="text-[10px] font-black text-slate-400 leading-none">MONTH</span>
                      <span className="text-base font-black text-slate-800 dark:text-slate-200 tracking-tighter">{inv.month}/{inv.year.toString().slice(-2)}</span>
                      {inv.status === 'paid' && inv.payment_date && (
                        <span className="text-[9px] font-bold text-emerald-500 mt-0.5">{formatDateDDMMYY(inv.payment_date, language)}</span>
                      )}
                    </div>
                  </td>
                  <td className="py-6 pr-4 text-right font-bold text-slate-500 dark:text-slate-400">${inv.room_rent_price || inv.rent_amount}</td>
                  <td className="py-6 pr-4 text-right">
                    <div className="font-bold text-slate-800 dark:text-slate-200">${Number(inv.utility_amount || 0).toFixed(2)}</div>
                    {inv.water_previous != null && (
                      <div className="flex flex-col items-end gap-0.5 mt-1">
                        <div className="text-[9px] font-bold text-blue-500 flex items-center gap-1">
                          <Droplets size={9} /> {Number(inv.water_previous).toFixed(1)}→{Number(inv.water_current).toFixed(1)} = ${Number(inv.water_total || 0).toFixed(2)}
                        </div>
                        <div className="text-[9px] font-bold text-amber-500 flex items-center gap-1">
                          <Zap size={9} /> {Number(inv.electricity_previous).toFixed(1)}→{Number(inv.electricity_current).toFixed(1)} = ${Number(inv.electricity_total || 0).toFixed(2)}
                        </div>
                      </div>
                    )}
                  </td>
                  <td className="py-6 pr-4 text-right">
                    <div className="font-black text-slate-800 dark:text-slate-200 text-lg tracking-tighter">${inv.total_amount}</div>
                  </td>
                  <td className="py-6 pr-4"><StatusBadge status={inv.status} /></td>
                  <td className="py-6 text-right">
                    {inv.status === 'unpaid' && hasPermission('Payment.Create') && (
                      <button
                        onClick={() => setPayItem(inv)}
                        className="p-2.5 bg-emerald-50 dark:bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 rounded-2xl hover:bg-emerald-100 dark:hover:bg-emerald-500/20 transition-all shadow-sm active:scale-90"
                        title={t('RecordPayment')}
                      >
                        <CheckCircle2 size={20} />
                      </button>
                    )}
                    {inv.status === 'paid' && inv.payment_id && (
                      <div className="flex items-center gap-1 justify-end">
                        <span className="text-[10px] font-bold text-slate-400 bg-slate-50 dark:bg-slate-900 px-2 py-1 rounded-lg">
                          {METHOD_LABELS[inv.payment_method] || inv.payment_method}
                        </span>
                        {inv.slip_url && (
                          <button
                            onClick={() => setViewSlip(`${config.IMAGE_BASE_URL}/${inv.slip_url}`)}
                            className="p-2 bg-blue-50 dark:bg-blue-500/10 text-blue-600 dark:text-blue-400 rounded-xl hover:bg-blue-100 dark:hover:bg-blue-500/20 transition-all"
                            title={t('ViewPaymentSlip')}
                          >
                            <Eye size={16} />
                          </button>
                        )}
                      </div>
                    )}
                    <div className="flex items-center gap-1 justify-end mt-2">
                      {hasPermission('Invoice.Update') && (
                        <button
                          onClick={() => openEditInvoice(inv)}
                          className="p-2 bg-amber-50 dark:bg-amber-500/10 text-amber-600 dark:text-amber-400 rounded-xl hover:bg-amber-100 dark:hover:bg-amber-500/20 transition-all"
                          title={t('EditInvoice')}
                        >
                          <FileText size={16} />
                        </button>
                      )}
                      <button
                        onClick={() => handleDownloadInvoice(inv)}
                        className="p-2 bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 rounded-xl hover:bg-slate-200 dark:hover:bg-slate-600 transition-all"
                        title={t('DownloadInvoice')}
                      >
                        <Download size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Payment Confirmation Modal */}
      <Modal
        isOpen={!!payItem}
        onClose={() => setPayItem(null)}
        title={t('RecordPaymentTitle')}
      >
        <div className="text-center p-2">
          <div className="w-20 h-20 rounded-full bg-emerald-50 dark:bg-emerald-900/30 flex items-center justify-center mx-auto mb-6 text-emerald-600 dark:text-emerald-400 border-4 border-white dark:border-slate-800 shadow-xl">
            <CheckCircle2 size={40} />
          </div>
          <h3 className="text-xl font-black text-slate-800 dark:text-white mb-2">{t('RecordPaymentTitle')}</h3>
          <p className="text-sm text-slate-500 dark:text-slate-400 mb-8 leading-relaxed max-w-[280px] mx-auto font-medium">
            {t('RecordPaymentConfirm')} <span className="text-emerald-600 dark:text-emerald-400 font-black">${payItem?.total_amount}</span>
          </p>
          <div className="flex gap-3">
            <button
              onClick={() => setPayItem(null)}
              disabled={payLoading}
              className="flex-1 py-4 bg-slate-100 dark:bg-slate-900 hover:bg-slate-200 dark:hover:bg-slate-800 disabled:bg-slate-300 dark:disabled:bg-slate-700 text-slate-600 dark:text-slate-300 disabled:text-slate-400 font-bold rounded-2xl transition-all"
            >
              {t('Cancel')}
            </button>
            <button
              onClick={handleMarkPaid}
              disabled={payLoading}
              className="flex-[1.5] py-4 bg-emerald-600 hover:bg-emerald-700 disabled:bg-emerald-400 text-white disabled:text-emerald-100 font-black rounded-2xl shadow-xl shadow-emerald-600/20 active:scale-95 transition-all"
            >
              {payLoading ? (t('Processing') || 'Processing...') : (t('Confirm') || 'Confirm Payment')}
            </button>
          </div>
        </div>
      </Modal>

      {/* View Slip Modal */}
      <Modal isOpen={!!viewSlip} onClose={() => setViewSlip(null)} title={t('PaymentSlip')} size="max-w-lg">
        <div className="p-4">
          {viewSlip && (
            <img src={viewSlip} alt="Payment Slip" className="w-full rounded-xl border border-slate-200 dark:border-slate-700" />
          )}
        </div>
      </Modal>

      {/* Edit Invoice Modal */}
      <Modal isOpen={!!editInvoice} onClose={() => setEditInvoice(null)} title={t('EditInvoice')} size="max-w-4xl">
        <div className="space-y-8 px-1">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* Breakout Column */}
            <div className="space-y-6">
               <label className="text-[11px] font-black uppercase text-slate-400 tracking-widest ml-1 flex items-center gap-2">
                <Receipt size={12} className="text-blue-500" /> Revenue Split
              </label>

              <div className="space-y-4">
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">{t('MonthlyRent')}</label>
                  <div className="relative group">
                    <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-emerald-500 transition-colors">
                      <Wallet size={18} />
                    </div>
                    <input
                      type="number"
                      step="0.01"
                      value={editForm.rent_amount}
                      onChange={e => handleEditFormChange('rent_amount', e.target.value)}
                      className="w-full pl-12 pr-4 py-3.5 bg-slate-50/50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700 rounded-2xl text-sm font-black text-slate-800 dark:text-white outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 transition-all font-black"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">{t('Utilities')}</label>
                  <div className="relative group">
                    <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-amber-500 transition-colors">
                      <Droplets size={18} />
                    </div>
                    <input
                      type="number"
                      step="0.01"
                      value={editForm.utility_amount}
                      onChange={e => handleEditFormChange('utility_amount', e.target.value)}
                      className="w-full pl-12 pr-4 py-3.5 bg-slate-50/50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700 rounded-2xl text-sm font-black text-slate-800 dark:text-white outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 transition-all font-black"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Final Total Column */}
            <div className="space-y-6">
              <label className="text-[11px] font-black uppercase text-slate-400 tracking-widest ml-1 flex items-center gap-2">
                <ShieldAlert size={12} className="text-blue-500" /> Summary Preview
              </label>

              <div className="h-full flex flex-col justify-between py-2">
                <div className="bg-slate-50 dark:bg-slate-900/50 rounded-3xl p-6 border border-slate-100 dark:border-slate-800 flex flex-col items-center justify-center text-center">
                  <div className="w-16 h-16 bg-blue-600 rounded-2xl flex items-center justify-center text-white mb-4 shadow-xl shadow-blue-600/20">
                     <DollarSign size={32} />
                  </div>
                  <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">{t('FinalTotal')}</div>
                  <div className="text-4xl font-black text-slate-800 dark:text-white tracking-tighter">${Number(editForm.total_amount).toLocaleString(undefined, { minimumFractionDigits: 2 })}</div>
                </div>
              </div>
            </div>
          </div>

          <div className="flex gap-4 pt-6 border-t border-slate-100 dark:border-slate-700">
            <button
              onClick={() => setEditInvoice(null)}
              disabled={editLoading}
              className="flex-1 py-4 bg-slate-50 dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 font-black rounded-[2rem] transition-all"
            >
              {t('Cancel')}
            </button>
            <button
              onClick={handleUpdateInvoice}
              disabled={editLoading}
              className="flex-[2] py-4 bg-blue-600 hover:bg-blue-700 text-white font-black uppercase tracking-widest rounded-[2rem] shadow-xl shadow-blue-600/20 active:scale-95 transition-all"
            >
              {editLoading ? t('Saving') : t('UpdateStatement') || 'Update Statement'}
            </button>
          </div>
        </div>
      </Modal>

      {/* Download Invoice Modal */}
      <Modal isOpen={!!downloadInvoice} onClose={() => setDownloadInvoice(null)} title={t('DownloadInvoice')} size="max-w-2xl">
        <InvoiceReceipt
          invoice={downloadInvoice}
          onClose={() => setDownloadInvoice(null)}
          onPrint={() => {
            const element = document.getElementById('invoice-print');
            const printWindow = window.open('', '', 'height=800,width=1000');
            const styles = `
              <style>
                * { margin: 0; padding: 0; box-sizing: border-box; }
                body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; padding: 20px; background: white; }
                .dark-to-light * { background: white !important; color: black !important; border-color: #ccc !important; }
              </style>
            `;
            printWindow.document.write(styles + element.outerHTML);
            printWindow.document.close();
            setTimeout(() => {
              printWindow.print();
              printWindow.close();
            }, 250);
          }}
        />
      </Modal>

      {/* Utility Costs Modal */}
      <Modal isOpen={utilityModalOpen} onClose={() => setUtilityModalOpen(false)} title={t('Utilities') || 'Utilities'} size="max-w-5xl">
        <div className="space-y-8 px-1">
          {utilityError && (
             <div className="bg-rose-50 dark:bg-rose-900/20 border-2 border-rose-100 dark:border-rose-800 rounded-2xl p-4 flex items-center gap-3 animate-pulse">
                <ShieldAlert className="text-rose-600 flex-shrink-0" size={20} />
                <p className="text-sm font-black text-rose-800 dark:text-rose-300 uppercase tracking-tight">{utilityError}</p>
             </div>
          )}

          {/* Header Controls */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 bg-slate-50 dark:bg-slate-900/80 p-8 rounded-[2.5rem] border border-slate-100 dark:border-slate-800">
            {/* Period Selection */}
            <div className="space-y-3">
               <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1 flex items-center gap-2">
                 <CalendarDays size={12} /> Statement Period
               </label>
               <div className="flex items-center gap-2">
                  <select
                    value={utilityMonth}
                    onChange={e => handlePeriodChange(parseInt(e.target.value), utilityYear)}
                    className="flex-1 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl px-4 py-3 text-sm font-black text-slate-800 dark:text-white outline-none focus:ring-4 focus:ring-blue-500/10 appearance-none cursor-pointer"
                  >
                    {Array.from({ length: 12 }, (_, i) => (
                      <option key={i + 1} value={i + 1}>{new Date(2000, i).toLocaleString('en', { month: 'long' })}</option>
                    ))}
                  </select>
                  <select
                    value={utilityYear}
                    onChange={e => handlePeriodChange(utilityMonth, parseInt(e.target.value))}
                    className="w-28 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl px-4 py-3 text-sm font-black text-slate-800 dark:text-white outline-none focus:ring-4 focus:ring-blue-500/10 appearance-none cursor-pointer"
                  >
                    {Array.from({ length: 5 }, (_, i) => {
                      const y = new Date().getFullYear() - 2 + i;
                      return <option key={y} value={y}>{y}</option>;
                    })}
                  </select>
               </div>
            </div>

            {/* Rate Configuration */}
            <div className="space-y-3">
               <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1 flex items-center gap-2">
                 <CreditCard size={12} /> Unit Rates ($)
               </label>
               <div className="flex items-center gap-2">
                  <div className="relative flex-1 group">
                    <div className="absolute left-4 top-1/2 -translate-y-1/2 text-blue-500">
                      <Droplets size={16} />
                    </div>
                    <input
                      type="number" min="0" step="0.01"
                      value={utilityRates.water}
                      onChange={e => handleRateChange('water', e.target.value)}
                      className="w-full pl-10 pr-3 py-3 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl text-sm font-black text-slate-800 dark:text-white outline-none focus:ring-4 focus:ring-blue-500/10"
                    />
                  </div>
                  <div className="relative flex-1 group">
                    <div className="absolute left-4 top-1/2 -translate-y-1/2 text-amber-500">
                      <Zap size={16} />
                    </div>
                    <input
                      type="number" min="0" step="0.01"
                      value={utilityRates.electricity}
                      onChange={e => handleRateChange('electricity', e.target.value)}
                      className="w-full pl-10 pr-3 py-3 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl text-sm font-black text-slate-800 dark:text-white outline-none focus:ring-4 focus:ring-amber-500/10"
                    />
                  </div>
               </div>
            </div>

            {/* Selection Addition */}
            <div className="space-y-3">
               <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1 flex items-center gap-2">
                 <Plus size={12} /> Active Scope
               </label>
               <div className="flex items-center gap-2">
                  <select
                    value={addRoomId}
                    onChange={e => setAddRoomId(e.target.value)}
                    className="flex-1 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl px-4 py-3 text-sm font-black text-slate-800 dark:text-white outline-none focus:ring-4 focus:ring-blue-500/10 appearance-none cursor-pointer"
                  >
                    <option value="">{t('SelectRoom') || 'Room...'}</option>
                    {rooms.filter(r => !selectedRoomIds.includes(r.id)).map(r => (
                      <option key={r.id} value={r.id}>{r.building_name} - RM {r.room_number}</option>
                    ))}
                  </select>
                  <button
                    onClick={handleAddRoom}
                    disabled={!addRoomId}
                    className="p-3 bg-blue-600 hover:bg-blue-700 disabled:bg-slate-300 text-white rounded-2xl transition-all shadow-xl shadow-blue-600/20 active:scale-95"
                  >
                    <Plus size={20} />
                  </button>
               </div>
            </div>
          </div>

          {/* Reading Comparison List */}
          <div className="max-h-[50vh] overflow-y-auto space-y-4 pr-2 scrollbar-premium">
            {selectedRoomIds.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-20 text-slate-300 dark:text-slate-700">
                <Droplets size={64} className="mb-4 opacity-20" />
                <p className="font-black uppercase tracking-[0.2em]">{t('NoRoomsSelected')}</p>
              </div>
            ) : (
              <Fragment>
                {selectedRoomIds.map(roomId => {
                  const room = rooms.find(r => r.id === roomId);
                  if (!room) return null;
                  const rd = utilityReadings[roomId] || {};
                  
                  return (
                    <div key={room.id} className="group bg-white dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800 rounded-[2rem] p-6 transition-all hover:bg-slate-50 dark:hover:bg-slate-800/80 hover:border-blue-500/30">
                      <div className="flex flex-col lg:flex-row lg:items-center gap-8">
                        {/* Room Label */}
                        <div className="w-full lg:w-48">
                          <div className="text-xl font-black text-slate-800 dark:text-white tracking-tighter leading-none mb-1">ROOM {room.room_number}</div>
                          <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{room.building_name}</div>
                          <button onClick={() => handleRemoveRoom(room.id)} className="mt-3 text-[9px] font-black text-rose-500 uppercase tracking-widest hover:underline flex items-center gap-1">
                            <X size={10} /> Remove Scope
                          </button>
                        </div>

                        {/* Readings Grid */}
                        <div className="flex-1 grid grid-cols-1 md:grid-cols-2 gap-8">
                          {/* Water Readings */}
                          <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-1.5">
                              <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1">Prev Water</label>
                              <input
                                type="number" step="0.1" value={rd.water_previous}
                                onChange={e => handleReadingChange(room.id, 'water_previous', e.target.value)}
                                className="w-full px-4 py-2.5 bg-slate-100 dark:bg-slate-900 border-none rounded-xl text-sm font-black text-slate-500"
                              />
                            </div>
                            <div className="space-y-1.5">
                              <label className="text-[9px] font-black text-blue-500 uppercase tracking-widest ml-1">Current Water</label>
                              <input
                                type="number" step="0.1" value={rd.water_current}
                                onChange={e => handleReadingChange(room.id, 'water_current', e.target.value)}
                                className="w-full px-4 py-2.5 bg-blue-50/50 dark:bg-blue-900/20 border-2 border-blue-100 dark:border-blue-800 rounded-xl text-sm font-black text-blue-700 dark:text-blue-400 outline-none focus:border-blue-500"
                              />
                            </div>
                          </div>

                          {/* Elec Readings */}
                          <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-1.5">
                               <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1">Prev Elec</label>
                               <input
                                type="number" step="0.1" value={rd.electricity_previous}
                                onChange={e => handleReadingChange(room.id, 'electricity_previous', e.target.value)}
                                className="w-full px-4 py-2.5 bg-slate-100 dark:bg-slate-900 border-none rounded-xl text-sm font-black text-slate-500"
                              />
                            </div>
                            <div className="space-y-1.5">
                               <label className="text-[9px] font-black text-amber-500 uppercase tracking-widest ml-1">Current Elec</label>
                               <input
                                type="number" step="0.1" value={rd.electricity_current}
                                onChange={e => handleReadingChange(room.id, 'electricity_current', e.target.value)}
                                className="w-full px-4 py-2.5 bg-amber-50/50 dark:bg-amber-900/20 border-2 border-amber-100 dark:border-amber-800 rounded-xl text-sm font-black text-amber-700 dark:text-amber-400 outline-none focus:border-amber-500"
                              />
                            </div>
                          </div>
                        </div>

                        {/* Summary Total */}
                        <div className="w-full lg:w-32 bg-slate-50 dark:bg-slate-900/50 p-4 rounded-2xl border border-slate-100 dark:border-slate-800 text-center lg:text-right">
                           <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Total Fee</div>
                           <div className="text-xl font-black text-slate-800 dark:text-white tracking-tighter">${calcRoomTotal(room.id)}</div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </Fragment>
            )}
          </div>

          {/* Action Footer */}
          <div className="flex gap-4 pt-6 border-t border-slate-100 dark:border-slate-700">
             <button
              onClick={() => setUtilityModalOpen(false)}
              disabled={savingUtility}
              className="flex-1 py-4 bg-slate-50 dark:bg-slate-900 hover:bg-slate-100 text-slate-500 font-black rounded-[2rem] transition-all"
            >
              {t('Cancel')}
            </button>
            <button
              onClick={handleSaveUtility}
              disabled={savingUtility}
              className="flex-[2] py-4 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-black uppercase tracking-widest rounded-[2rem] shadow-xl shadow-blue-600/20 active:scale-95 transition-all flex items-center justify-center gap-3"
            >
              {savingUtility ? (
                <>
                  <div className="w-5 h-5 border-4 border-white/30 border-t-white rounded-full animate-spin"></div>
                  <span>Generating Bills...</span>
                </>
              ) : (
                <>
                  <Save size={18} />
                  <span>Finalize & Issue Invoices</span>
                </>
              )}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
