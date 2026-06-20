import { apiClient } from './client';
import type {
  Project, ProjectStats, PaginatedResponse, ProjectCategory, ProjectStatus,
  ApprovalProject, AcceptanceProject, Achievement,
} from '@/types';

// ===== Mock 数据 =====

export const MOCK_PROJECTS: Project[] = [
  {
    id: '1',
    code: '2023KJZX026',
    name: '卢安夏铜矿床含铜矿物形态-粒度定量分析及成矿机制研究',
    category: '地质研究类',
    source: 'KJZX',
    specialType: '科技计划',
    innovationType: '基础研究',
    professionalField: '矿产勘查与资源评价',
    status: '在研',
    startDate: '2023-03-01',
    endDate: '2026-06-30',
    startYear: 2023,
    endYear: 2026,
    description: '通过对卢安夏铜矿床含铜矿物形态和粒度进行定量分析，研究成矿机制，为深边部找矿提供理论依据。',
    leaderName: '杨顺虎',
    hostUnit: '中色卢安夏铜业有限公司',
    externalPartners: ['中国科学院地质与地球物理研究所'],
    budget: 150,
    groupFund: 100,
    matchingFund: 50,
    techCoopFund: 80,
    paidFund: 100,
    spentBudget: 98,
    annualInvestments: [
      { year: 2023, amount: 30 },
      { year: 2024, amount: 38 },
      { year: 2025, amount: 30 },
    ],
    expenditureItems: [
      { id: 'e1-1', projectId: '1', category: '设备费', date: '2023-06-15', amount: 12, voucherNo: 'FP2023-0615-001', description: '扫描电镜测试费用' },
      { id: 'e1-2', projectId: '1', category: '材料费', date: '2023-09-20', amount: 8, voucherNo: 'FP2023-0920-003', description: '实验耗材' },
      { id: 'e1-3', projectId: '1', category: '技术协作费', date: '2024-03-10', amount: 40, voucherNo: 'FP2024-0310-007', description: '中科院矿物分析' },
      { id: 'e1-4', projectId: '1', category: '劳务费', date: '2024-08-01', amount: 18, voucherNo: 'FP2024-0801-002' },
      { id: 'e1-5', projectId: '1', category: '间接费', date: '2025-01-15', amount: 20, voucherNo: 'FP2025-0115-001' },
    ],
    createdAt: '2023-03-01T00:00:00Z',
    updatedAt: '2026-04-23T00:00:00Z',
  },
  {
    id: '2',
    code: '2023KJZX047',
    name: '卢安夏盆地含矿层地球化学对比研究及深边部找矿潜力评价',
    category: '地质研究类',
    source: 'KJZX',
    specialType: '科技计划',
    innovationType: '基础研究',
    professionalField: '矿产勘查与资源评价',
    status: '在研',
    startDate: '2023-05-01',
    endDate: '2026-04-30',
    startYear: 2023,
    endYear: 2026,
    description: '对卢安夏盆地含矿层进行地球化学对比研究，评价深部及边部的找矿潜力，指导矿区深边部找矿勘查工作。',
    leaderName: '方科',
    hostUnit: '中色卢安夏铜业有限公司',
    budget: 200,
    groupFund: 130,
    matchingFund: 70,
    techCoopFund: 100,
    paidFund: 130,
    spentBudget: 120,
    annualInvestments: [
      { year: 2023, amount: 40 },
      { year: 2024, amount: 50 },
      { year: 2025, amount: 30 },
    ],
    expenditureItems: [
      { id: 'e2-1', projectId: '2', category: '技术协作费', date: '2023-07-20', amount: 50, voucherNo: 'FP2023-0720-005', description: '地球化学分析测试' },
      { id: 'e2-2', projectId: '2', category: '设备费', date: '2024-02-15', amount: 30, voucherNo: 'FP2024-0215-001' },
      { id: 'e2-3', projectId: '2', category: '差旅费', date: '2024-05-10', amount: 20, voucherNo: 'FP2024-0510-008', description: '野外地质调查' },
      { id: 'e2-4', projectId: '2', category: '劳务费', date: '2025-01-08', amount: 20, voucherNo: 'FP2025-0108-002' },
    ],
    createdAt: '2023-05-01T00:00:00Z',
    updatedAt: '2026-01-01T00:00:00Z',
  },
  {
    id: '3',
    code: '2024KJJH10',
    name: '超大型长期水淹地下矿山高强度疏干排水-恢复开发多变量综合灾害防治技术研究',
    category: '采矿工程类',
    source: 'KJJH',
    specialType: '科技计划',
    innovationType: '技术攻关',
    professionalField: '采矿技术与工程',
    status: '在研',
    startDate: '2024-01-01',
    endDate: '2027-12-31',
    startYear: 2024,
    endYear: 2027,
    description: '针对超大型长期水淹地下矿山，研究高强度疏干排水及恢复开发过程中的多变量综合灾害防治技术，保障矿山安全复产。',
    leaderName: '张珣',
    hostUnit: '中色卢安夏铜业有限公司',
    externalPartners: ['中国十五冶金建设集团', '恒大江海泵业', '北京科技大学'],
    budget: 800,
    groupFund: 500,
    matchingFund: 300,
    techCoopFund: 400,
    paidFund: 400,
    spentBudget: 420,
    subProjects: ['课题1-十五冶', '课题2-恒大江海', '课题3-恩菲、桂林院', '课题4-北科大'],
    annualInvestments: [
      { year: 2024, amount: 150 },
      { year: 2025, amount: 180 },
      { year: 2026, amount: 90 },
    ],
    expenditureItems: [
      { id: 'e3-1', projectId: '3', category: '技术协作费', date: '2024-03-01', amount: 200, voucherNo: 'FP2024-0301-001', description: '十五冶技术服务费' },
      { id: 'e3-2', projectId: '3', category: '设备费', date: '2024-06-15', amount: 80, voucherNo: 'FP2024-0615-002', description: '排水泵组采购' },
      { id: 'e3-3', projectId: '3', category: '技术协作费', date: '2025-01-10', amount: 100, voucherNo: 'FP2025-0110-001', description: '北科大研究费' },
      { id: 'e3-4', projectId: '3', category: '材料费', date: '2025-05-20', amount: 40, voucherNo: 'FP2025-0520-003' },
    ],
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2026-05-19T00:00:00Z',
  },
  {
    id: '4',
    code: '2024KJJKH13',
    name: '铜采出资源智能拣选精细化利用技术与工艺研究',
    category: '选矿工艺类',
    source: 'KJJKH',
    specialType: '科技计划',
    innovationType: '技术攻关',
    professionalField: '选矿技术与工程',
    status: '在研',
    startDate: '2024-04-01',
    endDate: '2027-03-31',
    startYear: 2024,
    endYear: 2027,
    description: '研究铜采出资源智能拣选精细化绿色化利用的关键技术与工艺，提高资源综合利用率。',
    leaderName: '宋世强',
    hostUnit: '中色卢安夏铜业有限公司',
    budget: 300,
    groupFund: 200,
    matchingFund: 100,
    techCoopFund: 120,
    paidFund: 160,
    spentBudget: 180,
    annualInvestments: [
      { year: 2024, amount: 80 },
      { year: 2025, amount: 100 },
    ],
    expenditureItems: [
      { id: 'e4-1', projectId: '4', category: '设备费', date: '2024-07-01', amount: 60, voucherNo: 'FP2024-0701-001', description: '智能拣选设备' },
      { id: 'e4-2', projectId: '4', category: '技术协作费', date: '2024-10-15', amount: 80, voucherNo: 'FP2024-1015-002', description: '选矿工艺研究' },
      { id: 'e4-3', projectId: '4', category: '劳务费', date: '2025-03-01', amount: 40, voucherNo: 'FP2025-0301-001' },
    ],
    createdAt: '2024-04-01T00:00:00Z',
    updatedAt: '2026-01-01T00:00:00Z',
  },
  {
    id: '5',
    code: '2025KJJH012',
    name: '穆利亚希南浅部水淹残矿资源安全高效开采综合技术研究',
    category: '采矿工程类',
    source: 'KJJH',
    specialType: '科技计划',
    innovationType: '技术攻关',
    professionalField: '采矿技术与工程',
    status: '在研',
    startDate: '2025-12-01',
    endDate: '2028-06-30',
    startYear: 2025,
    endYear: 2028,
    description: '研究穆利亚希南浅部水淹残矿资源的安全高效开采综合技术，实现水淹矿区残矿资源的安全、经济回收。',
    leaderName: '林荣华',
    hostUnit: '中色卢安夏铜业有限公司',
    externalPartners: ['北京科技大学'],
    budget: 600,
    groupFund: 400,
    matchingFund: 200,
    techCoopFund: 200,
    paidFund: 80,
    spentBudget: 80,
    annualInvestments: [
      { year: 2025, amount: 80 },
    ],
    expenditureItems: [
      { id: 'e5-1', projectId: '5', category: '技术协作费', date: '2026-01-15', amount: 50, voucherNo: 'FP2026-0115-001', description: '北科大研究费' },
      { id: 'e5-2', projectId: '5', category: '设备费', date: '2026-03-20', amount: 30, voucherNo: 'FP2026-0320-002' },
    ],
    createdAt: '2025-12-01T00:00:00Z',
    updatedAt: '2026-03-01T00:00:00Z',
  },
];

