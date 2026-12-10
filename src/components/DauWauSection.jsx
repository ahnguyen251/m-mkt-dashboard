import { useMemo, useState } from 'react';
import EChartBox from './EChartBox';
import { PRODUCT_META, formatNumber } from '../utils/formatters';

const DAU_PRODUCTS = ['MMAP', 'MLAND', 'MCRM', 'MChat'];

export default function DauWauSection({ data, selectedProduct }) {
  const [granularity, setGranularity] = useState('dau'); // 'dau' | 'wau'

  const isTotal = selectedProduct === 'Total';
  const supportsProdDau = DAU_PRODUCTS.includes(selectedProduct);

  const stats = useMemo(() => {
    const arr =
      granularity === 'dau'
        ? isTotal
          ? data.dauTotal.map((d) => d.dau)
          : data.dauByProduct.map((d) => d[selectedProduct] || 0)
        : isTotal
          ? data.wauTotal.map((d) => d.wau)
          : data.wauByProduct.map((d) => d[selectedProduct] || 0);

    if (!arr.length) return { avg: 0, max: 0, latest: 0 };
    const sum = arr.reduce((a, b) => a + b, 0);
    return {
      avg: Math.round(sum / arr.length),
      max: Math.max(...arr),
      latest: arr[arr.length - 1],
    };
  }, [data, granularity, isTotal, selectedProduct]);

  const option = useMemo(() => {
    const isDaily = granularity === 'dau';
    const xData = isDaily
      ? (isTotal ? data.dauTotal : data.dauByProduct).map((d) => d.date)
      : (isTotal ? data.wauTotal : data.wauByProduct).map((d) => d.week);

    const series = [];
    if (isTotal) {
      series.push({
        name: isDaily ? 'DAU Toàn bộ' : 'WAU Toàn bộ',
        type: 'line',
        smooth: true,
        showSymbol: false,
        data: isDaily ? data.dauTotal.map((d) => d.dau) : data.wauTotal.map((d) => d.wau),
        itemStyle: { color: '#0f172a' },
        lineStyle: { width: 2.5 },
        areaStyle: { color: 'rgba(37, 99, 235, 0.08)' },
      });
      const prodRows = isDaily ? data.dauByProduct : data.wauByProduct;
      for (const p of DAU_PRODUCTS) {
        series.push({
          name: p,
          type: 'line',
          smooth: true,
          showSymbol: false,
          data: prodRows.map((d) => d[p] || 0),
          itemStyle: { color: PRODUCT_META[p].color },
          lineStyle: { width: 1.75 },
        });
      }
    } else if (supportsProdDau) {
      const prodRows = isDaily ? data.dauByProduct : data.wauByProduct;
      series.push({
        name: `${selectedProduct} (${isDaily ? 'DAU' : 'WAU'})`,
        type: 'line',
        smooth: true,
        showSymbol: false,
        data: prodRows.map((d) => d[selectedProduct] || 0),
        itemStyle: { color: PRODUCT_META[selectedProduct]?.color || '#2563eb' },
        lineStyle: { width: 2.5 },
        areaStyle: { color: 'rgba(37, 99, 235, 0.12)' },
      });
    }

    return {
      tooltip: {
        trigger: 'axis',
        backgroundColor: '#0f172a',
        textStyle: { color: '#f8fafc', fontSize: 12 },
      },
      legend: {
        top: 0,
        textStyle: { fontSize: 12, color: '#475569' },
      },
      grid: { top: 36, left: 16, right: 16, bottom: 52, containLabel: true },
      xAxis: {
        type: 'category',
        data: xData,
        axisLabel: { color: '#64748b', fontSize: 11 },
      },
      yAxis: {
        type: 'value',
        axisLabel: { color: '#64748b' },
        splitLine: { lineStyle: { color: '#f1f5f9' } },
      },
      dataZoom: [
        { type: 'inside', start: 0, end: 100 },
        { type: 'slider', height: 18, bottom: 8 },
      ],
      series,
    };
  }, [data, granularity, isTotal, selectedProduct, supportsProdDau]);

  if (!isTotal && !supportsProdDau) {
    return null;
  }

  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
        <div>
          <h3 className="text-base font-bold text-slate-900">
            Người dùng hoạt động ({granularity === 'dau' ? 'DAU — Theo ngày' : 'WAU — Theo tuần'})
          </h3>
          <p className="text-xs text-slate-500">
            Trung bình: <b className="text-slate-700">{formatNumber(stats.avg)}</b> · Đỉnh:{' '}
            <b className="text-slate-700">{formatNumber(stats.max)}</b> · Gần nhất:{' '}
            <b className="text-slate-700">{formatNumber(stats.latest)}</b>
          </p>
        </div>
        <div className="inline-flex rounded-lg bg-slate-100 p-0.5 self-start">
          <button
            type="button"
            onClick={() => setGranularity('dau')}
            className={`px-3 py-1 text-xs font-medium rounded-md transition ${
              granularity === 'dau' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            DAU (Ngày)
          </button>
          <button
            type="button"
            onClick={() => setGranularity('wau')}
            className={`px-3 py-1 text-xs font-medium rounded-md transition ${
              granularity === 'wau' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            WAU (Tuần)
          </button>
        </div>
      </div>
      <EChartBox option={option} className="w-full h-80" />
    </div>
  );
}
