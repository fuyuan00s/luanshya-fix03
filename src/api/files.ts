import { apiClient } from './client';
import type { FileTreeNode, UploadProgress } from '@/types';

// Mock 文件树数据（根据实际文件夹结构生成）
const MOCK_FILE_TREES: Record<string, FileTreeNode[]> = {
  '1': [
    {
      name: '立项材料', path: '立项材料', type: 'folder', children: [
        { name: '2023KJZX026-项目任务书-卢安夏铜矿床含铜矿物形态-粒度定量分析及成矿机制研究.pdf', path: '立项材料/任务书.pdf', type: 'file', size: 2048000, mimeType: 'application/pdf', uploadedAt: '2023-03-01T00:00:00Z' },
        { name: '2023年度科技立项批复', path: '立项材料/2023年度科技立项批复', type: 'folder', children: [
          { name: '关于2023年度集团公司科技项目立项的通知.pdf', path: '立项材料/2023年度科技立项批复/立项通知.pdf', type: 'file', size: 512000, mimeType: 'application/pdf', uploadedAt: '2023-03-15T00:00:00Z' },
          { name: '立项批复.pdf', path: '立项材料/2023年度科技立项批复/立项批复.pdf', type: 'file', size: 256000, mimeType: 'application/pdf', uploadedAt: '2023-03-15T00:00:00Z' },
        ]},
      ]
    },
    {
      name: '合同及发票', path: '合同及发票', type: 'folder', children: [
        { name: 'TEC-SVC-2025-033 委托测试分析合同.pdf', path: '合同及发票/合同.pdf', type: 'file', size: 1024000, mimeType: 'application/pdf', uploadedAt: '2025-01-10T00:00:00Z' },
        { name: '形式发票-中科院-含铜矿物形态粒度定量分析.pdf', path: '合同及发票/发票.pdf', type: 'file', size: 512000, mimeType: 'application/pdf', uploadedAt: '2025-01-15T00:00:00Z' },
      ]
    },
    {
      name: '阶段材料', path: '阶段材料', type: 'folder', children: [
        { name: '中期评审（2026.4.23）', path: '阶段材料/中期评审', type: 'folder', children: [
          { name: '项目中期汇报会议安排.xlsx', path: '阶段材料/中期评审/会议安排.xlsx', type: 'file', size: 128000, mimeType: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', uploadedAt: '2026-04-20T00:00:00Z' },
          { name: '会议纪要.docx', path: '阶段材料/中期评审/会议纪要.docx', type: 'file', size: 256000, mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', uploadedAt: '2026-04-24T00:00:00Z' },
          { name: '0423-中期评审意见及专家费.zip', path: '阶段材料/中期评审/评审材料.zip', type: 'file', size: 5120000, mimeType: 'application/zip', uploadedAt: '2026-04-25T00:00:00Z' },
        ]},
        { name: '分析测试报告.pdf', path: '阶段材料/分析测试报告.pdf', type: 'file', size: 3072000, mimeType: 'application/pdf', uploadedAt: '2025-08-01T00:00:00Z' },
        { name: '卢安夏铜矿床含铜矿物形态-粒度定量分析及成矿机制研究-中期汇报.pptx', path: '阶段材料/中期汇报.pptx', type: 'file', size: 10240000, mimeType: 'application/vnd.openxmlformats-officedocument.presentationml.presentation', uploadedAt: '2026-04-22T00:00:00Z' },
      ]
    },
    {
      name: '验收材料', path: '验收材料', type: 'folder', children: []
    },
  ],
  '2': [
    { name: '立项材料', path: '立项材料', type: 'folder', children: [
      { name: '2023年度科技立项批复', path: '立项材料/立项批复', type: 'folder', children: [
        { name: '关于2023年度集团公司科技项目立项的通知.pdf', path: '立项材料/立项批复/立项通知.pdf', type: 'file', size: 512000, mimeType: 'application/pdf', uploadedAt: '2023-03-15T00:00:00Z' },
      ]},
    ]},
    { name: '合同及发票', path: '合同及发票', type: 'folder', children: [
      { name: 'TEC-SVC-2025-018 样品分析测试合同.PDF', path: '合同及发票/合同.PDF', type: 'file', size: 1536000, mimeType: 'application/pdf', uploadedAt: '2025-07-25T00:00:00Z' },
      { name: '形式发票-桂林院-外检20万人民币.pdf', path: '合同及发票/发票.pdf', type: 'file', size: 512000, mimeType: 'application/pdf', uploadedAt: '2025-07-22T00:00:00Z' },
    ]},
    { name: '阶段材料', path: '阶段材料', type: 'folder', children: [
      { name: '2025年度汇报-卢安夏盆地含矿层地球化学对比研究.docx', path: '阶段材料/2025年度汇报.docx', type: 'file', size: 512000, mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', uploadedAt: '2025-12-01T00:00:00Z' },
      { name: 'Rock Sample202504.xlsx', path: '阶段材料/Rock Sample202504.xlsx', type: 'file', size: 256000, mimeType: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', uploadedAt: '2025-04-30T00:00:00Z' },
      { name: '标本', path: '阶段材料/标本', type: 'folder', children: [
        { name: '标本照片若干(JPG)', path: '阶段材料/标本/照片', type: 'folder', children: [] },
      ]},
    ]},
    { name: '验收材料', path: '验收材料', type: 'folder', children: [] },
  ],
  '3': [
    { name: '1-立项', path: '1-立项', type: 'folder', children: [
      { name: '批复', path: '1-立项/批复', type: 'folder', children: [] },
      { name: '报集团公司立项', path: '1-立项/报集团公司立项', type: 'folder', children: [] },
    ]},
    { name: '2-合同及发票', path: '2-合同及发票', type: 'folder', children: [
      { name: '课题1-十五冶-合同及发票', path: '2-合同及发票/课题1-十五冶', type: 'folder', children: [] },
      { name: '课题2-恒大-合同及发票', path: '2-合同及发票/课题2-恒大', type: 'folder', children: [] },
      { name: '课题3-恩菲、桂林院-合同及发票', path: '2-合同及发票/课题3-恩菲桂林院', type: 'folder', children: [] },
      { name: '课题4-北科大-合同及发票', path: '2-合同及发票/课题4-北科大', type: 'folder', children: [] },
    ]},
    { name: '3-阶段材料', path: '3-阶段材料', type: 'folder', children: [
      { name: '课题1——15MCC', path: '3-阶段材料/课题1', type: 'folder', children: [] },
      { name: '课题2——恒大江海', path: '3-阶段材料/课题2', type: 'folder', children: [] },
      { name: '课题3——恩菲、桂林院', path: '3-阶段材料/课题3', type: 'folder', children: [] },
      { name: '课题4——北科大', path: '3-阶段材料/课题4', type: 'folder', children: [] },
    ]},
    { name: '4-验收', path: '4-验收', type: 'folder', children: [] },
  ],
  '4': [
    { name: '立项材料', path: '立项材料', type: 'folder', children: [] },
    { name: '合同及发票', path: '合同及发票', type: 'folder', children: [] },
    { name: '阶段材料', path: '阶段材料', type: 'folder', children: [
      { name: '中期评审意见', path: '阶段材料/中期评审意见', type: 'folder', children: [] },
      { name: '铜采出资源智能拣选精细化绿色化利用技术与工艺研中期报告.pptx', path: '阶段材料/中期报告.pptx', type: 'file', size: 8192000, mimeType: 'application/vnd.openxmlformats-officedocument.presentationml.presentation', uploadedAt: '2026-03-01T00:00:00Z' },
    ]},
    { name: '结题验收', path: '结题验收', type: 'folder', children: [] },
  ],
  '5': [
    { name: '立项材料', path: '立项材料', type: 'folder', children: [] },
    { name: '合同及发票', path: '合同及发票', type: 'folder', children: [] },
    { name: '阶段材料', path: '阶段材料', type: 'folder', children: [] },
  ],
};

export async function getFileTree(projectId: string): Promise<FileTreeNode[]> {
  try {
    const { data } = await apiClient.get(`/projects/${projectId}/files/tree`);
    return data.data;
  } catch {
    return MOCK_FILE_TREES[projectId] ?? [];
  }
}

export async function uploadFile(
  projectId: string,
  folderPath: string,
  file: File,
  onProgress?: (progress: UploadProgress) => void,
): Promise<void> {
  const formData = new FormData();
  formData.append('file', file);
  formData.append('path', folderPath);

  onProgress?.({ fileName: file.name, progress: 0, status: 'uploading' });

  try {
    await apiClient.post(`/projects/${projectId}/files/upload`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
      onUploadProgress: (e) => {
        const progress = e.total ? Math.round((e.loaded / e.total) * 100) : 0;
        onProgress?.({ fileName: file.name, progress, status: 'uploading' });
      },
    });
    onProgress?.({ fileName: file.name, progress: 100, status: 'success' });
  } catch (err) {
    onProgress?.({ fileName: file.name, progress: 0, status: 'error', error: '上传失败，请检查服务器连接' });
    throw err;
  }
}

export async function downloadFile(projectId: string, filePath: string): Promise<void> {
  const response = await apiClient.get(`/projects/${projectId}/files/download`, {
    params: { path: filePath },
    responseType: 'blob',
  });
  const url = URL.createObjectURL(response.data);
  const a = document.createElement('a');
  a.href = url;
  a.download = filePath.split('/').pop() ?? 'download';
  a.click();
  URL.revokeObjectURL(url);
}

export async function exportProjectZip(projectId: string, projectCode: string): Promise<void> {
  try {
    const response = await apiClient.get(`/projects/${projectId}/export/zip`, {
      responseType: 'blob',
      timeout: 120000,
    });
    const url = URL.createObjectURL(response.data);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${projectCode}.zip`;
    a.click();
    URL.revokeObjectURL(url);
  } catch {
    alert('ZIP导出需要连接公司服务器，请配置 VITE_API_BASE_URL 后重试。');
  }
}

export async function deleteFile(projectId: string, filePath: string): Promise<void> {
  await apiClient.delete(`/projects/${projectId}/files`, { data: { path: filePath } });
}
