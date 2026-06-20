import { useQuery } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useNavigate } from 'react-router-dom';
import { getProjectStats, MOCK_PROJECTS, MOCK_ACHIEVEMENTS, MOCK_APPROVAL_PROJECTS } from '@/api/projects';
import { useAuth } from '@/hooks/use-auth';
import {
  FolderOpen, FlaskConical, CheckCircle2, Microscope, HardHat, Cog,
  ArrowRight, AlertCircle, ClipboardList, Trophy, Banknote, TrendingUp,
} from 'lucide-react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend,
} from 'recharts';
import { isApiConfigured } from '@/api/client';

const CATEGORY_COLORS: Record<string, string> = {
  '地质研究类': '#2563eb',
  '采矿工程类': '#d97706',
  '选矿工艺类': '#16a34a',
  '其他': '#6b7280',
};

const CATEGORY_ICONS: Record<string, React.ElementType> = {
  '地质研究类': Microscope,
  '采矿工程类': HardHat,
  '选矿工艺类': Cog,
};

const STATUS_COLORS: Record<string, string> = {
  '在研': 'bg-emerald-100 text-emerald-700',
  '到期': 'bg-amber-100 text-amber-700',
  '终止': 'bg-red-100 text-red-600',
  '已验收': 'bg-blue-100 text-blue-600',
};

