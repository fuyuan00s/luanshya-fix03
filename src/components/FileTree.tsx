import { useState } from 'react';
import { ChevronRight, Folder, FolderOpen, File, Download, Upload, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { downloadFile } from '@/api/files';
import type { FileTreeNode } from '@/types';

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}

function getFileIcon(name: string): string {
  const ext = name.split('.').pop()?.toLowerCase();
  const icons: Record<string, string> = {
    pdf: '📄', docx: '📝', doc: '📝', xlsx: '📊', xls: '📊',
    pptx: '📋', ppt: '📋', zip: '🗜️', jpg: '🖼️', jpeg: '🖼️',
    png: '🖼️', JPG: '🖼️',
  };
  return icons[ext ?? ''] ?? '📁';
}

interface FileNodeProps {
  node: FileTreeNode;
  projectId: string;
  depth?: number;
  onUpload?: (path: string) => void;
  onDelete?: (path: string) => void;
}

function FileNode({ node, projectId, depth = 0, onUpload, onDelete }: FileNodeProps) {
  const [open, setOpen] = useState(depth === 0);

  if (node.type === 'file') {
    return (
      <div
        className={cn(
          'flex items-center gap-2 px-2 py-1.5 rounded-md text-sm group hover:bg-muted/60 transition-colors',
        )}
        style={{ paddingLeft: `${depth * 16 + 8}px` }}
      >
        <span className="text-base shrink-0">{getFileIcon(node.name)}</span>
        <span className="flex-1 truncate text-foreground/90">{node.name}</span>
        {node.size && <span className="text-xs text-muted-foreground shrink-0">{formatBytes(node.size)}</span>}
        <div className="hidden group-hover:flex items-center gap-1 shrink-0">
          <Button
            variant="ghost"
            size="icon"
            className="h-6 w-6"
            onClick={() => downloadFile(projectId, node.path)}
            title="下载"
          >
            <Download className="w-3.5 h-3.5" />
          </Button>
          {onDelete && (
            <Button
              variant="ghost"
              size="icon"
              className="h-6 w-6 text-destructive"
              onClick={() => onDelete(node.path)}
              title="删除"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </Button>
          )}
        </div>
      </div>
    );
  }

  return (
    <div>
      <button
        onClick={() => setOpen(!open)}
        className={cn(
          'w-full flex items-center gap-2 px-2 py-1.5 rounded-md text-sm hover:bg-muted/60 transition-colors group',
        )}
        style={{ paddingLeft: `${depth * 16 + 8}px` }}
      >
        <ChevronRight className={cn('w-3.5 h-3.5 shrink-0 transition-transform text-muted-foreground', open && 'rotate-90')} />
        {open ? (
          <FolderOpen className="w-4 h-4 shrink-0 text-amber-500" />
        ) : (
          <Folder className="w-4 h-4 shrink-0 text-amber-500" />
        )}
        <span className="flex-1 text-left font-medium">{node.name}</span>
        {onUpload && (
          <span
            className="hidden group-hover:flex"
            onClick={(e) => { e.stopPropagation(); onUpload(node.path); }}
          >
            <Button variant="ghost" size="icon" className="h-6 w-6" title="上传文件到此文件夹">
              <Upload className="w-3.5 h-3.5" />
            </Button>
          </span>
        )}
        {node.children !== undefined && (
          <span className="text-xs text-muted-foreground shrink-0 mr-1">
            {node.children.length} 项
          </span>
        )}
      </button>
      {open && node.children && node.children.length > 0 && (
        <div>
          {node.children.map((child) => (
            <FileNode
              key={child.path}
              node={child}
              projectId={projectId}
              depth={depth + 1}
              onUpload={onUpload}
              onDelete={onDelete}
            />
          ))}
        </div>
      )}
      {open && node.children?.length === 0 && (
        <p className="text-xs text-muted-foreground py-1" style={{ paddingLeft: `${(depth + 2) * 16 + 8}px` }}>
          <File className="w-3 h-3 inline mr-1" />暂无文件
        </p>
      )}
    </div>
  );
}

interface FileTreeProps {
  nodes: FileTreeNode[];
  projectId: string;
  onUpload?: (folderPath: string) => void;
  onDelete?: (filePath: string) => void;
}

export function FileTree({ nodes, projectId, onUpload, onDelete }: FileTreeProps) {
  if (!nodes.length) {
    return (
      <div className="text-center py-8 text-muted-foreground text-sm">
        <Folder className="w-10 h-10 mx-auto mb-2 opacity-30" />
        暂无文件，请上传材料
      </div>
    );
  }

  return (
    <div className="space-y-0.5">
      {nodes.map((node) => (
        <FileNode
          key={node.path}
          node={node}
          projectId={projectId}
          onUpload={onUpload}
          onDelete={onDelete}
        />
      ))}
    </div>
  );
}
