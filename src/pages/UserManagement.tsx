import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Search } from 'lucide-react';
import { EMPLOYEES } from '@/data/employees';

const DEPT_GROUPS = [...new Set(EMPLOYEES.map(e => e.dept))].sort();

export default function UserManagement() {
  const [keyword, setKeyword] = useState('');
  const [dept, setDept] = useState('all');

  const filtered = EMPLOYEES.filter(e => {
    const kw = keyword.toLowerCase();
    const matchKw = !kw || e.cn_name.toLowerCase().includes(kw) || e.emp_id.includes(kw) || e.en_name.toLowerCase().includes(kw);
    const matchDept = dept === 'all' || e.dept === dept;
    return matchKw && matchDept;
  });

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-2xl font-bold">用户管理</h2>
        <p className="text-muted-foreground mt-0.5">中方员工信息管理，共 {EMPLOYEES.length} 人</p>
      </div>

      <Card>
        <CardContent className="p-4 flex gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="搜索姓名、工号..."
              className="pl-9"
              value={keyword}
              onChange={e => setKeyword(e.target.value)}
            />
          </div>
          <Select value={dept} onValueChange={setDept}>
            <SelectTrigger className="w-36">
              <SelectValue placeholder="全部部门" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">全部部门</SelectItem>
              {DEPT_GROUPS.map(d => (
                <SelectItem key={d} value={d}>{d}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-24">工号</TableHead>
                <TableHead className="w-24">姓名</TableHead>
                <TableHead>英文名</TableHead>
                <TableHead className="w-28">部门</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((e) => (
                <TableRow key={e.emp_id}>
                  <TableCell className="font-mono">{e.emp_id}</TableCell>
                  <TableCell className="font-medium">{e.cn_name}</TableCell>
                  <TableCell className="text-muted-foreground">{e.en_name}</TableCell>
                  <TableCell>
                    <Badge variant="secondary" className="text-xs">{e.dept}</Badge>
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
