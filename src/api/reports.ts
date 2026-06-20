import { apiClient } from './client';
import * as XLSX from 'xlsx';
import { MOCK_PROJECTS } from './projects';
import type { ReportFilter, Project } from '@/types';
import { format } from 'date-fns';

export type ReportType = 'annual' | 'quarterly' | 'monthly';

function filterProjects(filter: ReportFilter): Project[] {
  let items = [...MOCK_PROJECTS];
  if (filter.category) items = items.filter(p => p.category === filter.category);
  if (filter.status) items = items.filter(p => p.status === filter.status);
  if (filter.year) items = items.filter(p => p.startYear === filter.year);
  return items;
}

function buildReportTitle(type: ReportType, filter: ReportFilter): string {
  const year = filter.year ?? new Date().getFullYear();
  if (type === 'annual') return `${year}年度科技项目汇总报表`;
  if (type === 'quarterly') return `${year}年第${filter.quarter}季度科技项目报表`;
  return `${year}年${filter.month}月科技项目报表`;
}

export async function exportExcelReport(type: ReportType, filter: ReportFilter): Promise<void> {
  let projects: Project[];
  try {
    const { data } = await apiClient.get('/reports/export', { params: { type, ...filter } });
    projects = data.data;
  } catch {
    projects = filterProjects(filter);
  }

  const title = buildReportTitle(type, filter);
  const rows = projects.map((p, i) => ({
    序号: i + 1,
    项目编号: p.code,
    项目名称: p.name,
    项目分类: p.category,
    项目来源: p.source,
    项目状态: p.status,
    立项年度: p.startYear,
    结题年度: p.endYear ?? '-',
    负责人: p.leaderName ?? '-',
    '预算（万元）': p.budget ?? '-',
    '已用预算（万元）': p.spentBudget ?? '-',
    备注: p.description ?? '',
  }));

  const ws = XLSX.utils.json_to_sheet(rows);
  ws['!cols'] = [
    { wch: 6 }, { wch: 16 }, { wch: 45 }, { wch: 12 }, { wch: 10 },
    { wch: 8 }, { wch: 8 }, { wch: 8 }, { wch: 10 }, { wch: 12 }, { wch: 14 }, { wch: 30 },
  ];

  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, '项目列表');

  // 统计摘要 sheet
  const summary = [
    ['报表名称', title],
    ['导出时间', format(new Date(), 'yyyy-MM-dd HH:mm')],
    ['项目总数', projects.length],
    ['在研项目', projects.filter(p => p.status === '在研').length],
    ['已结题', projects.filter(p => p.status === '已结题' || p.status === '已验收').length],
    ['地质研究类', projects.filter(p => p.category === '地质研究类').length],
    ['采矿工程类', projects.filter(p => p.category === '采矿工程类').length],
    ['选矿工艺类', projects.filter(p => p.category === '选矿工艺类').length],
    ['预算合计（万元）', projects.reduce((s, p) => s + (p.budget ?? 0), 0)],
    ['已用预算合计（万元）', projects.reduce((s, p) => s + (p.spentBudget ?? 0), 0)],
  ];
  const ws2 = XLSX.utils.aoa_to_sheet(summary);
  ws2['!cols'] = [{ wch: 20 }, { wch: 30 }];
  XLSX.utils.book_append_sheet(wb, ws2, '统计摘要');

  XLSX.writeFile(wb, `${title}_${format(new Date(), 'yyyyMMdd')}.xlsx`);
}

export async function exportPdfReport(type: ReportType, filter: ReportFilter): Promise<void> {
  let projects: Project[];
  try {
    const { data } = await apiClient.get('/reports/export/pdf', { params: { type, ...filter } });
    const blob = new Blob([data], { type: 'application/pdf' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${buildReportTitle(type, filter)}.pdf`;
    a.click();
    URL.revokeObjectURL(url);
    return;
  } catch {
    projects = filterProjects(filter);
  }

  // 服务器不可用时，通过打印生成PDF
  const title = buildReportTitle(type, filter);
  const rows = projects.map((p, i) => `
    <tr>
      <td>${i + 1}</td>
      <td>${p.code}</td>
      <td>${p.name}</td>
      <td>${p.category}</td>
      <td>${p.status}</td>
      <td>${p.startYear}</td>
      <td>${p.leaderName ?? '-'}</td>
      <td>${p.budget ?? '-'}</td>
    </tr>`).join('');

  const html = `<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8">
  <title>${title}</title>
  <style>
    body { font-family: "Microsoft YaHei", "PingFang SC", sans-serif; font-size: 11px; margin: 20px; }
    h2 { text-align: center; font-size: 16px; margin-bottom: 8px; }
    .meta { text-align: center; color: #666; margin-bottom: 16px; font-size: 10px; }
    table { width: 100%; border-collapse: collapse; }
    th, td { border: 1px solid #ccc; padding: 4px 8px; text-align: left; }
    th { background: #1e4d8c; color: white; }
    tr:nth-child(even) { background: #f5f8ff; }
  </style>
</head>
<body>
  <h2>${title}</h2>
  <p class="meta">中色卢安夏铜业有限公司 &nbsp;·&nbsp; 导出时间：${format(new Date(), 'yyyy-MM-dd HH:mm')}</p>
  <table>
    <thead>
      <tr><th>序号</th><th>项目编号</th><th>项目名称</th><th>分类</th><th>状态</th><th>立项年度</th><th>负责人</th><th>预算(万元)</th></tr>
    </thead>
    <tbody>${rows}</tbody>
  </table>
  <p style="margin-top:12px;color:#666;">共 ${projects.length} 个项目</p>
</body>
</html>`;

  const win = window.open('', '_blank');
  if (win) {
    win.document.write(html);
    win.document.close();
    win.focus();
    setTimeout(() => { win.print(); }, 500);
  }
}
