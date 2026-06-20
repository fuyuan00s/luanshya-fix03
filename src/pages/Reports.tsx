import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { Badge } from '@/components/ui/badge';
import { exportExcelReport, exportPdfReport, type ReportType } from '@/api/reports';
import { useToast } from '@/hooks/use-toast';
import { MOCK_PROJECTS } from '@/api/projects';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts';
import { FileSpreadsheet, Printer, CalendarRange, Calendar, CalendarDays } from 'lucide-react';
import type { ProjectCategory, ProjectStatus } from '@/types';

const CATEGORY_COLORS: Record<string, string> = {
  '地质研究类': '#2563eb',
  '采矿工程类': '#d97706',
  '选矿工艺类': '#16a34a',
  '其他': '#6b7280',
};

const REPORT_TYPES = [
  { value: 'annual', label: '年度报表', icon: CalendarRange, desc: '汇总全年科技项目执行情况' },
  { value: 'quarterly', label: '季度报表', icon: Calendar, desc: '统计季度项目进展与资金' },
  { value: 'monthly', label: '月度报表', icon: CalendarDays, desc: '跟踪月度项目动态' },
];

export default function Reports() {
  const { toast } = useToast();
  const [reportType, setReportType] = useState<ReportType>('annual');
  const [year, setYear] = useState(String(new Date().getFullYear()));
  const [quarter, setQuarter] = useState('1');
  const [month, setMonth] = useState(String(new Date().getMonth() + 1));
  const [category, setCategory] = useState<ProjectCategory | 'all'>('all');
  const [exporting, setExporting] = useState(false);

  const filter = {
    year: Number(year),
    quarter: reportType === 'quarterly' ? Number(quarter) : undefined,
    month: reportType === 'monthly' ? Number(month) : undefined,
    category: category === 'all' ? undefined : category,
  };

  const handleExcelExport = async () => {
    setExporting(true);
    try {
      await exportExcelReport(reportType, filter);
      toast({ title: 'Excel报表已导出' });
    } catch {
      toast({ title: '导出失败', variant: 'destructive' });
    } finally {
      setExporting(false);
    }
  };

  const handlePdfExport = async () => {
    setExporting(true);
    try {
      await exportPdfReport(reportType, filter);
      toast({ title: 'PDF报表已生成' });
    } catch {
      toast({ title: '导出失败', variant: 'destructive' });
    } finally {
      setExporting(false);
    }
  };

  // 统计数据
  const categoryData = Object.entries(
    MOCK_PROJECTS.reduce((acc, p) => { acc[p.category] = (acc[p.category] || 0) + 1; return acc; }, {} as Record<string, number>)
  ).map(([name, value]) => ({ name, value }));

  const statusData = Object.entries(
    MOCK_PROJECTS.reduce((acc, p) => { acc[p.status] = (acc[p.status] || 0) + 1; return acc; }, {} as Record<string, number>)
  ).map(([name, value]) => ({ name, value }));

  const budgetData = MOCK_PROJECTS.map(p => ({
    name: p.code,
    预算: p.budget ?? 0,
    已用: p.spentBudget ?? 0,
  }));

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold">统计报表</h2>
        <p className="text-muted-foreground mt-0.5">生成和导出年度/季度/月度科技项目报表</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* 报表配置面板 */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base">报表配置</CardTitle>
            <CardDescription>选择报表类型和筛选条件</CardDescription>
          </CardHeader>
          <CardContent className="space-y-5">
            {/* 报表类型 */}
            <div className="space-y-2">
              <Label>报表类型</Label>
              <div className="grid gap-2">
                {REPORT_TYPES.map((t) => (
                  <button
                    key={t.value}
                    onClick={() => setReportType(t.value as ReportType)}
                    className={`flex items-center gap-3 p-3 rounded-lg border text-left transition-colors ${
                      reportType === t.value
                        ? 'border-primary bg-primary/5'
                        : 'border-border hover:border-primary/50'
                    }`}
                  >
                    <t.icon className="w-4 h-4 shrink-0 text-primary" />
                    <div>
                      <p className="text-sm font-medium">{t.label}</p>
                      <p className="text-xs text-muted-foreground">{t.desc}</p>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            <Separator />

            {/* 筛选条件 */}
            <div className="space-y-3">
              <Label>筛选条件</Label>
              <div className="space-y-2">
                <Select value={year} onValueChange={setYear}>
                  <SelectTrigger><SelectValue placeholder="年度" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="2023">2023年</SelectItem>
                    <SelectItem value="2024">2024年</SelectItem>
                    <SelectItem value="2025">2025年</SelectItem>
                    <SelectItem value="2026">2026年</SelectItem>
                  </SelectContent>
                </Select>

                {reportType === 'quarterly' && (
                  <Select value={quarter} onValueChange={setQuarter}>
                    <SelectTrigger><SelectValue placeholder="季度" /></SelectTrigger>
                    <SelectContent>
                      {[1, 2, 3, 4].map(q => (
                        <SelectItem key={q} value={String(q)}>第{q}季度</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}

                {reportType === 'monthly' && (
                  <Select value={month} onValueChange={setMonth}>
                    <SelectTrigger><SelectValue placeholder="月份" /></SelectTrigger>
                    <SelectContent>
                      {Array.from({ length: 12 }, (_, i) => i + 1).map(m => (
                        <SelectItem key={m} value={String(m)}>{m}月</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}

                <Select value={category} onValueChange={v => setCategory(v as any)}>
                  <SelectTrigger><SelectValue placeholder="项目分类" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">全部分类</SelectItem>
                    <SelectItem value="地质研究类">地质研究类</SelectItem>
                    <SelectItem value="采矿工程类">采矿工程类</SelectItem>
                    <SelectItem value="选矿工艺类">选矿工艺类</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <Separator />

            {/* 导出按钮 */}
            <div className="space-y-2">
              <Button className="w-full" onClick={handleExcelExport} disabled={exporting}>
                <FileSpreadsheet className="w-4 h-4 mr-2" />
                导出 Excel
              </Button>
              <Button variant="outline" className="w-full" onClick={handlePdfExport} disabled={exporting}>
                <Printer className="w-4 h-4 mr-2" />
                导出 PDF / 打印
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* 图表预览区域 */}
        <div className="lg:col-span-2 space-y-4">
          {/* 汇总数字 */}
          <div className="grid grid-cols-3 gap-3">
            {[
              { label: '项目总数', value: MOCK_PROJECTS.length },
              { label: '在研项目', value: MOCK_PROJECTS.filter(p => p.status === '在研').length },
              { label: '预算合计（万元）', value: MOCK_PROJECTS.reduce((s, p) => s + (p.budget ?? 0), 0) },
            ].map((s) => (
              <Card key={s.label}>
                <CardContent className="p-4 text-center">
                  <p className="text-2xl font-bold">{s.value}</p>
                  <p className="text-xs text-muted-foreground mt-1">{s.label}</p>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* 分类分布 */}
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm">项目分类分布</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={180}>
                <PieChart>
                  <Pie data={categoryData} cx="50%" cy="50%" innerRadius={45} outerRadius={70} dataKey="value">
                    {categoryData.map((entry) => (
                      <Cell key={entry.name} fill={CATEGORY_COLORS[entry.name] ?? '#6b7280'} />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend iconSize={10} wrapperStyle={{ fontSize: '12px' }} />
                </PieChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* 预算执行情况 */}
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm">预算执行情况（万元）</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={180}>
                <BarChart data={budgetData} margin={{ left: -10 }}>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                  <XAxis dataKey="name" tick={{ fontSize: 10 }} />
                  <YAxis tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Legend iconSize={10} wrapperStyle={{ fontSize: '12px' }} />
                  <Bar dataKey="预算" fill="#dbeafe" radius={[3, 3, 0, 0]} />
                  <Bar dataKey="已用" fill="#2563eb" radius={[3, 3, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