export const MOCK_APPROVAL_PROJECTS: ApprovalProject[] = [
  {
    id: 'ap1',
    name: '卢安夏矿区尾矿库安全稳定性评估与综合治理技术研究',
    category: '采矿工程类',
    specialType: '科技计划',
    innovationType: '技术攻关',
    professionalField: '安全与环保',
    applicantName: '刘建国',
    hostUnit: '中色卢安夏铜业有限公司',
    applyYear: 2026,
    applyDate: '2026-02-18',
    status: '评审中',
    budget: 280,
  },
  {
    id: 'ap2',
    name: '矿山智能通风系统优化与节能降耗技术研究',
    category: '采矿工程类',
    specialType: '科技计划',
    innovationType: '技术攻关',
    professionalField: '智能化与信息化',
    applicantName: '陈志远',
    hostUnit: '中色卢安夏铜业有限公司',
    applyYear: 2026,
    applyDate: '2026-03-05',
    status: '申报中',
    budget: 150,
  },
  {
    id: 'ap3',
    name: '铜矿石湿法冶炼过程中铜离子浸出效率提升技术研究',
    category: '选矿工艺类',
    specialType: '科技计划',
    innovationType: '技术攻关',
    professionalField: '冶金技术与工程',
    applicantName: '王晓明',
    hostUnit: '中色卢安夏铜业有限公司',
    applyYear: 2026,
    applyDate: '2026-01-20',
    reviewDate: '2026-03-15',
    approvalDate: '2026-04-10',
    status: '已立项',
    code: '2026KJJKH05',
    budget: 180,
  },
  {
    id: 'ap4',
    name: '矿山工业废水零排放处理技术应用研究',
    category: '采矿工程类',
    specialType: '科技计划',
    innovationType: '成果转化',
    professionalField: '安全与环保',
    applicantName: '李海燕',
    hostUnit: '中色卢安夏铜业有限公司',
    applyYear: 2026,
    applyDate: '2026-02-01',
    reviewDate: '2026-03-20',
    status: '已驳回',
    rejectReason: '研究方向与集团现有在研项目高度重复，建议整合后重新申报',
    budget: 120,
  },
];

