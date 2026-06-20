import { useState, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { getProject, MOCK_ACHIEVEMENTS } from '@/api/projects';
import { getFileTree, uploadFile, exportProjectZip } from '@/api/files';
import { FileTree } from '@/components/FileTree';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Progress } from '@/components/ui/progress';
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from '@/components/ui/table';
import {
  Dialog, DialogContent, DialogHeader, DialogTitle,
} from '@/components/ui/dialog';
import {
  ArrowLeft, Upload, Archive, FileText, Users,
  Banknote, BookOpen, Layers, Trophy, ChevronRight,
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import type { UploadProgress } from '@/types';

const CATEGORY_COLORS: Record<string, string> = {
  '地质研究类': '#2563eb',
  '采矿工程类': '#d97706',
  '选矿工艺类': '#16a34a',
};

const STATUS_COLORS: Record<string, string> = {
  '在研': 'bg-emerald-100 text-emerald-700',
  '到期': 'bg-amber-100 text-amber-700',
  '终止': 'bg-red-100 text-red-600',
  '已验收': 'bg-blue-100 text-blue-600',
};

const BUDGET_CATEGORIES = ['设备费', '材料费', '技术协作费', '劳务费', '差旅费', '间接费', '其他'];

export default function ProjectDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [uploadTarget, setUploadTarget] = useState<string>('');
  const [uploads, setUploads] = useState<UploadProgress[]>([]);
  const [detailCategory, setDetailCategory] = useState<string | null>(null);

  const { data: project, isLoading: projectLoading } = useQuery({
    queryKey: ['project', id],
    queryFn: () => getProject(id!),
    enabled: !!id,
  });

  const { data: fileTree, refetch: refetchTree } = useQuery({
    queryKey: ['file-tree', id],
    queryFn: () => getFileTree(id!),
    enabled: !!id,
  });

  const projectAchievements = MOCK_ACHIEVEMENTS.filter(a => a.projectId === id);

  const handleUploadClick = (folderPath: string) => {
    setUploadTarget(folderPath);
    fileInputRef.current?.click();
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    if (!files.length || !id) return;

    for (const file of files) {
      try {
        await uploadFile(id, uploadTarget, file, (progress) => {
          setUploads(prev => {
            const existing = prev.findIndex(u => u.fileName === file.name);
            if (existing >= 0) {
              const next = [...prev];
              next[existing] = progress;
              return next;
            }
            return [...prev, progress];
          });
        });
        toast({ title: `${file.name} 上传成功` });
      } catch {
        toast({ title: `${file.name} 上传失败`, description: '请检查服务器连接', variant: 'destructive' });
      }
    }

    setTimeout(() => {
      setUploads([]);
      refetchTree();
    }, 2000);

    e.target.value = '';
  };

  const handleExportZip = async () => {
    if (!project) return;
    toast({ title: '正在生成ZIP文件...' });
    await exportProjectZip(project.id, project.code);
  };

  if (projectLoading) {
    return <div className="flex items-center justify-center h-64 text-muted-foreground">加载中...</div>;
  }

  if (!project) {
    return (
      <div className="flex flex-col items-center justify-center h-64 gap-3">
        <p className="text-muted-foreground">项目不存在</p>
        <Button variant="outline" onClick={() => navigate('/archive')}>返回档案</Button>
      </div>
    );
  }

  const color = CATEGORY_COLORS[project.category] ?? '#6b7280';

  // 支出类目汇总
  const actualByCategory: Record<string, number> = {};
  for (const item of project.expenditureItems ?? []) {
    actualByCategory[item.category] = (actualByCategory[item.category] || 0) + item.amount;
  }

  const detailItems = (project.expenditureItems ?? []).filter(e => e.category === detailCategory);

  return (
    <div className="space-y-5">
      {/* 顶栏 */}
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="icon" onClick={() => navigate('/archive')}>
          <ArrowLeft className="w-4 h-4" />
        </Button>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="font-mono text-sm text-muted-foreground">{project.code}</span>
            <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${STATUS_COLORS[project.status]}`}>
              {project.status}
            </span>
            <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium text-white" style={{ backgroundColor: color }}>
              {project.category}
            </span>
            {project.specialType && (
              <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-muted text-muted-foreground">
                {project.specialType}
              </span>
            )}
          </div>
          <h2 className="text-xl font-bold mt-1 leading-snug">{project.name}</h2>
        </div>
        <div className="flex gap-2 shrink-0">
          <Button variant="outline" size="sm" onClick={() => handleUploadClick('')}>
            <Upload className="w-4 h-4 mr-1.5" />上传文件
          </Button>
          <Button variant="outline" size="sm" onClick={handleExportZip}>
            <Archive className="w-4 h-4 mr-1.5" />导出ZIP
          </Button>
        </div>
      </div>

      {/* 上传进度 */}
      {uploads.length > 0 && (
        <Card>
          <CardContent className="p-4 space-y-2">
            {uploads.map((u) => (
              <div key={u.fileName} className="space-y-1">
                <div className="flex items-center justify-between text-sm">
                  <span className="truncate">{u.fileName}</span>
                  <span className="text-muted-foreground shrink-0 ml-2">
                    {u.status === 'success' ? '✓ 完成' : u.status === 'error' ? '✗ 失败' : `${u.progress}%`}
                  </span>
                </div>
                <Progress value={u.progress} className="h-1.5" />
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      <Tabs defaultValue="files">
        <TabsList>
          <TabsTrigger value="files"><FileText className="w-4 h-4 mr-1.5" />项目材料</TabsTrigger>
          <TabsTrigger value="info"><BookOpen className="w-4 h-4 mr-1.5" />项目信息</TabsTrigger>
          <TabsTrigger value="fund"><Banknote className="w-4 h-4 mr-1.5" />资金情况</TabsTrigger>
          {projectAchievements.length > 0 && (
            <TabsTrigger value="achievements"><Trophy className="w-4 h-4 mr-1.5" />项目成果</TabsTrigger>
          )}
          {project.subProjects?.length ? (
            <TabsTrigger value="sub"><Layers className="w-4 h-4 mr-1.5" />子课题</TabsTrigger>
          ) : null}
        </TabsList>

        {/* 文件树：按阶段分区 */}
        <TabsContent value="files" className="mt-4">
          <div className="space-y-3">
            {/* 阶段说明导航 */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
              {[
                { label: '立项申报书', desc: '申报书、批复文件', color: 'border-blue-200 bg-blue-50/50' },
                { label: '合同及任务书', desc: '合作合同、任务书', color: 'border-purple-200 bg-purple-50/50' },
                { label: '过程管理报告', desc: '阶段报告、检查记录', color: 'border-amber-200 bg-amber-50/50' },
                { label: '验收材料', desc: '验收报告、专家意见', color: 'border-emerald-200 bg-emerald-50/50' },
              ].map(stage => (
                <div key={stage.label} className={`rounded-lg border p-2.5 ${stage.color}`}>
                  <p className="text-xs font-medium">{stage.label}</p>
                  <p className="text-[11px] text-muted-foreground mt-0.5">{stage.desc}</p>
                </div>
              ))}
            </div>

            <Card>
              <CardHeader className="pb-3 flex flex-row items-center justify-between">
                <CardTitle className="text-base">材料文件夹</CardTitle>
                <p className="text-xs text-muted-foreground">点击文件夹图标可上传，点击文件图标可下载</p>
              </CardHeader>
              <CardContent>
                <FileTree
                  nodes={fileTree ?? []}
                  projectId={project.id}
                  onUpload={handleUploadClick}
                />
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* 项目信息 */}
        <TabsContent value="info" className="mt-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-base flex items-center gap-2">
                  <BookOpen className="w-4 h-4" />基本信息
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2.5 text-sm">
                {[
                  { label: '项目编号', value: project.code },
                  { label: '专项类型', value: project.specialType ?? '—' },
                  { label: '创新类型', value: project.innovationType ?? '—' },
                  { label: '专业领域', value: project.professionalField ?? '—' },
                  { label: '项目分类', value: project.category },
                  { label: '项目状态', value: project.status },
                  { label: '开始日期', value: project.startDate },
                  { label: '结束日期', value: project.endDate },
                ].map(({ label, value }) => (
                  <div key={label} className="flex items-center justify-between">
                    <span className="text-muted-foreground">{label}</span>
                    <span className="font-medium">{value}</span>
                  </div>
                ))}
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-base flex items-center gap-2">
                  <Users className="w-4 h-4" />单位及人员
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2.5 text-sm">
                {[
                  { label: '项目负责人', value: project.leaderName ?? '—' },
                  { label: '承担单位', value: project.hostUnit ?? '—' },
                ].map(({ label, value }) => (
                  <div key={label} className="flex items-start justify-between gap-4">
                    <span className="text-muted-foreground shrink-0">{label}</span>
                    <span className="font-medium text-right">{value}</span>
                  </div>
                ))}
                {project.externalPartners?.length ? (
                  <div>
                    <p className="text-muted-foreground mb-1">外部合作单位</p>
                    <div className="space-y-1">
                      {project.externalPartners.map(u => (
                        <div key={u} className="text-xs bg-muted/50 px-2 py-1 rounded">{u}</div>
                      ))}
                    </div>
                  </div>
                ) : null}
              </CardContent>
            </Card>

            {project.description && (
              <Card className="md:col-span-2">
                <CardHeader className="pb-3">
                  <CardTitle className="text-base">项目简介</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground leading-relaxed">{project.description}</p>
                </CardContent>
              </Card>
            )}
          </div>
        </TabsContent>

        {/* 资金情况 */}
        <TabsContent value="fund" className="mt-4">
          <div className="space-y-4">
            {/* 经费汇总 */}
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3">
              {[
                { label: '总预算', value: project.budget, color: 'text-foreground' },
                { label: '集团专项经费', value: project.groupFund, color: 'text-blue-600' },
                { label: '配套经费', value: project.matchingFund, color: 'text-amber-600' },
                { label: '已拨付额度', value: project.paidFund, color: 'text-purple-600' },
                { label: '已支出', value: project.spentBudget, color: 'text-rose-600' },
              ].map(item => (
                <Card key={item.label}>
                  <CardContent className="p-3">
                    <p className="text-xs text-muted-foreground">{item.label}</p>
                    <p className={`text-xl font-bold mt-1 ${item.color}`}>{item.value ?? '—'}</p>
                    {item.value && <p className="text-xs text-muted-foreground">万元</p>}
                  </CardContent>
                </Card>
              ))}
            </div>

            {/* 年度投入 */}
            {project.annualInvestments?.length ? (
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm">年度研发投入</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex gap-4">
                    {project.annualInvestments.map(inv => (
                      <div key={inv.year} className="text-center">
                        <p className="text-xs text-muted-foreground">{inv.year} 年</p>
                        <p className="text-lg font-bold">{inv.amount} <span className="text-xs font-normal text-muted-foreground">万元</span></p>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            ) : null}

            {/* 支出类目（按任务书预算科目格式） */}
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm">支出类目明细
                  <span className="font-normal text-muted-foreground ml-2 text-xs">点击有支出的类目查看凭证详情</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
                  {BUDGET_CATEGORIES.map(cat => {
                    const actual = actualByCategory[cat] ?? 0;
                    return (
                      <button
                        key={cat}
                        onClick={() => { if (actual > 0) setDetailCategory(cat); }}
                        className={`text-left p-3 rounded-lg border transition-colors ${actual > 0 ? 'hover:bg-primary/5 hover:border-primary/30 cursor-pointer' : 'opacity-50 cursor-default'} bg-background`}
                      >
                        <p className="text-xs text-muted-foreground">{cat}</p>
                        <p className="text-lg font-bold mt-0.5">{actual > 0 ? `${actual} 万` : '—'}</p>
                        {actual > 0 && (
                          <p className="text-[10px] text-primary mt-1 flex items-center gap-0.5">
                            查看明细 <ChevronRight className="w-3 h-3" />
                          </p>
                        )}
                      </button>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* 项目成果 */}
        {projectAchievements.length > 0 && (
          <TabsContent value="achievements" className="mt-4">
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-base">项目相关成果</CardTitle>
              </CardHeader>
              <CardContent className="p-0">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="w-24">类型</TableHead>
                      <TableHead>成果名称</TableHead>
                      <TableHead className="w-32">作者</TableHead>
                      <TableHead className="w-24">日期</TableHead>
                      <TableHead>状态/说明</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {projectAchievements.map(a => (
                      <TableRow key={a.id}>
                        <TableCell>
                          <span className="text-xs bg-muted px-2 py-0.5 rounded">{a.type}</span>
                        </TableCell>
                        <TableCell className="text-sm font-medium">{a.title}</TableCell>
                        <TableCell className="text-xs text-muted-foreground">{a.authors ?? '—'}</TableCell>
                        <TableCell className="text-xs text-muted-foreground">{a.date}</TableCell>
                        <TableCell className="text-xs text-muted-foreground">
                          {a.status ?? ''}{a.level ? ` · ${a.level}` : ''}{a.journal ? ` · ${a.journal}` : ''}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>
        )}

        {/* 子课题 */}
        {project.subProjects?.length ? (
          <TabsContent value="sub" className="mt-4">
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-base">子课题列表</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {project.subProjects.map((sub, i) => (
                    <div key={i} className="flex items-center gap-3 p-3 rounded-lg bg-muted/40">
                      <div className="w-6 h-6 rounded-full bg-primary/10 text-primary flex items-center justify-center text-xs font-bold shrink-0">
                        {i + 1}
                      </div>
                      <span className="text-sm">{sub}</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        ) : null}
      </Tabs>

      {/* 支出明细弹窗 */}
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

      <input
        ref={fileInputRef}
        type="file"
        multiple
        className="hidden"
        onChange={handleFileChange}
      />
    </div>
  );
}
