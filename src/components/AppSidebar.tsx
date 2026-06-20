import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  FolderOpen,
  BarChart3,
  Users,
  ChevronLeft,
  ChevronRight,
  FlaskConical,
  Microscope,
  HardHat,
  Cog,
  ClipboardList,
  Archive,
  ClipboardCheck,
  Banknote,
  Trophy,
} from 'lucide-react';
import { cn } from '@/lib/utils';

const navItems = [
  { title: '工作台', url: '/', icon: LayoutDashboard, exact: true },
  {
    title: '项目管理',
    icon: FolderOpen,
    children: [
      { title: '立项管理', url: '/approval', icon: ClipboardList },
      { title: '项目档案', url: '/archive', icon: Archive },
      { title: '过程管理', url: '/projects', icon: FolderOpen },
      { title: '验收管理', url: '/acceptance', icon: ClipboardCheck },
    ],
  },
  {
    title: '分类浏览',
    icon: Microscope,
    children: [
      { title: '地质研究类', url: '/archive?category=地质研究类', icon: Microscope },
      { title: '采矿工程类', url: '/archive?category=采矿工程类', icon: HardHat },
      { title: '选矿工艺类', url: '/archive?category=选矿工艺类', icon: Cog },
    ],
  },
  { title: '资金管理', url: '/funds', icon: Banknote },
  { title: '成果管理', url: '/achievements', icon: Trophy },
  { title: '统计报表', url: '/reports', icon: BarChart3 },
  { title: '用户管理', url: '/users', icon: Users },
];

export function AppSidebar() {
  const [collapsed, setCollapsed] = useState(false);
  const [expandedGroups, setExpandedGroups] = useState<string[]>(['项目管理']);
  const location = useLocation();

  const toggleGroup = (title: string) => {
    setExpandedGroups(prev =>
      prev.includes(title) ? prev.filter(g => g !== title) : [...prev, title]
    );
  };

  const isActive = (url: string, exact = false) => {
    if (exact) return location.pathname === url;
    const [path, query] = url.split('?');
    if (query) {
      return location.pathname === path && location.search.includes(query.split('=')[1]);
    }
    return location.pathname.startsWith(path);
  };

  return (
    <aside
      className={cn(
        'flex flex-col bg-sidebar text-sidebar-foreground border-r border-sidebar-border transition-all duration-200 shrink-0',
        collapsed ? 'w-14' : 'w-56'
      )}
    >
      {/* Logo */}
      <div className="flex items-center gap-2.5 px-3 h-14 border-b border-sidebar-border">
        <div className="w-8 h-8 rounded-lg bg-accent flex items-center justify-center shrink-0">
          <FlaskConical className="w-5 h-5 text-accent-foreground" />
        </div>
        {!collapsed && (
          <div className="overflow-hidden leading-tight">
            <p className="text-sm font-bold truncate">科技项目管理</p>
            <p className="text-[10px] opacity-60 truncate">中色卢安夏铜业</p>
          </div>
        )}
      </div>

      {/* Nav */}
      <nav className="flex-1 py-3 overflow-y-auto">
        {navItems.map((item) => {
          if ('children' in item) {
            const expanded = expandedGroups.includes(item.title);
            return (
              <div key={item.title}>
                <button
                  onClick={() => !collapsed && toggleGroup(item.title)}
                  className={cn(
                    'w-full flex items-center gap-2.5 px-3 py-2 text-sm transition-colors hover:bg-sidebar-accent/50',
                    collapsed && 'justify-center'
                  )}
                >
                  <item.icon className="w-4 h-4 shrink-0" />
                  {!collapsed && (
                    <>
                      <span className="flex-1 text-left">{item.title}</span>
                      <ChevronRight className={cn('w-3 h-3 transition-transform', expanded && 'rotate-90')} />
                    </>
                  )}
                </button>
                {!collapsed && expanded && (
                  <div className="ml-4 border-l border-sidebar-border/50 pl-1 mb-1">
                    {item.children.map((child) => (
                      <Link
                        key={child.url}
                        to={child.url}
                        className={cn(
                          'flex items-center gap-2 px-3 py-1.5 rounded-md text-xs transition-colors',
                          isActive(child.url)
                            ? 'bg-sidebar-accent text-sidebar-accent-foreground font-medium'
                            : 'hover:bg-sidebar-accent/40 text-sidebar-foreground/70'
                        )}
                      >
                        <child.icon className="w-3.5 h-3.5 shrink-0" />
                        {child.title}
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            );
          }

          return (
            <Link
              key={item.url}
              to={item.url}
              className={cn(
                'flex items-center gap-2.5 px-3 py-2 text-sm transition-colors mx-1 rounded-md',
                isActive(item.url, item.exact)
                  ? 'bg-sidebar-accent text-sidebar-accent-foreground font-medium'
                  : 'hover:bg-sidebar-accent/50 text-sidebar-foreground/80',
                collapsed && 'justify-center'
              )}
            >
              <item.icon className="w-4 h-4 shrink-0" />
              {!collapsed && <span>{item.title}</span>}
            </Link>
          );
        })}
      </nav>

      {/* Collapse */}
      <button
        onClick={() => setCollapsed(!collapsed)}
        className="flex items-center justify-center h-9 border-t border-sidebar-border hover:bg-sidebar-accent/50 transition-colors"
      >
        {collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
      </button>
    </aside>
  );
}