export default function Dashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const { data: stats } = useQuery({
    queryKey: ['project-stats'],
    queryFn: getProjectStats,
  });

  const categoryData = stats
    ? Object.entries(stats.byCategory).map(([name, value]) => ({ name, value }))
    : [];

  const yearData = stats
    ? Object.entries(stats.byYear).map(([year, value]) => ({ year, count: value }))
    : [];

  // 年度研发投入
  const yearInvestMap: Record<number, number> = {};
  for (const p of MOCK_PROJECTS) {
    for (const inv of p.annualInvestments ?? []) {
      yearInvestMap[inv.year] = (yearInvestMap[inv.year] || 0) + inv.amount;
    }
  }
  const investData = Object.entries(yearInvestMap)
    .sort(([a], [b]) => Number(a) - Number(b))
    .map(([year, amount]) => ({ year, amount }));

  // 成果统计
  const achieveStats = MOCK_ACHIEVEMENTS.reduce((acc, a) => {
    acc[a.type] = (acc[a.type] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  // 本年立项申报
  const currentYear = new Date().getFullYear();
  const currentYearApprovals = MOCK_APPROVAL_PROJECTS.filter(p => p.applyYear === currentYear);

  const recentProjects = MOCK_PROJECTS.slice(0, 5);

  return (
    <div className="space-y-6">
      {/* 欢迎栏 */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">工作台</h2>
          <p className="text-muted-foreground mt-0.5">欢迎回来，{user?.cn_name} · {user?.dept}</p>
        </div>
        {!isApiConfigured() && (
          <div className="flex items-center gap-2 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2 text-sm text-amber-700">
            <AlertCircle className="w-4 h-4 shrink-0" />
            当前使用演示数据，请配置 VITE_API_BASE_URL 连接公司服务器
          </div>
        )}
      </div>

      {/* 核心统计卡片 */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="hover:shadow-md transition-shadow cursor-pointer" onClick={() => navigate('/archive')}>
          <CardContent className="p-5">
            <div className="flex items-center justify-between mb-3">
              <p className="text-sm text-muted-foreground">项目总数</p>
              <FolderOpen className="w-5 h-5 text-primary" />
            </div>
            <p className="text-3xl font-bold">{stats?.total ?? MOCK_PROJECTS.length}</p>
            <p className="text-xs text-muted-foreground mt-1">已立项科技项目</p>
          </CardContent>
        </Card>
        <Card className="hover:shadow-md transition-shadow cursor-pointer" onClick={() => navigate('/archive')}>
          <CardContent className="p-5">
            <div className="flex items-center justify-between mb-3">
              <p className="text-sm text-muted-foreground">在研项目</p>
              <FlaskConical className="w-5 h-5 text-blue-600" />
            </div>
            <p className="text-3xl font-bold text-blue-600">{stats?.active ?? MOCK_PROJECTS.filter(p => p.status === '在研').length}</p>
            <p className="text-xs text-muted-foreground mt-1">执行周期内</p>
          </CardContent>
        </Card>
        <Card className="hover:shadow-md transition-shadow cursor-pointer" onClick={() => navigate('/approval')}>
          <CardContent className="p-5">
            <div className="flex items-center justify-between mb-3">
              <p className="text-sm text-muted-foreground">{currentYear} 年申报</p>
              <ClipboardList className="w-5 h-5 text-amber-500" />
            </div>
            <p className="text-3xl font-bold text-amber-600">{currentYearApprovals.length}</p>
            <p className="text-xs text-muted-foreground mt-1">
              已立项 {currentYearApprovals.filter(p => p.status === '已立项').length} / 评审中 {currentYearApprovals.filter(p => p.status === '评审中').length}
            </p>
          </CardContent>
        </Card>
        <Card className="hover:shadow-md transition-shadow cursor-pointer" onClick={() => navigate('/achievements')}>
          <CardContent className="p-5">
            <div className="flex items-center justify-between mb-3">
              <p className="text-sm text-muted-foreground">科技成果</p>
              <Trophy className="w-5 h-5 text-yellow-500" />
            </div>
            <p className="text-3xl font-bold text-yellow-600">{MOCK_ACHIEVEMENTS.length}</p>
            <p className="text-xs text-muted-foreground mt-1">
              专利 {(achieveStats['专利申请'] || 0) + (achieveStats['专利授权'] || 0)} / 论文 {achieveStats['论文'] || 0}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* 图表区：分类分布 + 年度研发投入 */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base">项目分类分布</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={200}>
              <PieChart>
                <Pie
                  data={categoryData.length ? categoryData : [
                    { name: '地质研究类', value: 2 },
                    { name: '采矿工程类', value: 2 },
                    { name: '选矿工艺类', value: 1 },
                  ]}
                  cx="50%" cy="50%"
                  innerRadius={50} outerRadius={80}
                  dataKey="value"
                >
                  {(categoryData.length ? categoryData : [
                    { name: '地质研究类', value: 2 },
                    { name: '采矿工程类', value: 2 },
                    { name: '选矿工艺类', value: 1 },
                  ]).map((entry) => (
                    <Cell key={entry.name} fill={CATEGORY_COLORS[entry.name] ?? '#6b7280'} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend iconSize={10} wrapperStyle={{ fontSize: '12px' }} />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* 年度研发投入柱状图 */}
        <Card className="lg:col-span-2">
          <CardHeader className="pb-2">
            <CardTitle className="text-base flex items-center gap-2">
              <TrendingUp className="w-4 h-4" />年度研发投入
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={investData.length ? investData : [
                { year: '2023', amount: 70 },
                { year: '2024', amount: 460 },
                { year: '2025', amount: 390 },
              ]}>
                <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                <XAxis dataKey="year" tick={{ fontSize: 12 }} />
                <YAxis unit="万" tick={{ fontSize: 11 }} />
                <Tooltip formatter={(v: number) => [`${v} 万元`, '研发投入']} />
                <Bar dataKey="amount" name="年度投入(万元)" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* 成果汇总 + 经费快览 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* 成果汇总 */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-3">
            <CardTitle className="text-base">科技成果汇总</CardTitle>
            <Button variant="ghost" size="sm" onClick={() => navigate('/achievements')}>
              查看详情 <ArrowRight className="w-3.5 h-3.5 ml-1" />
            </Button>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-3 gap-3">
              {[
                { label: '专利申请', value: achieveStats['专利申请'] || 0, color: 'text-blue-500' },
                { label: '专利授权', value: achieveStats['专利授权'] || 0, color: 'text-blue-700' },
                { label: '论文', value: achieveStats['论文'] || 0, color: 'text-emerald-600' },
                { label: '工法/标准', value: (achieveStats['工法'] || 0) + (achieveStats['标准'] || 0), color: 'text-amber-600' },
                { label: '软件著作权', value: achieveStats['软件著作权'] || 0, color: 'text-cyan-600' },
                { label: '科技奖励', value: achieveStats['科技奖励'] || 0, color: 'text-yellow-600' },
              ].map(item => (
                <div key={item.label} className="text-center p-2 rounded-lg bg-muted/40">
                  <p className={`text-xl font-bold ${item.color}`}>{item.value}</p>
                  <p className="text-xs text-muted-foreground mt-0.5">{item.label}</p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* 经费快览 */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-3">
            <CardTitle className="text-base flex items-center gap-2">
              <Banknote className="w-4 h-4" />经费总览
            </CardTitle>
            <Button variant="ghost" size="sm" onClick={() => navigate('/funds')}>
              详细管理 <ArrowRight className="w-3.5 h-3.5 ml-1" />
            </Button>
          </CardHeader>
          <CardContent>
            <div className="space-y-2.5">
              {[
                {
                  label: '项目总预算',
                  value: MOCK_PROJECTS.reduce((s, p) => s + (p.budget ?? 0), 0),
                  color: 'bg-primary',
                  textColor: 'text-primary',
                },
                {
                  label: '已拨付经费',
                  value: MOCK_PROJECTS.reduce((s, p) => s + (p.paidFund ?? 0), 0),
                  color: 'bg-purple-500',
                  textColor: 'text-purple-600',
                },
                {
                  label: '已支出金额',
                  value: MOCK_PROJECTS.reduce((s, p) => s + (p.spentBudget ?? 0), 0),
                  color: 'bg-amber-500',
                  textColor: 'text-amber-600',
                },
              ].map(item => {
                const total = MOCK_PROJECTS.reduce((s, p) => s + (p.budget ?? 0), 0);
                const pct = total > 0 ? Math.round((item.value / total) * 100) : 0;
                return (
                  <div key={item.label} className="space-y-1">
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">{item.label}</span>
                      <span className={`font-medium ${item.textColor}`}>{item.value} 万元</span>
                    </div>
                    <div className="h-1.5 bg-muted rounded-full overflow-hidden">
                      <div className={`h-full ${item.color} rounded-full`} style={{ width: `${Math.min(pct, 100)}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* 分类快捷入口 */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {Object.entries(CATEGORY_ICONS).map(([cat, Icon]) => (
          <Card key={cat} className="cursor-pointer hover:shadow-md transition-shadow group" onClick={() => navigate(`/archive?category=${encodeURIComponent(cat)}`)}>
            <CardContent className="p-5 flex items-center gap-4">
              <div className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0" style={{ backgroundColor: `${CATEGORY_COLORS[cat]}20` }}>
                <Icon className="w-5 h-5" style={{ color: CATEGORY_COLORS[cat] }} />
              </div>
              <div className="flex-1">
                <p className="font-medium">{cat}</p>
                <p className="text-sm text-muted-foreground">
                  {MOCK_PROJECTS.filter(p => p.category === cat).length} 个项目
                </p>
              </div>
              <ArrowRight className="w-4 h-4 text-muted-foreground group-hover:text-foreground transition-colors" />
            </CardContent>
          </Card>
        ))}
      </div>

      {/* 近期项目 */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between pb-3">
          <div>
            <CardTitle className="text-base">在研项目列表</CardTitle>
            <CardDescription className="mt-0.5">当前管理的科技项目</CardDescription>
          </div>
          <Button variant="outline" size="sm" onClick={() => navigate('/archive')}>
            查看全部 <ArrowRight className="w-3.5 h-3.5 ml-1" />
          </Button>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            {recentProjects.map((p) => {
              const Icon = CATEGORY_ICONS[p.category] ?? FolderOpen;
              return (
                <div
                  key={p.id}
                  className="flex items-center gap-3 p-3 rounded-lg hover:bg-muted/50 transition-colors cursor-pointer group"
                  onClick={() => navigate(`/projects/${p.id}`)}
                >
                  <div className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0" style={{ backgroundColor: `${CATEGORY_COLORS[p.category]}15` }}>
                    <Icon className="w-4 h-4" style={{ color: CATEGORY_COLORS[p.category] }} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">{p.name}</p>
                    <p className="text-xs text-muted-foreground">{p.code} · {p.leaderName} · {p.startDate?.slice(0, 7)} — {p.endDate?.slice(0, 7)}</p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${STATUS_COLORS[p.status] ?? 'bg-gray-100 text-gray-600'}`}>
                      {p.status}
                    </span>
                    <ArrowRight className="w-3.5 h-3.5 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" />
                  </div>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
