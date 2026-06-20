import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/use-auth';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { FlaskConical, LogIn } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

export default function Auth() {
  const [empId, setEmpId] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { signIn } = useAuth();
  const { toast } = useToast();

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!empId.trim()) {
      toast({ title: '请输入工号', variant: 'destructive' });
      return;
    }
    setLoading(true);
    const result = signIn(empId.trim());
    setLoading(false);
    if (result.success && result.employee) {
      toast({ title: '登录成功', description: `欢迎，${result.employee.cn_name}（${result.employee.dept}）` });
      navigate('/');
    } else {
      toast({ title: '登录失败', description: result.error || '工号不存在', variant: 'destructive' });
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4">
      <div className="w-full max-w-md space-y-6">
        {/* 公司标识 */}
        <div className="text-center space-y-1">
          <p className="text-sm text-muted-foreground font-medium tracking-wide uppercase">
            China Nonferrous Luanshya Copper
          </p>
          <h1 className="text-2xl font-bold text-foreground">中色卢安夏铜业有限公司</h1>
        </div>

        <Card className="shadow-lg">
          <CardHeader className="text-center space-y-3 pb-4">
            <div className="mx-auto w-14 h-14 rounded-2xl bg-primary flex items-center justify-center">
              <FlaskConical className="w-8 h-8 text-primary-foreground" />
            </div>
            <CardTitle className="text-xl">科技项目管理平台</CardTitle>
            <CardDescription>请使用工号登录</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleLogin} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="empId">工号</Label>
                <Input
                  id="empId"
                  type="text"
                  value={empId}
                  onChange={(e) => setEmpId(e.target.value)}
                  placeholder="请输入您的工号（如：098002）"
                  autoComplete="off"
                  autoFocus
                />
              </div>
              <Button type="submit" className="w-full" disabled={loading}>
                <LogIn className="w-4 h-4 mr-2" />
                {loading ? '登录中...' : '登录'}
              </Button>
            </form>
            <p className="mt-4 text-center text-xs text-muted-foreground">
              仅限中方员工使用 · 如有问题请联系信息智能部
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
