import { useRef, useEffect, useState } from 'react';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Button } from '@/components/ui/button';
import { ChevronDown, X } from 'lucide-react';
import { cn } from '@/lib/utils';

const YEARS = Array.from({ length: 100 }, (_, i) => 2000 + i);
const ITEM_H = 36; // px per row

interface YearWheelPickerProps {
  value: string;           // 'all' 或 年份字符串
  onChange: (v: string) => void;
  placeholder?: string;
}

export function YearWheelPicker({ value, onChange, placeholder = '全部年度' }: YearWheelPickerProps) {
  const [open, setOpen] = useState(false);
  const listRef = useRef<HTMLDivElement>(null);

  const selectedYear = value === 'all' ? null : Number(value);

  // 打开时滚动到已选年份
  useEffect(() => {
    if (!open || !listRef.current) return;
    const idx = selectedYear ? YEARS.indexOf(selectedYear) : YEARS.indexOf(new Date().getFullYear());
    if (idx >= 0) {
      listRef.current.scrollTop = idx * ITEM_H - ITEM_H * 2;
    }
  }, [open, selectedYear]);

  const handleSelect = (year: number) => {
    onChange(String(year));
    setOpen(false);
  };

  const handleClear = (e: React.MouseEvent) => {
    e.stopPropagation();
    onChange('all');
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          className="w-28 justify-between font-normal"
        >
          <span className={cn(!selectedYear && 'text-muted-foreground')}>
            {selectedYear ? `${selectedYear}年` : placeholder}
          </span>
          <div className="flex items-center gap-0.5">
            {selectedYear && (
              <span
                onClick={handleClear}
                className="hover:bg-muted rounded p-0.5"
              >
                <X className="w-3 h-3" />
              </span>
            )}
            <ChevronDown className="w-3.5 h-3.5 opacity-50" />
          </div>
        </Button>
      </PopoverTrigger>

      <PopoverContent className="w-36 p-0 overflow-hidden" align="start">
        {/* 标题 */}
        <div className="px-3 py-2 border-b text-xs font-medium text-muted-foreground bg-muted/40">
          选择年度
        </div>

        {/* 滚轮区域 */}
        <div className="relative">
          {/* 高亮中间条 */}
          <div
            className="absolute left-0 right-0 pointer-events-none z-10 border-y-2 border-primary/30 bg-primary/5"
            style={{ top: ITEM_H * 2, height: ITEM_H }}
          />
          <div
            ref={listRef}
            className="overflow-y-auto"
            style={{ height: ITEM_H * 5 }}   // 显示5行
          >
            {/* 顶部空白占位，使第一项能滚到中间 */}
            <div style={{ height: ITEM_H * 2 }} />
            {YEARS.map((year) => (
              <div
                key={year}
                onClick={() => handleSelect(year)}
                className={cn(
                  'flex items-center justify-center text-sm cursor-pointer transition-colors select-none',
                  year === selectedYear
                    ? 'text-primary font-bold'
                    : 'text-foreground/80 hover:text-foreground hover:bg-muted/50',
                )}
                style={{ height: ITEM_H }}
              >
                {year}
              </div>
            ))}
            {/* 底部空白占位 */}
            <div style={{ height: ITEM_H * 2 }} />
          </div>
        </div>

        {/* 底部"全部年度"清除选项 */}
        <div
          className="px-3 py-2 border-t text-xs text-center text-muted-foreground hover:bg-muted/50 cursor-pointer transition-colors"
          onClick={() => { onChange('all'); setOpen(false); }}
        >
          全部年度（不限）
        </div>
      </PopoverContent>
    </Popover>
  );
}
