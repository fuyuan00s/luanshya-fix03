import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { getAchievements } from '@/api/projects';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from '@/components/ui/table';
import { Input } from '@/components/ui/input';
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Search, Trophy, BookOpen, Lightbulb, FileCode2, Award, Users, ArrowUpRight } from 'lucide-react';
import type { Achievement, AchievementType } from '@/types';

const TYPE_META: Record<AchievementType, { label: string; icon: React.ElementType; color: string; bg: string }> = {
  '专利申请': { label: '专利申请', icon: Lightbulb, color: 'text-blue-600', bg: 'bg-blue-50' },
  '专利授权': { label: '专利授权', icon: Lightbulb, color: 'text-blue-700', bg: 'bg-blue-100' },
  '标准': { label: '标准', icon: FileCode2, color: 'text-purple-600', bg: 'bg-purple-50' },
  '工法': { label: '工法', icon: FileCode2, color: 'text-amber-600', bg: 'bg-amber-50' },
  '论文': { label: '论文', icon: BookOpen, color: 'text-emerald-600', bg: 'bg-emerald-50' },
  '软件著作权': { label: '软著', icon: FileCode2, color: 'text-cyan-600', bg: 'bg-cyan-50' },
  '科技奖励': { label: '科技奖励', icon: Trophy, color: 'text-yellow-600', bg: 'bg-yellow-50' },
  '科技人才': { label: '科技人才', icon: Users, color: 'text-indigo-600', bg: 'bg-indigo-50' },
  '成果转化': { label: '成果转化', icon: ArrowUpRight, color: 'text-rose-600', bg: 'bg-rose-50' },
};

const TYPE_GROUPS: { tab: string; label: string; types: AchievementType[] }[] = [
  { tab: 'all', label: '全部成果', types: [] },
  { tab: 'patent', label: '专利', types: ['专利申请', '专利授权'] },
  { tab: 'paper', label: '论文', types: ['论文'] },
  { tab: 'standard', label: '标准/工法', types: ['标准', '工法'] },
  { tab: 'software', label: '软著', types: ['软件著作权'] },
  { tab: 'award', label: '奖励/人才', types: ['科技奖励', '科技人才'] },
  { tab: 'transfer', label: '成果转化', types: ['成果转化'] },
];

function TypeBadge({ type }: { type: AchievementType }) {
  const meta = TYPE_META[type];
  const Icon = meta.icon;
  return (
    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium ${meta.bg} ${meta.color}`}>
      <Icon className="w-3 h-3" />
      {meta.label}
    </span>
  );
}

export default function AchievementManagement() {
  const [activeTab, setActiveTab] = useState('all');
  const [keyword, setKeyword] = useState('');

  const { data: achievements = [] } = useQuery({
    queryKey: ['achievements'],
    queryFn: () => getAchievements(),
  });

  const activeGroup = TYPE_GROUPS.find(g => g.tab === activeTab)!;

  const filtered = achievements.filter(a => {
    const matchType = activeGroup.types.length === 0 || activeGroup.types.includes(a.type);
    const matchKeyword = !keyword ||
      a.title.toLowerCase().includes(keyword.toLowerCase()) ||
      (a.authors ?? '').includes(keyword) ||
      (a.projectCode ?? '').includes(keyword);
    return matchType && matchKeyword;
  });

  // 汇总统计
  const stats: Partial<Record<AchievementType, number>> = {};
  for (const a of achievements) {
    stats[a.type] = (stats[a.type] || 0) + 1;
  }

  const summaryCards = [
    { label: '专利（申请+授权）', value: (stats['专利申请'] || 0) + (stats['专利授权'] || 0), icon: Lightbulb, color: 'text-blue-600' },
    { label: '论文', value: stats['论文'] || 0, icon: BookOpen, color: 'text-emerald-600' },
    { label: '标准/工法', value: (stats['标准'] || 0) + (stats['工法'] || 0), icon: FileCode2, color: 'text-amber-600' },
    { label: '科技奖励', value: stats['科技奖励'] || 0, icon: Trophy, color: 'text-yellow-600' },
    { label: '软件著作权', value: stats['软件著作权'] || 0, icon: FileCode2, color: 'text-cyan-600' },
    { label: '成果转化', value: stats['成果转化'] || 0, icon: ArrowUpRight, color: 'text-rose-600' },
  ];

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-2xl font-bold">成果管理</h2>
        <p className="text-muted-foreground mt-0.5">科技项目研究成果及转化应用情况</p>
      </div>

      {/* 成果统计卡片 */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
        {summaryCards.map(item => {
          const Icon = item.icon;
          return (
            <Card key={item.label}>
              <CardContent className="p-3 text-center">
                <Icon className={`w-5 h-5 mx-auto mb-1 ${item.color}`} />
                <p className="text-2xl font-bold">{item.value}</p>
                <p className="text-[11px] text-muted-foreground mt-0.5">{item.label}</p>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* 搜索 */}
      <div className="relative max-w-sm">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <Input
          placeholder="搜索成果名称、作者、项目编号..."
          value={keyword}
          onChange={e => setKeyword(e.target.value)}
          className="pl-9"
        />
      </div>

      {/* 分类 Tab */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="flex-wrap h-auto gap-1">
          {TYPE_GROUPS.map(g => (
            <TabsTrigger key={g.tab} value={g.tab} className="text-xs">
              {g.label}
              <span className="ml-1 text-[10px] text-muted-foreground">
                ({g.types.length === 0
                  ? achievements.length
                  : achievements.filter(a => g.types.includes(a.type)).length})
              </span>
            </TabsTrigger>
          ))}
        </TabsList>

        {TYPE_GROUPS.map(g => (
          <TabsContent key={g.tab} value={g.tab} className="mt-4">
            <Card>
              <CardContent className="p-0">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="w-20">类型</TableHead>
                      <TableHead>成果名称/标题</TableHead>
                      <TableHead className="w-28">作者/完成人</TableHead>
                      <TableHead className="w-24">关联项目</TableHead>
                      <TableHead className="w-24">日期</TableHead>
                      <TableHead className="w-32">状态/等级</TableHead>
                      <TableHead>期刊/申请号</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filtered.length === 0 && (
                      <TableRow>
                        <TableCell colSpan={7} className="text-center text-muted-foreground py-10">暂无成果记录</TableCell>
                      </TableRow>
                    )}
                    {filtered.map(a => (
                      <TableRow key={a.id}>
                        <TableCell><TypeBadge type={a.type} /></TableCell>
                        <TableCell>
                          <div className="font-medium text-sm leading-snug">{a.title}</div>
                          {a.description && (
                            <div className="text-xs text-muted-foreground mt-0.5 line-clamp-1">{a.description}</div>
                          )}
                        </TableCell>
                        <TableCell className="text-sm text-muted-foreground">{a.authors ?? '—'}</TableCell>
                        <TableCell className="text-xs font-mono text-muted-foreground">{a.projectCode ?? '—'}</TableCell>
                        <TableCell className="text-xs text-muted-foreground">{a.date}</TableCell>
                        <TableCell>
                          {a.status && (
                            <span className="text-xs bg-muted px-1.5 py-0.5 rounded">{a.status}</span>
                          )}
                          {a.level && (
                            <div className="text-xs text-muted-foreground mt-0.5">{a.level}</div>
                          )}
                        </TableCell>
                        <TableCell className="text-xs text-muted-foreground">
                          {a.journal ?? a.applicationNo ?? '—'}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>
        ))}
      </Tabs>
    </div>
  );
}