export const MOCK_ACCEPTANCE_PROJECTS: AcceptanceProject[] = [
  {
    id: 'acc1',
    projectId: '1',
    projectCode: '2023KJZX026',
    projectName: '卢安夏铜矿床含铜矿物形态-粒度定量分析及成矿机制研究',
    category: '地质研究类',
    leaderName: '杨顺虎',
    endDate: '2026-06-30',
    submitDate: '2026-05-15',
    conclusion: '待验收',
    experts: ['杨龙', '周守余', '李生'],
  },
];

export const MOCK_ACHIEVEMENTS: Achievement[] = [
  {
    id: 'ach1',
    projectId: '1',
    projectCode: '2023KJZX026',
    type: '论文',
    title: 'Quantitative analysis of copper mineral morphology in Luanshya copper deposit',
    authors: '杨顺虎, 方科, 傅塬',
    date: '2025-08-15',
    status: '已发表',
    journal: 'Ore Geology Reviews',
    level: 'SCI一区',
  },
  {
    id: 'ach2',
    projectId: '3',
    projectCode: '2024KJJH10',
    type: '专利申请',
    title: '一种超大型水淹矿山分级疏干排水系统及方法',
    authors: '张珣, 林荣华',
    date: '2025-03-10',
    status: '审查中',
    applicationNo: 'CN202510156789.X',
  },
  {
    id: 'ach3',
    projectId: '4',
    projectCode: '2024KJJKH13',
    type: '专利授权',
    title: '铜矿石X射线智能拣选装置',
    authors: '宋世强, 王晓明',
    date: '2025-11-20',
    status: '已授权',
    applicationNo: 'ZL202510098765.2',
  },
  {
    id: 'ach4',
    projectId: '3',
    projectCode: '2024KJJH10',
    type: '工法',
    title: '超大型水淹竖井复建施工工法',
    authors: '张珣',
    date: '2026-01-15',
    status: '省级工法',
    level: '省级',
  },
  {
    id: 'ach5',
    projectId: '2',
    projectCode: '2023KJZX047',
    type: '论文',
    title: '卢安夏盆地含矿层地球化学特征与深部找矿预测',
    authors: '方科, 傅塬',
    date: '2025-12-01',
    status: '已发表',
    journal: '地球化学',
    level: 'SCI三区',
  },
  {
    id: 'ach6',
    projectId: '1',
    projectCode: '2023KJZX026',
    type: '成果转化',
    title: '含铜矿物形态定量分析方法在探矿工程中的应用推广',
    authors: '杨顺虎',
    date: '2026-03-01',
    status: '推广应用中',
    description: '已在卢安夏西矿、穆利亚希矿区推广应用，新发现含铜异常区2处',
  },
  {
    id: 'ach7',
    projectId: '4',
    projectCode: '2024KJJKH13',
    type: '软件著作权',
    title: '铜矿智能拣选控制系统软件V1.0',
    authors: '宋世强',
    date: '2025-09-30',
    status: '已登记',
    applicationNo: '2025SR0987654',
  },
  {
    id: 'ach8',
    type: '科技奖励',
    projectCode: '2024KJJH10',
    projectId: '3',
    title: '超大型长期水淹矿山复产关键技术',
    authors: '张珣, 林荣华, 宋世强',
    date: '2026-01-10',
    status: '已获奖',
    level: '中国有色金属工业科学技术奖二等奖',
  },
];

