import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { getApprovalProjects } from '@/api/projects';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from '@/components/ui/table';
import {
  Dialog, DialogContent, DialogHeader, DialogTitle,
} from '@/components/ui/dialog';
import { Search, ClipboardList, CheckCircle2, XCircle, Clock, Send, AlertCircle } from 'lucide-react';
import type { ApprovalProject, ApprovalStatus } from '@/types';

const CURRENT_YEAR = new Date().getFullYear();

const STATUS_META: Record<ApprovalStatus, { label: string; color: string; icon: React.ElementType }> = {
  '申报中': { label: '申报中', color: 'bg-blue-100 text-blue-700', icon: Send },
  '评审中': { label: '评审中', color: 'bg-amber-100 text-amber-700', icon: Clock },
  '已立项': { label: '已立项', color: 'bg-emerald-100 text-emerald-700', icon: CheckCircle2 },
  '已驳回': { label: '已驳回', color: 'bg-red-100 text-red-700', icon: XCircle },
};

const FLOW_STEPS: { key: ApprovalStatus; label: string }[] = [
  { key: '申报中', label: '提交申报' },
  { key: '评审中', label: '专家评审' },
  { key: '已立项', label: '立项批复' },
];

function StatusBadge({ status }: { status: ApprovalStatus }) {
  const meta = STATUS_META[status];
  const Icon = meta.icon;
  return (
    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium ${meta.color}`}>
      <Icon className="w-3 h-3" />
      {meta.label}
    </span>
  );
}

function StepFlow({ status }: { status: ApprovalStatus }) {
  if (status === '已驳回') {
    return (
      <div className="flex items-center gap-1 text-xs text-red-600">
        <XCircle className="w-3.5 h-3.5" />
        <span>申报已驳回</span>
      </div>
    );
  }
  const activeIndex = FLOW_STEPS.findIndex(s => s.key === status);
  return (
    <div className="flex items-center gap-1">
      {FLOW_STEPS.map((step, i) => (
        <div key={step.key} className="flex items-center gap-1">
          <div className={`flex items-center gap-1 px-1.5 py-0.5 rounded text-xs font-medium ${
            i < activeIndex ? 'bg-emerald-100 text-emerald-700' :
            i === activeIndex ? 'bg-primary text-primary-foreground' :
            'bg-muted text-muted-foreground'
          }`}>
            {i < activeIndex ? <CheckCircle2 className="w-3 h-3" /> : <span className="w-3 h-3 inline-flex items-center justify-center text-[10px]">{i + 1}</span>}
            <span className="hidden sm:inline">{step.label}</span>
          </div>
          {i < FLOW_STEPS.length - 1 && (
            <div className={`h-px w-3 ${i < activeIndex ? 'bg-emerald-400' : 'bg-muted-foreground/30'}`} />
          )}
        </div>
      ))}
    </div>
  );
}

export default function ApprovalManagement() {
  const [keyword, setKeyword] = useState('');
  const [detail, setDetail] = useState<ApprovalProject | null>(null);

  const { data: projects = [] } = useQuery({
    queryKey: ['approval-projects'],
    queryFn: getApprovalProjects,
  });

  const currentYearProjects = projects.filter(p => p.applyYear === CURRENT_YEAR);

  const filtered = currentYearProjects.filter(p =>
    !keyword || p.name.toLowerCase().includes(keyword.toLowerCase()) ||
    p.applicantName.includes(keyword)
  );

  const stats = {
    total: currentYearProjects.length,
    申报中: currentYearProjects.filter(p => p.status === '申报中').length,
    评审中: currentYearProjects.filter(p => p.status === '评审中').length,
    已立项: currentYearProjects.filter(p => p.status === '已立项').length,
    已驳回: currentYearProjects.filter(p => p.status === '已驳回').length,
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">立项管理</h2>
          <p className="text-muted-foreground mt-0.5">{CURRENT_YEAR} 年度科技项目申报进展</p>
        </div>
        <Button>
          <ClipboardList className="w-4 h-4 mr-1.5" />新建申报
        </Button>
      </div>

      {/* 状态统计 */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {([
          { label: '本年申报总数', value: stats.total, color: 'text-foreground', bg: '' },
          { label: '申报中', value: stats.申报中, color: 'text-blue-600', bg: 'bg-blue-50 border-blue-100' },
          { label: '评审中', value: stats.评审中, color: 'text-amber-600', bg: 'bg-amber-50 border-amber-100' },
          { label: '已立项', value: stats.已立项, color: 'text-emerald-600', bg: 'bg-emerald-50 border-emerald-100' },
        ] as const).map(item => (
          <Card key={item.label} className={`border ${item.bg}`}>
            <CardContent className="p-4">
              <p className="text-xs text-muted-foreground">{item.label}</p>
              <p className={`text-3xl font-bold mt-1 ${item.color}`}>{item.value}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* 搜索 */}
      <div className="relative max-w-sm">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <Input
          placeholder="搜索项目名称、负责人..."
          value={keyword}
          onChange={e => setKeyword(e.target.value)}
          className="pl-9"
        />
      </div>

      {/* 项目列表 */}
      <Card>
        <CardHeader className="pb-0">
          <CardTitle className="text-base">申报项目列表</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-[240px]">项目名称</TableHead>
                <TableHead>类别</TableHead>
                <TableHead>负责人</TableHead>
                <TableHead>申报日期</TableHead>
                <TableHead>申请经费(万元)</TableHead>
                <TableHead>申报进度</TableHead>
                <TableHead className="w-20">状态</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.length === 0 && (
                <TableRow>
                  <TableCell colSpan={7} className="text-center text-muted-foreground py-10">暂无申报项目</TableCell>
                </TableRow>
              )}
              {filtered.map(p => (
                <TableRow
                  key={p.id}
                  className="cursor-pointer hover:bg-muted/40"
                  onClick={() => setDetail(p)}
                >
                  <TableCell>
                    <div className="font-medium text-sm leading-tight line-clamp-2">{p.name}</div>
                    {p.code && <div className="text-xs text-muted-foreground font-mono mt-0.5">{p.code}</div>}
                  </TableCell>
                  <TableCell>
                    <span className="text-xs">{p.category}</span>
                  </TableCell>
                  <TableCell className="text-sm">{p.applicantName}</TableCell>
                  <TableCell className="text-sm text-muted-foreground">{p.applyDate}</TableCell>
                  <TableCell className="text-sm font-medium">{p.budget ?? '—'}</TableCell>
                  <TableCell><StepFlow status={p.status} /></TableCell>
                  <TableCell><StatusBadge status={p.status} /></TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* 详情弹窗 */}
      <Dialog open={!!detail} onOpenChange={() => setDetail(null)}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle className="leading-snug text-base">{detail?.name}</DialogTitle>
          </DialogHeader>
          {detail && (
            <div className="space-y-4 text-sm">
              <div className="flex items-center gap-2">
                <StatusBadge status={detail.status} />
                {detail.code && <span className="font-mono text-xs text-muted-foreground">{detail.code}</span>}
              </div>

              {detail.status !== '已驳回' && (
                <div className="bg-muted/40 rounded-lg p-3">
                  <StepFlow status={detail.status} />
                </div>
              )}

              {detail.status === '已驳回' && detail.rejectReason && (
                <div className="bg-red-50 border border-red-100 rounded-lg p-3 flex gap-2">
                  <AlertCircle className="w-4 h-4 text-red-500 shrink-0 mt-0.5" />
                  <div>
                    <p className="text-xs font-medium text-red-700 mb-1">驳回原因</p>
                    <p className="text-xs text-red-600">{detail.rejectReason}</p>
                  </div>
                </div>
              )}

              <div className="grid grid-cols-2 gap-x-6 gap-y-2">
                {[
                  { label: '申报年度', value: String(detail.applyYear) },
                  { label: '负责人', value: detail.applicantName },
                  { label: '承担单位', value: detail.hostUnit },
                  { label: '专项类型', value: detail.specialType ?? '—' },
                  { label: '创新类型', value: detail.innovationType ?? '—' },
                  { label: '专业领域', value: detail.professionalField ?? '—' },
                  { label: '项目类别', value: detail.category },
                  { label: '申请经费', value: detail.budget ? `${detail.budget} 万元` : '—' },
                  { label: '申报日期', value: detail.applyDate },
                  { label: '评审日期', value: detail.reviewDate ?? '—' },
                  { label: '立项日期', value: detail.approvalDate ?? '—' },
                ].map(({ label, value }) => (
                  <div key={label}>
                    <span className="text-muted-foreground">{label}：</span>
                    <span className="font-medium">{value}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
