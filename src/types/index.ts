export interface Student {
  id: string;
  name: string;
  gender: 'male' | 'female';
  totalPoints: number;
  availablePoints: number;
  groupId?: string;
  avatar?: string;
  createTime: number;
  updateTime: number;
}

export interface PointRecord {
  id: string;
  studentId: string;
  points: number;
  reason: string;
  ruleId?: string;
  operatorId?: string;
  timestamp: number;
}

// v1.2 新增：积分历史记录 (替代PointRecord)
export interface PointHistory {
  id: string;
  studentId: string;
  studentName: string; // 冗余字段，方便显示
  points: number;
  reason: string;
  ruleId?: string; // 关联的规则ID
  category: string; // 规则分类
  timestamp: number; // 精确到分钟
  type: 'add' | 'deduct' | 'exchange'; // 操作类型
  isRevoked: boolean; // 是否已撤回
  revokedAt?: number; // 撤回时间
}

// v1.2 新增：商品兑换记录
export interface ExchangeRecord {
  id: string;
  studentId: string;
  studentName: string;
  productId: string;
  productName: string;
  pointsUsed: number;
  timestamp: number;
  status: 'completed' | 'revoked';
}

export interface Group {
  id: string;
  name: string;
  description?: string;
  icon?: string;
  color?: string;
  memberIds: string[];
  totalPoints: number;
  createTime: number;
}

export interface PointRule {
  id: string;
  name: string;
  points: number;
  category: 'study' | 'discipline' | 'hygiene' | 'honor' | 'other' | 'custom';
  isPreset: boolean;
  isCustom?: boolean; // 是否为自定义规则
  icon?: string;
  sound?: boolean;
  createTime: number;
}

export interface Product {
  id: string;
  name: string;
  description?: string;
  requiredPoints: number;
  stock: number;
  originalStock?: number; // 初始库存
  isCustom?: boolean; // 是否为自定义商品
  icon?: string;
  createTime: number;
}

export interface RedemptionRecord {
  id: string;
  studentId: string;
  productId: string;
  points: number;
  timestamp: number;
  status: 'pending' | 'completed' | 'cancelled';
}

export interface AppSettings {
  soundEnabled: boolean;
  autoSave: boolean;
  theme: 'light' | 'dark';
  language: 'zh-CN' | 'en-US';
}

export type TabType = 'students' | 'groups';

// 系统功能类型
export type SystemFunction = 'export-details' | 'reset-points' | 'delete-all' | 'timer' | 'change-password';

// 多选操作状态
export interface SelectionState {
  isMultiSelectMode: boolean;
  selectedStudentIds: string[];
}

// 系统设置
export interface SystemSettings {
  id: string;
  autoSave: boolean;
  soundEnabled: boolean;
  timerEnabled: boolean;
  timerDuration: number; // 秒
  passwordHash?: string;
  lastBackupTime?: number;
  createTime: number;
  updateTime: number;
}

// Excel导出配置
export interface ExportConfig {
  includeHistory: boolean;
  includeGroups: boolean;
  includeStats: boolean;
  dateRange?: {
    start: number;
    end: number;
  };
}

// 批量操作类型
export type BatchOperation = 
  | 'add-points'
  | 'subtract-points' 
  | 'delete-students'
  | 'assign-group'
  | 'remove-group';

// 批量操作记录
export interface BatchOperationRecord {
  id: string;
  operation: BatchOperation;
  targetStudentIds: string[];
  parameters: Record<string, any>;
  operatorId?: string;
  timestamp: number;
  result: 'success' | 'partial' | 'failed';
  errorMessage?: string;
}