// ===== API 函数 =====

export async function getProjects(params?: {
  category?: ProjectCategory;
  status?: ProjectStatus;
  year?: number;
  keyword?: string;
  page?: number;
  pageSize?: number;
}): Promise<PaginatedResponse<Project>> {
  try {
    const { data } = await apiClient.get('/projects', { params });
    return data.data;
  } catch {
    let items = [...MOCK_PROJECTS];
    if (params?.category) items = items.filter(p => p.category === params.category);
    if (params?.status) items = items.filter(p => p.status === params.status);
    if (params?.year) items = items.filter(p => p.startYear === params.year);
    if (params?.keyword) {
      const kw = params.keyword.toLowerCase();
      items = items.filter(p => p.name.toLowerCase().includes(kw) || p.code.toLowerCase().includes(kw));
    }
    const page = params?.page ?? 1;
    const pageSize = params?.pageSize ?? 20;
    const start = (page - 1) * pageSize;
    return { items: items.slice(start, start + pageSize), total: items.length, page, pageSize };
  }
}

export async function getProject(id: string): Promise<Project> {
  try {
    const { data } = await apiClient.get(`/projects/${id}`);
    return data.data;
  } catch {
    const project = MOCK_PROJECTS.find(p => p.id === id);
    if (!project) throw new Error('项目不存在');
    return project;
  }
}

export async function createProject(payload: Omit<Project, 'id' | 'createdAt' | 'updatedAt'>): Promise<Project> {
  const { data } = await apiClient.post('/projects', payload);
  return data.data;
}

export async function updateProject(id: string, payload: Partial<Project>): Promise<Project> {
  const { data } = await apiClient.put(`/projects/${id}`, payload);
  return data.data;
}

export async function deleteProject(id: string): Promise<void> {
  await apiClient.delete(`/projects/${id}`);
}

export async function getProjectStats(): Promise<ProjectStats> {
  try {
    const { data } = await apiClient.get('/projects/stats');
    return data.data;
  } catch {
    const total = MOCK_PROJECTS.length;
    const active = MOCK_PROJECTS.filter(p => p.status === '在研').length;
    const completed = MOCK_PROJECTS.filter(p => p.status === '已验收').length;
    const byCategory: Record<string, number> = {};
    const byYear: Record<number, number> = {};
    MOCK_PROJECTS.forEach(p => {
      byCategory[p.category] = (byCategory[p.category] || 0) + 1;
      byYear[p.startYear] = (byYear[p.startYear] || 0) + 1;
    });
    return { total, active, completed, byCategory: byCategory as any, byYear };
  }
}

export async function getApprovalProjects(): Promise<ApprovalProject[]> {
  try {
    const { data } = await apiClient.get('/approval-projects');
    return data.data;
  } catch {
    return MOCK_APPROVAL_PROJECTS;
  }
}

export async function getAcceptanceProjects(): Promise<AcceptanceProject[]> {
  try {
    const { data } = await apiClient.get('/acceptance-projects');
    return data.data;
  } catch {
    return MOCK_ACCEPTANCE_PROJECTS;
  }
}

export async function getAchievements(projectId?: string): Promise<Achievement[]> {
  try {
    const { data } = await apiClient.get('/achievements', { params: { projectId } });
    return data.data;
  } catch {
    if (projectId) return MOCK_ACHIEVEMENTS.filter(a => a.projectId === projectId);
    return MOCK_ACHIEVEMENTS;
  }
}
