// 项目阶段状态（已立项后的执行状态）
export type ProjectStatus = '在研' | '到期' | '终止' | '已验收';

// 立项申报阶段状态（仅在立项流程中使用）
export type ApprovalStatus = '申报中' | '评审中' | '已立项' | '已驳回';

// 验收结论
export type AcceptanceConclusion = '验收通过' | '结题' | '不通过' | '待验收';

export type ProjectCategory = '地质研究类' | '采矿工程类' | '选矿工艺类' | '其他';

export type ProjectSource = 'KJZX' | 'KJJH' | 'KJJKH' | 'OTHER';

export type SpecialType = '科技计划' | '战新专项' | '人才专项';

export type InnovationType = '基础研究' | '技术攻关' | '成果转化';

export type ProfessionalField =
  | '矿产勘查与资源评价'
  | '采矿技术与工程'
  | '选矿技术与工程'
  | '冶金技术与工程'
  | '安全与环保'
  | '智能化与信息化'
  | '其他';

export interface Project {
  id: string;
  code: string;
  name: string;
  category: ProjectCategory;
  source: ProjectSource;
  specialType?: SpecialType;
  innovationType?: InnovationType;
  professionalField?: ProfessionalField;
  status: ProjectStatus;
  startDate: string;       // 格式 YYYY-MM-DD（任务书约定）
  endDate: string;
  startYear: number;
  endYear?: number;
  description?: string;
  leader?: string;
  leaderName?: string;
  hostUnit?: string;       // 承担单位
  internalPartners?: string[];  // 内部联合单位
  externalPartners?: string[];  // 外部联合单位
  // 经费（万元）
  budget?: number;         // 总预算
  groupFund?: number;      // 集团专项经费
  matchingFund?: number;   // 配套经费
  techCoopFund?: number;   // 技术协作费
  paidFund?: number;       // 已拨付经费额度
  spentBudget?: number;    // 已支出
  // 年度投入
  annualInvestments?: AnnualInvestment[];
  // 支出明细
  expenditureItems?: ExpenditureItem[];
  subProjects?: string[];
  createdAt: string;
  updatedAt: string;
}

export interface AnnualInvestment {
  year: number;
  amount: number;          // 万元
}

export interface ExpenditureCategory {
  name: string;            // 支出类目名称（对应任务书预算科目）
  budgeted: number;        // 预算金额
  actual: number;          // 实际支出
  items: ExpenditureItem[];
}

export interface ExpenditureItem {
  id: string;
  projectId: string;
  category: string;        // 支出类目
  date: string;            // 支出日期
  amount: number;          // 金额（万元）
  voucherNo: string;       // 财务凭证号
  description?: string;
}

// 立项申报条目（当年度申报中的项目）
export interface ApprovalProject {
  id: string;
  code?: string;           // 立项后才有编号
  name: string;
  category: ProjectCategory;
  specialType?: SpecialType;
  innovationType?: InnovationType;
  professionalField?: ProfessionalField;
  applicantName: string;
  hostUnit: string;
  applyYear: number;
  applyDate: string;
  reviewDate?: string;
  approvalDate?: string;
  status: ApprovalStatus;
  rejectReason?: string;
  budget?: number;
}

// 验收项目
export interface AcceptanceProject {
  id: string;
  projectId: string;
  projectCode: string;
  projectName: string;
  category: ProjectCategory;
  leaderName: string;
  endDate: string;
  submitDate?: string;
  reviewDate?: string;
  conclusion: AcceptanceConclusion;
  experts?: string[];
  remarks?: string;
}

// 成果
export type AchievementType =
  | '专利申请'
  | '专利授权'
  | '标准'
  | '工法'
  | '论文'
  | '软件著作权'
  | '科技奖励'
  | '科技人才'
  | '成果转化';

export interface Achievement {
  id: string;
  projectId?: string;
  projectCode?: string;
  type: AchievementType;
  title: string;
  authors?: string;
  date: string;
  status?: string;         // 专利：已申请/已授权；论文：已发表/录用
  journal?: string;        // 期刊/会议
  level?: string;          // 奖励等级、标准级别等
  applicationNo?: string;  // 申请号/证书号
  description?: string;
}

export interface ProjectFile {
  id: string;
  projectId: string;
  name: string;
  path: string;
  type: 'file' | 'folder';
  size?: number;
  mimeType?: string;
  uploadedBy?: string;
  uploadedAt?: string;
  category: FileCategory;
}

export type FileCategory = '立项材料' | '合同及发票' | '阶段材料' | '验收材料' | '其他';

export interface FileTreeNode {
  name: string;
  path: string;
  type: 'file' | 'folder';
  size?: number;
  mimeType?: string;
  uploadedAt?: string;
  children?: FileTreeNode[];
}

export interface ReportFilter {
  year?: number;
  quarter?: number;
  month?: number;
  category?: ProjectCategory;
  status?: ProjectStatus;
}

export interface ProjectStats {
  total: number;
  active: number;
  completed: number;
  byCategory: Record<ProjectCategory, number>;
  byYear: Record<number, number>;
}

export interface ApiResponse<T> {
  code: number;
  message: string;
  data: T;
}

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
}

export interface UploadProgress {
  fileName: string;
  progress: number;
  status: 'uploading' | 'success' | 'error';
  error?: string;
}
