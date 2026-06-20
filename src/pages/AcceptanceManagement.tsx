import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { getAcceptanceProjects } from '@/api/projects';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from '@/components/ui/table';
import {
  Dialog, DialogContent, DialogHeader, DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { CheckCircle2, XCircle, Clock, ClipboardCheck, Users } from 'lucide-react';
import type { AcceptanceProject, AcceptanceConclusion } from '@/types';

const CONCLUSION_META: Record<AcceptanceConclusion, { label: string; color: string; icon: React.ElementType }> = {
  '待验收': { label: '待验收', color: 'bg-amber-100 text-amber-700', icon: Clock },
  '验收通过': { label: '验收通过', color: 'bg-emerald-100 text-emerald-700', icon: CheckCircle2 },
  '结题': { label: '结题', color: 'bg-blue-100 text-blue-700', icon: CheckCircle2 },
  '不通过': { label: '不通过', color: 'bg-red-100 text-red-600', icon: XCircle },
};

function ConclusionBadge({ conclusion }: { conclusion: AcceptanceConclusion }) {
  const meta = CONCLUSION_META[conclusion];
  const Icon = meta.icon;
  return (
    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium ${meta.color}`}>
      <Icon className="w-3 h-3" />
      {meta.label}
    </span>
  );
}

export default function AcceptanceManagement() {
  const [detail, setDetail] = useState<AcceptanceProject | null>(null);

  const { data: projects = [] } = useQuery({
    queryKey: ['acceptance-projects'],
    queryFn: getAcceptanceProjects,
  });

  const stats = {
    待验收: projects.filter(p => p.conclusion === '待验收').length,
    验收通过: projects.filter(p => p.conclusion === '验收通过').length,
    结题: projects.filter(p => p.conclusion === '结题').length,
    不通过: projects.filter(p => p.conclusion === '不通过').length,
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">验收管理</h2>
          <p className="text-muted-foreground mt-0.5">科技项目结题验收流程管理</p>
        </div>
        <Button variant="outline">
          <ClipboardCheck className="w-4 h-4 mr-1.5" />提交验收申请
        </Button>
      </div>

      {/* 状态统计 */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {([
          { label: '待验收', value: stats.待验收, color: 'text-amber-600', bg: 'bg-amber-50 border-amber-100' },
          { label: '验收通过', value: stats.验收通过, color: 'text-emerald-600', bg: 'bg-emerald-50 border-emerald-100' },
          { label: '结题', value: stats.结题, color: 'text-blue-600', bg: 'bg-blue-50 border-blue-100' },
          { label: '不通过', value: stats.不通过, color: 'text-red-500', bg: 'bg-red-50 border-red-100' },
        ] as const).map(item => (
          <Card key={item.label} className={`border ${item.bg}`}>
            <CardContent className="p-4">
              <p className="text-xs text-muted-foreground">{item.label}</p>
              <p className={`text-3xl font-bold mt-1 ${item.color}`}>{item.value}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* 说明 */}
      <div className="bg-muted/50 rounded-lg p-3 text-sm text-muted-foreground flex gap-2">
        <ClipboardCheck className="w-4 h-4 shrink-0 mt-0.5" />
        <div>验收结论分为：<strong className="text-foreground">验收通过</strong>、<strong className="text-foreground">结题</strong>、<strong className="text-foreground">不通过</strong>三类。
          项目负责人在项目到期前提交验收材料，管理部门组织专家评审后出具验收结论。
        </div>
      </div>

      {/* 验收项目列表 */}
      <Card>
        <CardHeader className="pb-0">
          <CardTitle className="text-base">验收项目列表</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-[120px]">项目编号</TableHead>
                <TableHead>项目名称</TableHead>
                <TableHead>类别</TableHead>
                <TableHead>负责人</TableHead>
                <TableHead>到期日期</TableHead>
                <TableHead>提交日期</TableHead>
                <TableHead>专家组</TableHead>
                <TableHead>验收结论</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {projects.length === 0 && (
                <TableRow>
                  <TableCell colSpan={8} className="text-center text-muted-foreground py-10">暂无待验收项目</TableCell>
                </TableRow>
              )}
              {projects.map(p => (
                <TableRow
                  key={p.id}
                  className="cursor-pointer hover:bg-muted/40"
                  onClick={() => setDetail(p)}
                >
                  <TableCell className="font-mono text-xs text-muted-foreground">{p.projectCode}</TableCell>
                  <TableCell>
                    <div className="font-medium text-sm leading-tight">{p.projectName}</div>
                  </TableCell>
                  <TableCell className="text-xs">{p.category}</TableCell>
                  <TableCell className="text-sm">{p.leaderName}</TableCell>
                  <TableCell className="text-sm text-muted-foreground">{p.endDate}</TableCell>
                  <TableCell className="text-sm text-muted-foreground">{p.submitDate ?? '—'}</TableCell>
                  <TableCell>
                    {p.experts?.length ? (
                      <div className="flex items-center gap-1 text-xs text-muted-foreground">
                        <Users className="w-3 h-3" />
                        {p.experts.join('、')}
                      </div>
                    ) : '—'}
                  </TableCell>
                  <TableCell><ConclusionBadge conclusion={p.conclusion} /></TableCell>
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
            <DialogTitle className="text-base leading-snug">{detail?.projectName}</DialogTitle>
          </DialogHeader>
          {detail && (
            <div className="space-y-4 text-sm">
              <div className="flex items-center gap-2">
                <ConclusionBadge conclusion={detail.conclusion} />
                <span className="font-mono text-xs text-muted-foreground">{detail.projectCode}</span>
              </div>
              <div className="grid grid-cols-2 gap-x-6 gap-y-2">
                {[
                  { label: '项目类别', value: detail.category },
                  { label: '项目负责人', value: detail.leaderName },
                  { label: '到期日期', value: detail.endDate },
                  { label: '材料提交日期', value: detail.submitDate ?? '未提交' },
                  { label: '评审日期', value: detail.reviewDate ?? '未安排' },
                ].map(({ label, value }) => (
                  <div key={label}>
                    <span className="text-muted-foreground">{label}：</span>
                    <span className="font-medium">{value}</span>
                  </div>
                ))}
              </div>
              {detail.experts?.length ? (
                <div>
                  <p className="text-muted-foreground mb-1">评审专家组：</p>
                  <div className="flex flex-wrap gap-1">
                    {detail.experts.map(e => (
                      <span key={e} className="bg-muted px-2 py-0.5 rounded text-xs">{e}</span>
                    ))}
                  </div>
                </div>
              ) : null}
              {detail.remarks && (
                <div className="bg-muted/50 rounded-lg p-3 text-xs text-muted-foreground">{detail.remarks}</div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
