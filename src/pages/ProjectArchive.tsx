import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { getProjects } from '@/api/projects';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select';
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from '@/components/ui/table';
import { Search, Archive, FileText, Layers, ArrowRight } from 'lucide-react';
import type { ProjectCategory } from '@/types';

const STAGE_TABS = [
  { key: '立项申报书', label: '立项申报书', icon: FileText, color: 'text-blue-600' },
  { key: '任务书', label: '任务书', icon: FileText, color: 'text-purple-600' },
  { key: '过程管理报告', label: '过程管理报告', icon: Layers, color: 'text-amber-600' },
  { key: '验收材料', label: '验收材料', icon: Archive, color: 'text-emerald-600' },
];

const STATUS_COLORS: Record<string, string> = {
  '在研': 'bg-emerald-100 text-emerald-700',
  '到期': 'bg-amber-100 text-amber-700',
  '终止': 'bg-red-100 text-red-600',
  '已验收': 'bg-blue-100 text-blue-600',
};

export default function ProjectArchive() {
  const navigate = useNavigate();
  const [keyword, setKeyword] = useState('');
  const [category, setCategory] = useState<ProjectCategory | 'all'>('all');
  const [year, setYear] = useState<string>('all');

  const { data } = useQuery({
    queryKey: ['projects', keyword, category, year],
    queryFn: () => getProjects({
      keyword: keyword || undefined,
      category: category === 'all' ? undefined : category,
      year: year === 'all' ? undefined : Number(year),
    }),
  });

  const projects = data?.items ?? [];

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-2xl font-bold">项目档案</h2>
        <p className="text-muted-foreground mt-0.5">所有已立项目资料查阅，包含各阶段文档</p>
      </div>

      {/* 阶段说明 */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {STAGE_TABS.map(stage => {
          const Icon = stage.icon;
          return (
            <Card key={stage.key} className="border-dashed">
              <CardContent className="p-3 flex items-center gap-2">
                <Icon className={`w-4 h-4 shrink-0 ${stage.color}`} />
                <span className="text-sm font-medium">{stage.label}</span>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* 筛选栏 */}
      <div className="flex flex-wrap gap-3 items-center">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="搜索项目名称或编号..."
            value={keyword}
            onChange={e => setKeyword(e.target.value)}
            className="pl-9"
          />
        </div>
        <Select value={category} onValueChange={v => setCategory(v as any)}>
          <SelectTrigger className="w-36">
            <SelectValue placeholder="项目类别" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">全部类别</SelectItem>
            <SelectItem value="地质研究类">地质研究类</SelectItem>
            <SelectItem value="采矿工程类">采矿工程类</SelectItem>
            <SelectItem value="选矿工艺类">选矿工艺类</SelectItem>
          </SelectContent>
        </Select>
        <Select value={year} onValueChange={setYear}>
          <SelectTrigger className="w-32">
            <SelectValue placeholder="立项年度" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">全部年度</SelectItem>
            {[2023, 2024, 2025, 2026].map(y => (
              <SelectItem key={y} value={String(y)}>{y} 年</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <Card>
        <CardHeader className="pb-0">
          <CardTitle className="text-base">项目档案列表 <span className="text-muted-foreground font-normal text-sm">共 {projects.length} 项</span></CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-[50px]">序号</TableHead>
                <TableHead className="w-[120px]">项目编号</TableHead>
                <TableHead>项目名称</TableHead>
                <TableHead>类别</TableHead>
                <TableHead>负责人</TableHead>
                <TableHead>执行周期</TableHead>
                <TableHead>状态</TableHead>
                <TableHead className="text-right">归档材料</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {projects.length === 0 && (
                <TableRow>
                  <TableCell colSpan={8} className="text-center text-muted-foreground py-10">暂无项目档案</TableCell>
                </TableRow>
              )}
              {projects.map((p, i) => (
                <TableRow
                  key={p.id}
                  className="cursor-pointer hover:bg-muted/40 group"
                  onClick={() => navigate(`/projects/${p.id}`)}
                >
                  <TableCell className="text-muted-foreground text-sm">{i + 1}</TableCell>
                  <TableCell className="font-mono text-xs text-muted-foreground">{p.code}</TableCell>
                  <TableCell>
                    <div className="font-medium text-sm leading-tight">{p.name}</div>
                    {p.subProjects?.length ? (
                      <div className="text-xs text-muted-foreground mt-0.5">{p.subProjects.length} 个子课题</div>
                    ) : null}
                  </TableCell>
                  <TableCell>
                    <span className="text-xs">{p.category}</span>
                  </TableCell>
                  <TableCell className="text-sm">{p.leaderName}</TableCell>
                  <TableCell className="text-xs text-muted-foreground">
                    {p.startDate?.slice(0, 7)} — {p.endDate?.slice(0, 7)}
                  </TableCell>
                  <TableCell>
                    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${STATUS_COLORS[p.status] ?? 'bg-gray-100 text-gray-600'}`}>
                      {p.status}
                    </span>
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex items-center justify-end gap-1">
                      <div className="flex gap-1">
                        {STAGE_TABS.map(stage => {
                          const Icon = stage.icon;
                          return (
                            <div
                              key={stage.key}
                              className={`w-5 h-5 rounded flex items-center justify-center bg-muted/50 ${stage.color}`}
                              title={stage.label}
                            >
                              <Icon className="w-3 h-3" />
                            </div>
                          );
                        })}
                      </div>
                      <ArrowRight className="w-3.5 h-3.5 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity ml-1" />
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
