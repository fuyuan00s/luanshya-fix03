import { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { getProjects } from '@/api/projects';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select';
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from '@/components/ui/table';
import { Search, Plus, FolderOpen, Microscope, HardHat, Cog, ArrowRight, Filter } from 'lucide-react';
import { YearWheelPicker } from '@/components/YearWheelPicker';
import type { ProjectCategory, ProjectStatus } from '@/types';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { createProject } from '@/api/projects';

const CATEGORY_COLORS: Record<string, string> = {
  '地质研究类': 'bg-blue-100 text-blue-700',
  '采矿工程类': 'bg-amber-100 text-amber-700',
  '选矿工艺类': 'bg-green-100 text-green-700',
  '其他': 'bg-gray-100 text-gray-700',
};

const CATEGORY_ICONS: Record<string, React.ElementType> = {
  '地质研究类': Microscope,
  '采矿工程类': HardHat,
  '选矿工艺类': Cog,
  '其他': FolderOpen,
};

const STATUS_COLORS: Record<string, string> = {
  '在研': 'bg-emerald-100 text-emerald-700',
  '已结题': 'bg-gray-100 text-gray-600',
  '已验收': 'bg-blue-100 text-blue-600',
  '暂停': 'bg-red-100 text-red-600',
};

export default function ProjectList() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { toast } = useToast();

  const [keyword, setKeyword] = useState('');
  const [category, setCategory] = useState<ProjectCategory | 'all'>((searchParams.get('category') as ProjectCategory) || 'all');
  const [status, setStatus] = useState<ProjectStatus | 'all'>('all');
  const [year, setYear] = useState<string>('all');
  const [addOpen, setAddOpen] = useState(false);

  const [newProject, setNewProject] = useState({
    code: '', name: '', category: '地质研究类' as ProjectCategory,
    source: 'KJZX' as const, status: '在研' as ProjectStatus,
    startYear: new Date().getFullYear(), leaderName: '', budget: 0, description: '',
  });

  const { data, isLoading } = useQuery({
    queryKey: ['projects', keyword, category, status, year],
    queryFn: () => getProjects({
      keyword: keyword || undefined,
      category: category === 'all' ? undefined : category,
      status: status === 'all' ? undefined : status,
      year: year === 'all' ? undefined : Number(year),
    }),
  });

  const projects = data?.items ?? [];

  const handleCreate = async () => {
    try {
      await createProject({ ...newProject, endYear: undefined, subProjects: undefined });
      toast({ title: '项目创建成功' });
      setAddOpen(false);
    } catch {
      toast({ title: '创建失败，请连接公司服务器后重试', variant: 'destructive' });
    }
  };

  return (
    <div className="space-y-5">
      {/* 标题 */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">项目管理</h2>
          <p className="text-muted-foreground mt-0.5">管理公司所有科技项目</p>
        </div>
        <Button onClick={() => setAddOpen(true)}>
          <Plus className="w-4 h-4 mr-1.5" />新建项目
        </Button>
      </div>

      {/* 过滤栏 */}
      <Card>
        <CardContent className="p-4 flex flex-wrap gap-3 items-center">
          <Filter className="w-4 h-4 text-muted-foreground shrink-0" />
          <div className="relative flex-1 min-w-[180px]">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="搜索项目名称或编号..."
              className="pl-9"
              value={keyword}
              onChange={e => setKeyword(e.target.value)}
            />
          </div>
          <Select value={category} onValueChange={v => setCategory(v as any)}>
            <SelectTrigger className="w-36">
              <SelectValue placeholder="全部分类" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">全部分类</SelectItem>
              <SelectItem value="地质研究类">地质研究类</SelectItem>
              <SelectItem value="采矿工程类">采矿工程类</SelectItem>
              <SelectItem value="选矿工艺类">选矿工艺类</SelectItem>
              <SelectItem value="其他">其他</SelectItem>
            </SelectContent>
          </Select>
          <Select value={status} onValueChange={v => setStatus(v as any)}>
            <SelectTrigger className="w-28">
              <SelectValue placeholder="全部状态" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">全部状态</SelectItem>
              <SelectItem value="在研">在研</SelectItem>
              <SelectItem value="已结题">已结题</SelectItem>
              <SelectItem value="已验收">已验收</SelectItem>
              <SelectItem value="暂停">暂停</SelectItem>
            </SelectContent>
          </Select>
          <YearWheelPicker value={year} onChange={setYear} />
        </CardContent>
      </Card>

      {/* 项目表格 */}
      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-36">项目编号</TableHead>
                <TableHead>项目名称</TableHead>
                <TableHead className="w-28">分类</TableHead>
                <TableHead className="w-20">状态</TableHead>
                <TableHead className="w-20">立项年度</TableHead>
                <TableHead className="w-20">负责人</TableHead>
                <TableHead className="w-24">预算（万元）</TableHead>
                <TableHead className="w-16"></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                <TableRow>
                  <TableCell colSpan={8} className="text-center py-8 text-muted-foreground">加载中...</TableCell>
                </TableRow>
              ) : projects.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={8} className="text-center py-8 text-muted-foreground">没有找到符合条件的项目</TableCell>
                </TableRow>
              ) : projects.map((p) => {
                const Icon = CATEGORY_ICONS[p.category] ?? FolderOpen;
                return (
                  <TableRow
                    key={p.id}
                    className="cursor-pointer hover:bg-muted/50"
                    onClick={() => navigate(`/projects/${p.id}`)}
                  >
                    <TableCell className="font-mono text-sm">{p.code}</TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Icon className="w-4 h-4 shrink-0 text-muted-foreground" />
                        <span className="line-clamp-2 leading-snug">{p.name}</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${CATEGORY_COLORS[p.category]}`}>
                        {p.category}
                      </span>
                    </TableCell>
                    <TableCell>
                      <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${STATUS_COLORS[p.status]}`}>
                        {p.status}
                      </span>
                    </TableCell>
                    <TableCell>{p.startYear}</TableCell>
                    <TableCell>{p.leaderName ?? '-'}</TableCell>
                    <TableCell>{p.budget ? `${p.budget}` : '-'}</TableCell>
                    <TableCell>
                      <ArrowRight className="w-4 h-4 text-muted-foreground" />
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* 新建项目弹窗 */}
      <Dialog open={addOpen} onOpenChange={setAddOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>新建科技项目</DialogTitle>
          </DialogHeader>
          <div className="grid gap-4 py-2">
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label>项目编号</Label>
                <Input placeholder="如 2026KJZX001" value={newProject.code} onChange={e => setNewProject(p => ({ ...p, code: e.target.value }))} />
              </div>
              <div className="space-y-1.5">
                <Label>立项年度</Label>
                <Input type="number" value={newProject.startYear} onChange={e => setNewProject(p => ({ ...p, startYear: Number(e.target.value) }))} />
              </div>
            </div>
            <div className="space-y-1.5">
              <Label>项目名称</Label>
              <Input placeholder="请输入完整项目名称" value={newProject.name} onChange={e => setNewProject(p => ({ ...p, name: e.target.value }))} />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label>项目分类</Label>
                <Select value={newProject.category} onValueChange={v => setNewProject(p => ({ ...p, category: v as ProjectCategory }))}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="地质研究类">地质研究类</SelectItem>
                    <SelectItem value="采矿工程类">采矿工程类</SelectItem>
                    <SelectItem value="选矿工艺类">选矿工艺类</SelectItem>
                    <SelectItem value="其他">其他</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label>项目来源</Label>
                <Select value={newProject.source} onValueChange={v => setNewProject(p => ({ ...p, source: v as any }))}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="KJZX">KJZX 重点项目</SelectItem>
                    <SelectItem value="KJJH">KJJH 计划项目</SelectItem>
                    <SelectItem value="KJJKH">KJJKH 揭榜挂帅</SelectItem>
                    <SelectItem value="OTHER">其他</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label>负责人姓名</Label>
                <Input placeholder="项目负责人" value={newProject.leaderName} onChange={e => setNewProject(p => ({ ...p, leaderName: e.target.value }))} />
              </div>
              <div className="space-y-1.5">
                <Label>预算（万元）</Label>
                <Input type="number" value={newProject.budget} onChange={e => setNewProject(p => ({ ...p, budget: Number(e.target.value) }))} />
              </div>
            </div>
            <div className="space-y-1.5">
              <Label>项目简介</Label>
              <Input placeholder="简要描述项目内容和目标" value={newProject.description} onChange={e => setNewProject(p => ({ ...p, description: e.target.value }))} />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setAddOpen(false)}>取消</Button>
            <Button onClick={handleCreate}>创建项目</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
