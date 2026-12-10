import { useMemo, useState } from 'react';
import EChartBox from './EChartBox';
import { formatMonth, formatNumber, formatVND, formatCompact } from '../utils/formatters';

export default function TrendCharts({ seriesByMonth, months, title = 'Xu hướng theo tháng' }) {
  const [metricView, setMetricView] = useState('funnel'); // 'funnel' | 'revenue'

  const option = useMemo(() => {
    const labels = months.map(formatMonth);
    const visitors = months.map((m) => seriesByMonth[m]?.visitors || 0);
    const mau = months.map((m) => seriesByMonth[m]?.mau || 0);
    const registered = months.map((m) => seriesByMonth[m]?.registered || 0);
    const paying = months.map((m) => seriesByMonth[m]?.paying || 0);
    const returning = months.map((m) => seriesByMonth[m]?.returning || 0);
    const revenue = months.map((m) => seriesByMonth[m]?.revenue || 0);

    if (metricView === 'revenue') {
      return {
        tooltip: {
          trigger: 'axis',
          backgroundColor: '#0f172a',
          textStyle: { color: '#f8fafc', fontSize: 12 },
        },
        legend: {
          bottom: 0,
          textStyle: { fontSize: 12, color: '#475569' },
        },
        grid: { top: 24, left: 16, right: 16, bottom: 42, containLabel: true },
        xAxis: {
          type: 'category',
          data: labels,
          axisLabel: { color: '#475569', fontWeight: 500 },
        },
        yAxis: [
          {
            type: 'value',
            name: 'Doanh thu (VNĐ)',
            nameTextStyle: { color: '#94a3b8', fontSize: 11 },
            axisLabel: {
              color: '#64748b',
              formatter: (v) => formatVND(v, true),
            },
            splitLine: { lineStyle: { color: '#f1f5f9' } },
          },
          {
            type: 'value',
            name: 'Khách hàng',
            nameTextStyle: { color: '#94a3b8', fontSize: 11 },
            axisLabel: { color: '#64748b' },
            splitLine: { show: false },
          },
        ],
        series: [
          {
            name: 'Doanh thu',
            type: 'bar',
            yAxisIndex: 0,
            data: revenue,
            itemStyle: { color: '#3b82f6', borderRadius: [6, 6, 0, 0] },
            tooltip: { valueFormatter: (v) => formatVND(v) },
          },
          {
            name: 'KH trả tiền',
            type: 'line',
            yAxisIndex: 1,
            smooth: true,
            symbolSize: 7,
            data: paying,
            itemStyle: { color: '#f59e0b' },
            lineStyle: { width: 2.5 },
          },
          {
            name: 'KH quay lại',
            type: 'line',
            yAxisIndex: 1,
            smooth: true,
            symbolSize: 7,
            data: returning,
            itemStyle: { color: '#10b981' },
            lineStyle: { width: 2.5 },
          },
        ],
      };
    }

    return {
      tooltip: {
        trigger: 'axis',
        backgroundColor: '#0f172a',
        textStyle: { color: '#f8fafc', fontSize: 12 },
      },
      legend: {
        bottom: 0,
        textStyle: { fontSize: 12, color: '#475569' },
      },
      grid: { top: 24, left: 16, right: 16, bottom: 42, containLabel: true },
      xAxis: {
        type: 'category',
        data: labels,
        axisLabel: { color: '#475569', fontWeight: 500 },
      },
      yAxis: [
        {
          type: 'value',
          name: 'Truy cập',
          nameTextStyle: { color: '#94a3b8', fontSize: 11 },
          axisLabel: { color: '#64748b', formatter: (v) => formatCompact(v) },
          splitLine: { lineStyle: { color: '#f1f5f9' } },
        },
        {
          type: 'value',
          name: 'MAU / Đăng ký',
          nameTextStyle: { color: '#94a3b8', fontSize: 11 },
          axisLabel: { color: '#64748b', formatter: (v) => formatCompact(v) },
          splitLine: { show: false },
        },
      ],
      series: [
        {
          name: 'Truy cập (Vãng lai)',
          type: 'bar',
          yAxisIndex: 0,
          data: visitors,
          itemStyle: { color: '#dbeafe', borderColor: '#3b82f6', borderWidth: 1, borderRadius: [5, 5, 0, 0] },
          tooltip: { valueFormatter: (v) => formatNumber(v) },
        },
        {
          name: 'MAU (MeeyID)',
          type: 'line',
          yAxisIndex: 1,
          smooth: true,
          symbolSize: 7,
          data: mau,
          itemStyle: { color: '#0ea5e9' },
          lineStyle: { width: 2.5 },
        },
        {
          name: 'Đăng ký TK',
          type: 'line',
          yAxisIndex: 1,
          smooth: true,
          symbolSize: 7,
          data: registered,
          itemStyle: { color: '#8b5cf6' },
          lineStyle: { width: 2.5 },
        },
      ],
    };
  }, [seriesByMonth, months, metricView]);

  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-3">
        <div>
          <h3 className="text-base font-bold text-slate-900">{title}</h3>
          <p className="text-xs text-slate-500">Biến động qua các tháng trong giai đoạn đã chọn</p>
        </div>
        <div className="inline-flex rounded-lg bg-slate-100 p-0.5 self-start shrink-0">
          <button
            type="button"
            onClick={() => setMetricView('funnel')}
            className={`px-2.5 py-1 text-xs font-medium rounded-md whitespace-nowrap transition ${
              metricView === 'funnel' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Traffic · MAU · Đăng ký
          </button>
          <button
            type="button"
            onClick={() => setMetricView('revenue')}
            className={`px-2.5 py-1 text-xs font-medium rounded-md whitespace-nowrap transition ${
              metricView === 'revenue' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Doanh thu · Khách trả phí
          </button>
        </div>
      </div>
      <EChartBox option={option} className="w-full h-80" />
    </div>
  );
}
