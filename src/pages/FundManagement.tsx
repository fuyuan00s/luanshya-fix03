import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { getProjects } from '@/api/projects';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from '@/components/ui/table';
import {
  Dialog, DialogContent, DialogHeader, DialogTitle,
} from '@/components/ui/dialog';
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend,
} from 'recharts';
import { Banknote, TrendingUp, ChevronRight, ChevronDown } from 'lucide-react';
import type { Project, ExpenditureItem } from '@/types';

const BUDGET_CATEGORIES = ['设备费', '材料费', '技术协作费', '劳务费', '差旅费', '间接费', '其他'];

function getBudgetByCategory(items: ExpenditureItem[] = []) {
  const map: Record<string, number> = {};
  for (const item of items) {
    map[item.category] = (map[item.category] || 0) + item.amount;
  }
  return map;
}

function ProjectFundRow({ project }: { project: Project }) {
  const [expanded, setExpanded] = useState(false);
  const [detailCategory, setDetailCategory] = useState<string | null>(null);

  const actualByCategory = getBudgetByCategory(project.expenditureItems);
  const detailItems = project.expenditureItems?.filter(e => e.category === detailCategory) ?? [];

  const spent = project.spentBudget ?? 0;
  const budget = project.budget ?? 0;
  const ratio = budget > 0 ? Math.round((spent / budget) * 100) : 0;

  return (
    <>
      <TableRow className="cursor-pointer hover:bg-muted/40" onClick={() => setExpanded(!expanded)}>
        <TableCell>
          <div className="flex items-center gap-2">
            {expanded ? <ChevronDown className="w-4 h-4 text-muted-foreground shrink-0" /> : <ChevronRight className="w-4 h-4 text-muted-foreground shrink-0" />}
            <div>
              <div className="font-medium text-sm">{project.name}</div>
              <div className="text-xs text-muted-foreground font-mono">{project.code}</div>
            </div>
          </div>
        </TableCell>
        <TableCell className="text-sm">{project.leaderName}</TableCell>
        <TableCell className="text-sm font-medium">{budget > 0 ? budget : '—'}</TableCell>
        <TableCell className="text-sm text-blue-600">{project.groupFund ?? '—'}</TableCell>
        <TableCell className="text-sm text-amber-600">{project.matchingFund ?? '—'}</TableCell>
        <TableCell className="text-sm text-purple-600">{project.paidFund ?? '—'}</TableCell>
        <TableCell>
          <div className="flex items-center gap-2">
            <span className="text-sm font-medium">{spent}</span>
            {budget > 0 && (
              <span className={`text-xs ${ratio > 90 ? 'text-red-500' : 'text-muted-foreground'}`}>({ratio}%)</span>
            )}
          </div>
        </TableCell>
        <TableCell className="text-sm">{project.techCoopFund ?? '—'}</TableCell>
      </TableRow>

      {expanded && (
        <TableRow>
          <TableCell colSpan={8} className="bg-muted/20 p-0">
            <div className="p-4 space-y-3">
              <p className="text-xs font-medium text-muted-foreground">支出类目明细（点击类目查看凭证详情）</p>
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2">
                {BUDGET_CATEGORIES.map(cat => {
                  const actual = actualByCategory[cat] ?? 0;
                  return (
                    <button
                      key={cat}
                      onClick={e => { e.stopPropagation(); if (actual > 0) setDetailCategory(cat); }}
                      className={`text-left p-3 rounded-lg border transition-colors ${actual > 0 ? 'hover:bg-primary/5 hover:border-primary/30 cursor-pointer' : 'opacity-50 cursor-default'} bg-background`}
                    >
                      <p className="text-xs text-muted-foreground">{cat}</p>
                      <p className="text-base font-bold mt-0.5">{actual > 0 ? `${actual} 万` : '—'}</p>
                      {actual > 0 && (
                        <p className="text-[10px] text-primary mt-1">点击查看明细 →</p>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          </TableCell>
        </TableRow>
      )}

      <Dialog open={!!detailCategory} onOpenChange={() => setDetailCategory(null)}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>{project.name} · {detailCategory} 支出明细</DialogTitle>
          </DialogHeader>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>支出日期</TableHead>
                <TableHead>金额（万元）</TableHead>
                <TableHead>财务凭证号</TableHead>
                <TableHead>摘要</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {detailItems.length === 0 && (
                <TableRow><TableCell colSpan={4} className="text-center text-muted-foreground py-6">暂无明细</TableCell></TableRow>
              )}
              {detailItems.map(item => (
                <TableRow key={item.id}>
                  <TableCell className="text-sm">{item.date}</TableCell>
                  <TableCell className="text-sm font-medium">{item.amount}</TableCell>
                  <TableCell className="text-xs font-mono text-muted-foreground">{item.voucherNo}</TableCell>
                  <TableCell className="text-xs text-muted-foreground">{item.description ?? '—'}</TableCell>
                </TableRow>
              ))}
              {detailItems.length > 0 && (
                <TableRow className="bg-muted/30">
                  <TableCell className="text-sm font-medium">合计</TableCell>
                  <TableCell className="text-sm font-bold">{detailItems.reduce((s, i) => s + i.amount, 0)} 万元</TableCell>
                  <TableCell colSpan={2} />
                </TableRow>
              )}
            </TableBody>
          </Table>
        </DialogContent>
      </Dialog>
    </>
  );
}

export default function FundManagement() {
  const [statYear, setStatYear] = useState<string>('all');

  const { data } = useQuery({
    queryKey: ['projects-fund'],
    queryFn: () => getProjects({ pageSize: 100 }),
  });

  const projects = data?.items ?? [];

  // 年度研发投入统计
  const yearMap: Record<number, number> = {};
  for (const p of projects) {
    for (const inv of p.annualInvestments ?? []) {
      yearMap[inv.year] = (yearMap[inv.year] || 0) + inv.amount;
    }
  }
  const yearData = Object.entries(yearMap)
    .sort(([a], [b]) => Number(a) - Number(b))
    .map(([year, amount]) => ({ year, amount }));

  const totalBudget = projects.reduce((s, p) => s + (p.budget ?? 0), 0);
  const totalSpent = projects.reduce((s, p) => s + (p.spentBudget ?? 0), 0);
  const totalPaid = projects.reduce((s, p) => s + (p.paidFund ?? 0), 0);
  const totalGroupFund = projects.reduce((s, p) => s + (p.groupFund ?? 0), 0);

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-2xl font-bold">资金管理</h2>
        <p className="text-muted-foreground mt-0.5">科技项目经费预算与支出管理</p>
      </div>

      {/* 总览卡片 */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {[
          { label: '项目总预算', value: totalBudget, unit: '万元', color: 'text-foreground' },
          { label: '集团专项经费', value: totalGroupFund, unit: '万元', color: 'text-blue-600' },
          { label: '已拨付额度', value: totalPaid, unit: '万元', color: 'text-purple-600' },
          { label: '已支出金额', value: totalSpent, unit: '万元', color: 'text-amber-600' },
        ].map(item => (
          <Card key={item.label}>
            <CardContent className="p-4">
              <div className="flex items-center gap-1.5 mb-1">
                <Banknote className="w-3.5 h-3.5 text-muted-foreground" />
                <p className="text-xs text-muted-foreground">{item.label}</p>
              </div>
              <p className={`text-2xl font-bold ${item.color}`}>{item.value}</p>
              <p className="text-xs text-muted-foreground">{item.unit}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* 年度研发投入 */}
      <Card>
        <CardHeader className="pb-2">
          <div className="flex items-center justify-between">
            <CardTitle className="text-base flex items-center gap-2">
              <TrendingUp className="w-4 h-4" />年度研发投入统计
            </CardTitle>
          </div>
        </CardHeader>
        <CardContent>
          {yearData.length > 0 ? (
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={yearData} margin={{ top: 5, right: 10, bottom: 5, left: 0 }}>
                <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                <XAxis dataKey="year" tick={{ fontSize: 12 }} />
                <YAxis unit="万" tick={{ fontSize: 11 }} />
                <Tooltip formatter={(v: number) => [`${v} 万元`, '研发投入']} />
                <Bar dataKey="amount" name="年度投入(万元)" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-32 flex items-center justify-center text-muted-foreground text-sm">暂无年度投入数据</div>
          )}
          <div className="mt-3 grid grid-cols-3 gap-3">
            {yearData.map(({ year, amount }) => (
              <div key={year} className="text-center">
                <p className="text-xs text-muted-foreground">{year} 年</p>
                <p className="text-base font-bold">{amount} <span className="text-xs font-normal text-muted-foreground">万元</span></p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* 按项目分列的资金表 */}
      <Card>
        <CardHeader className="pb-0">
          <CardTitle className="text-base">项目经费明细
            <span className="text-muted-foreground font-normal text-sm ml-2">点击项目行展开支出类目 · 点击类目查看凭证</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>项目名称</TableHead>
                <TableHead className="w-20">负责人</TableHead>
                <TableHead className="w-24">总预算(万)</TableHead>
                <TableHead className="w-24">集团专项(万)</TableHead>
                <TableHead className="w-24">配套经费(万)</TableHead>
                <TableHead className="w-24">已拨付(万)</TableHead>
                <TableHead className="w-28">已支出(万)</TableHead>
                <TableHead className="w-28">技术协作费(万)</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {projects.map(p => (
                <ProjectFundRow key={p.id} project={p} />
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
