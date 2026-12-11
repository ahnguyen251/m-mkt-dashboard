import { useState, useMemo, useRef } from 'react';
import initialData from './data/mktData.json';
import {
  PRODUCT_ORDER,
  PRODUCT_META,
  aggregateMonths,
  formatMonth,
} from './utils/formatters';
import { parseExcelFile } from './utils/excelParser';
import KpiCards from './components/KpiCards';
import FunnelSection from './components/FunnelSection';
import ProductComparison from './components/ProductComparison';
import TrendCharts from './components/TrendCharts';
import DauWauSection from './components/DauWauSection';
import CrossSellSection from './components/CrossSellSection';
import MonthlyDetailTable from './components/MonthlyDetailTable';
import {
  BarChart3,
  Calendar,
  Upload,
  Layers,
  ArrowLeft,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';

export default function App() {
  const [dataset, setDataset] = useState(initialData);
  const [selectedProduct, setSelectedProduct] = useState('Total'); // 'Total' | product key
  const [periodMode, setPeriodMode] = useState('all'); // 'all' | 'q1' | 'q2' | 'q3' | 'q4' | 'single'
  const [singleMonth, setSingleMonth] = useState(initialData.months[initialData.months.length - 1]);
  const [uploadStatus, setUploadStatus] = useState(null);
  const fileInputRef = useRef(null);

  const months = dataset.months;

  const selectedMonths = useMemo(() => {
    if (periodMode === 'all') return months;
    if (periodMode === 'single') return [singleMonth];
    // Quarters in 12-month window (Dec 2025 - Nov 2026)
    if (periodMode === 'q1') return months.slice(0, 3);
    if (periodMode === 'q2') return months.slice(3, 6);
    if (periodMode === 'q3') return months.slice(6, 9);
    if (periodMode === 'q4') return months.slice(9, 12);
    return months;
  }, [periodMode, singleMonth, months]);

  const activeSeries = useMemo(() => {
    return selectedProduct === 'Total'
      ? dataset.total
      : dataset.products[selectedProduct] || {};
  }, [dataset, selectedProduct]);

  const aggregated = useMemo(() => {
    return aggregateMonths(activeSeries, selectedMonths);
  }, [activeSeries, selectedMonths]);

  const ordersInfo = useMemo(() => {
    if (selectedProduct !== 'Total') return null;
    const set = new Set(selectedMonths);
    return dataset.ordersSummary
      .filter((o) => set.has(o.month))
      .reduce(
        (acc, o) => ({
          orders: acc.orders + (o.orders || 0),
          packages: acc.packages + (o.packages || 0),
        }),
        { orders: 0, packages: 0 }
      );
  }, [dataset.ordersSummary, selectedMonths, selectedProduct]);

  const periodLabel = useMemo(() => {
    if (selectedMonths.length === 1) return formatMonth(selectedMonths[0]);
    return `${formatMonth(selectedMonths[0])} – ${formatMonth(selectedMonths[selectedMonths.length - 1])} (${selectedMonths.length} tháng)`;
  }, [selectedMonths]);

  const handleFileUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const parsed = await parseExcelFile(file);
      setDataset((prev) => ({ ...parsed, crossSell: parsed.crossSell || prev.crossSell }));
      setSingleMonth(parsed.months[parsed.months.length - 1]);
      setUploadStatus({ type: 'ok', text: `Đã cập nhật từ "${file.name}"` });
    } catch (err) {
      setUploadStatus({ type: 'err', text: err.message || 'Lỗi đọc file Excel' });
    } finally {
      e.target.value = '';
    }
  };

  const currentMeta = PRODUCT_META[selectedProduct] || PRODUCT_META.Total;

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      {/* Top Header */}
      <header className="sticky top-0 z-30 bg-white/90 backdrop-blur border-b border-slate-200/80">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-3.5 flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-600 to-indigo-600 flex items-center justify-center text-white shadow-sm">
              <BarChart3 className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-lg font-extrabold text-slate-900 tracking-tight">
                MeeyLand MKT Funnel Dashboard
              </h1>
              <p className="text-xs text-slate-500">
                Báo cáo tổng quan & chi tiết phễu chuyển đổi theo sản phẩm · Kỳ dữ liệu: <b className="text-slate-700">{periodLabel}</b>
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {/* Period Filter */}
            <div className="flex items-center gap-1.5 bg-slate-100 rounded-xl p-1">
              <Calendar className="w-3.5 h-3.5 text-slate-500 ml-2" />
              {[
                { id: 'all', label: '12 tháng' },
                { id: 'q1', label: 'T12–T2' },
                { id: 'q2', label: 'T3–T5' },
                { id: 'q3', label: 'T6–T8' },
                { id: 'q4', label: 'T9–T11' },
                { id: 'single', label: 'Theo tháng' },
              ].map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setPeriodMode(p.id)}
                  className={`px-2.5 py-1 text-xs font-semibold rounded-lg transition ${
                    periodMode === p.id
                      ? 'bg-white text-blue-700 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {p.label}
                </button>
              ))}
            </div>

            {periodMode === 'single' && (
              <select
                value={singleMonth}
                onChange={(e) => setSingleMonth(e.target.value)}
                className="text-xs font-semibold bg-white border border-slate-200 rounded-xl px-3 py-2 text-slate-800 shadow-xs focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                {months.map((m) => (
                  <option key={m} value={m}>
                    {formatMonth(m)}
                  </option>
                ))}
              </select>
            )}

            {/* Upload new Excel */}
            <input
              ref={fileInputRef}
              type="file"
              accept=".xlsx,.xls"
              onChange={handleFileUpload}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-xl border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 transition shadow-xs"
              title="Nạp file Excel mới để cập nhật số liệu"
            >
              <Upload className="w-3.5 h-3.5" />
              Cập nhật Excel
            </button>
          </div>
        </div>

        {/* Product Selector Tabs */}
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 border-t border-slate-100">
          <div className="flex items-center gap-1.5 overflow-x-auto py-2.5 no-scrollbar">
            <button
              type="button"
              onClick={() => {
                setSelectedProduct('Total');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition ${
                selectedProduct === 'Total'
                  ? 'bg-slate-900 text-white shadow-xs'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200/70 hover:text-slate-900'
              }`}
            >
              <Layers className="w-3.5 h-3.5" />
              Tổng quan (Tất cả)
            </button>

            <div className="h-4 w-px bg-slate-200 mx-1 shrink-0" />

            {PRODUCT_ORDER.map((prod) => {
              const active = selectedProduct === prod;
              const meta = PRODUCT_META[prod];
              return (
                <button
                  key={prod}
                  type="button"
                  onClick={() => {
                    setSelectedProduct(prod);
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition ${
                    active
                      ? 'bg-blue-600 text-white shadow-xs'
                      : 'bg-white border border-slate-200 text-slate-700 hover:border-slate-300 hover:bg-slate-50'
                  }`}
                >
                  <span
                    className="w-2 h-2 rounded-full shrink-0"
                    style={{ backgroundColor: active ? '#ffffff' : meta.color }}
                  />
                  {prod}
                </button>
              );
            })}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
        {uploadStatus && (
          <div
            className={`flex items-center justify-between px-4 py-2.5 rounded-xl text-xs font-medium border ${
              uploadStatus.type === 'ok'
                ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                : 'bg-rose-50 text-rose-800 border-rose-200'
            }`}
          >
            <div className="flex items-center gap-2">
              {uploadStatus.type === 'ok' ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              ) : (
                <AlertCircle className="w-4 h-4 text-rose-600" />
              )}
              <span>{uploadStatus.text}</span>
            </div>
            <button
              type="button"
              onClick={() => setUploadStatus(null)}
              className="underline opacity-75 hover:opacity-100"
            >
              Đóng
            </button>
          </div>
        )}

        {/* Active View Banner when drilled down */}
        {selectedProduct !== 'Total' && (
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white rounded-2xl border border-slate-200/80 px-5 py-3.5 shadow-xs">
            <div className="flex items-center gap-3">
              <span
                className="w-3.5 h-3.5 rounded-full shrink-0"
                style={{ backgroundColor: currentMeta.color }}
              />
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-base font-extrabold text-slate-900">{currentMeta.name}</h2>
                  <span className={`text-[11px] font-semibold px-2 py-0.5 rounded-md border ${currentMeta.badge}`}>
                    Chi tiết sản phẩm
                  </span>
                </div>
                <p className="text-xs text-slate-500">{currentMeta.description}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setSelectedProduct('Total')}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-600 hover:text-blue-700 self-start sm:self-auto"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Quay lại Tổng quan
            </button>
          </div>
        )}

        {/* 1. KPI Summary Cards */}
        <KpiCards data={aggregated} ordersInfo={ordersInfo} />

        {/* 2. Funnel Chart */}
        <FunnelSection
          data={aggregated}
          title={
            selectedProduct === 'Total'
              ? 'Biểu đồ Phễu Tổng hợp Toàn hệ sinh thái'
              : `Biểu đồ Phễu Sản phẩm — ${selectedProduct}`
          }
          subtitle={`Giai đoạn: ${periodLabel} · Tỷ lệ chuyển đổi từng bước từ Truy cập → MAU → Đăng ký → Trả tiền → Quay lại`}
        />

        {/* 3. Product Comparison Charts (Overview only) */}
        {selectedProduct === 'Total' && (
          <ProductComparison
            productsData={dataset.products}
            selectedMonths={selectedMonths}
            onSelectProduct={(p) => {
              setSelectedProduct(p);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            showCharts={true}
            showTable={false}
          />
        )}

        {/* 4. Monthly Trend Chart */}
        <TrendCharts
          seriesByMonth={activeSeries}
          months={selectedMonths}
          title={
            selectedProduct === 'Total'
              ? 'Xu hướng Phễu & Doanh thu toàn bộ sản phẩm'
              : `Xu hướng Phễu & Doanh thu — ${selectedProduct}`
          }
        />

        {/* 5. DAU / WAU Chart (for Total and supported products) */}
        <DauWauSection data={dataset} selectedProduct={selectedProduct} />

        {/* 6. Cross-sell Matrix & Returning Customers (Overview & Core products) */}
        {(selectedProduct === 'Total' || ['MLAND', 'MMAP', 'MCRM'].includes(selectedProduct)) && (
          <CrossSellSection crossSell={dataset.crossSell} selectedProduct={selectedProduct} />
        )}

        {/* 7. Product Summary Table (Overview only, placed after DAU/WAU & Cross-sell) */}
        {selectedProduct === 'Total' && (
          <ProductComparison
            productsData={dataset.products}
            selectedMonths={selectedMonths}
            onSelectProduct={(p) => {
              setSelectedProduct(p);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            showCharts={false}
            showTable={true}
          />
        )}

        {/* 8. Monthly Detail Table */}
        <MonthlyDetailTable
          seriesByMonth={activeSeries}
          months={months}
          selectedMonths={selectedMonths}
          productLabel={currentMeta.name}
        />
      </main>
    </div>
  );
}
