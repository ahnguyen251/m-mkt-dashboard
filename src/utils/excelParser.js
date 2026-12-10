import * as XLSX from 'xlsx';

function toISODate(val) {
  if (typeof val === 'number' && val > 40000 && val < 55000) {
    const d = new Date(Math.round((val - 25569) * 86400 * 1000));
    return d.toISOString().slice(0, 10);
  }
  if (val instanceof Date) {
    return val.toISOString().slice(0, 10);
  }
  return String(val || '');
}

function num(v) {
  const n = Number(v);
  return Number.isFinite(n) ? n : 0;
}

export async function parseExcelFile(file) {
  const buf = await file.arrayBuffer();
  const wb = XLSX.read(buf, { type: 'array' });

  const totalWs = wb.Sheets['Total'];
  if (!totalWs) throw new Error('Không tìm thấy sheet "Total" trong file Excel');

  const totalRows = XLSX.utils.sheet_to_json(totalWs, { header: 1, defval: 0 });
  const headerRow = totalRows[0] || [];
  const months = headerRow.slice(1, 13).map((v) => toISODate(v).slice(0, 7));

  const parseFunnel = (sheetName) => {
    const ws = wb.Sheets[sheetName];
    const rows = ws ? XLSX.utils.sheet_to_json(ws, { header: 1, defval: 0 }) : [];
    const res = {};
    months.forEach((m, idx) => {
      const col = idx + 1;
      res[m] = {
        visitors: num(rows[1]?.[col]),
        mau: num(rows[2]?.[col]),
        registered: num(rows[3]?.[col]),
        paying: num(rows[4]?.[col]),
        returning: num(rows[5]?.[col]),
        revenue: num(rows[6]?.[col]),
      };
    });
    return res;
  };

  const productNames = ['MLAND', 'MMAP', 'MCRM', 'M3D', 'MPush', 'MChat', 'MAtlas', 'MValue'];
  const products = {};
  for (const p of productNames) {
    products[p] = parseFunnel(p);
  }
  const total = parseFunnel('Total');

  const dauTotalRows = XLSX.utils.sheet_to_json(wb.Sheets['DAU toàn bộ sản phẩm'] || {}, { header: 1 });
  const dauTotal = dauTotalRows
    .slice(1)
    .filter((r) => r[0] && toISODate(r[0]).startsWith('202'))
    .map((r) => ({ date: toISODate(r[0]), dau: num(r[1]) }));

  const dauProdRows = XLSX.utils.sheet_to_json(wb.Sheets['DAU theo từng sản phẩm'] || {}, { header: 1 });
  const dauByProduct = dauProdRows
    .slice(1)
    .filter((r) => r[0] && toISODate(r[0]).startsWith('202'))
    .map((r) => ({
      date: toISODate(r[0]),
      MChat: num(r[1]),
      MCRM: num(r[2]),
      MMAP: num(r[3]),
      MLAND: num(r[4]),
    }));

  const wauTotalRows = XLSX.utils.sheet_to_json(wb.Sheets['WAU toàn bộ sản phẩm'] || {}, { header: 1 });
  const wauTotal = wauTotalRows
    .slice(1)
    .filter((r) => r[0] && toISODate(r[0]).startsWith('202'))
    .map((r) => ({ week: toISODate(r[0]), wau: num(r[1]) }));

  const wauProdRows = XLSX.utils.sheet_to_json(wb.Sheets['WAU theo từng sản phẩm'] || {}, { header: 1 });
  const wauByProduct = wauProdRows
    .slice(1)
    .filter((r) => r[0] && toISODate(r[0]).startsWith('202'))
    .map((r) => ({
      week: toISODate(r[0]),
      MChat: num(r[1]),
      MCRM: num(r[2]),
      MMAP: num(r[3]),
      MLAND: num(r[4]),
    }));

  const sumRows = XLSX.utils.sheet_to_json(wb.Sheets['Tổng hợp'] || {}, { header: 1 });
  const orderMap = {};
  for (const r of sumRows.slice(1, 15)) {
    if (r[5]) {
      const m = toISODate(r[5]).slice(0, 7);
      orderMap[m] = {
        revenue: num(r[6]),
        packages: num(r[7]),
        orders: num(r[8]),
        customers: num(r[9]),
      };
    }
  }
  const ordersSummary = months.map((m) => ({
    month: m,
    ...(orderMap[m] || { revenue: 0, packages: 0, orders: 0, customers: 0 }),
  }));

  return { months, products, total, ordersSummary, dauTotal, dauByProduct, wauTotal, wauByProduct };
}
