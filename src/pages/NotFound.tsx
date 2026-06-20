import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Home } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center gap-4">
      <p className="text-6xl font-bold text-muted-foreground/30">404</p>
      <p className="text-lg font-medium">页面不存在</p>
      <Button asChild>
        <Link to="/"><Home className="w-4 h-4 mr-2" />返回工作台</Link>
      </Button>
    </div>
  );
}
