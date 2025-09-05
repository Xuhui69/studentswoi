import Dexie, { Table } from 'dexie';
import { Student, Group, PointRecord, PointRule, Product, RedemptionRecord, AppSettings, PointHistory, ExchangeRecord } from '../types';

export class ClassPointDatabase extends Dexie {
  students!: Table<Student>;
  groups!: Table<Group>;
  pointRecords!: Table<PointRecord>;
  rules!: Table<PointRule>;
  products!: Table<Product>;
  redemptions!: Table<RedemptionRecord>;
  settings!: Table<{ key: string; value: any }>;
  // v1.2 新增表
  pointHistory!: Table<PointHistory>;
  exchangeRecords!: Table<ExchangeRecord>;

  constructor() {
    super('ClassPointDatabase');
    
    // 保持v1版本兼容
    this.version(1).stores({
      students: 'id, name, groupId, totalPoints, createTime',
      groups: 'id, name, createTime',
      pointRecords: 'id, studentId, timestamp',
      rules: 'id, category, isPreset',
      products: 'id, name, requiredPoints',
      redemptions: 'id, studentId, productId, timestamp',
      settings: 'key'
    });
    
    // v1.2版本 - 新增表
    this.version(2).stores({
      students: 'id, name, groupId, totalPoints, createTime',
      groups: 'id, name, createTime',
      pointRecords: 'id, studentId, timestamp',
      rules: 'id, category, isPreset',
      products: 'id, name, requiredPoints, stock',
      redemptions: 'id, studentId, productId, timestamp',
      settings: 'key',
      // 新增
      pointHistory: 'id, studentId, timestamp, type, isRevoked',
      exchangeRecords: 'id, studentId, productId, timestamp'
    });

    // v1.3版本 - 头像字段支持
    this.version(3).stores({
      students: 'id, name, groupId, totalPoints, avatar, createTime',
      groups: 'id, name, createTime',
      pointRecords: 'id, studentId, timestamp',
      rules: 'id, category, isPreset',
      products: 'id, name, requiredPoints, stock',
      redemptions: 'id, studentId, productId, timestamp',
      settings: 'key',
      pointHistory: 'id, studentId, timestamp, type, isRevoked',
      exchangeRecords: 'id, studentId, productId, timestamp'
    });
  }
}

export const db = new ClassPointDatabase();

// 预设积分规则
export const presetRules: Omit<PointRule, 'id' | 'createTime'>[] = [
  // 加分规则
  { name: '早读大声读书', points: 1, category: 'study', isPreset: true, icon: '📖' },
  { name: '课堂认真听讲，积极回答问题', points: 1, category: 'study', isPreset: true, icon: '✋' },
  { name: '课堂表现突出，受到点名表扬', points: 2, category: 'study', isPreset: true, icon: '⭐' },
  { name: '作业按时上交，且书写认真', points: 1, category: 'study', isPreset: true, icon: '📝' },
  { name: '自习课独立完成作业，安静自习', points: 1, category: 'study', isPreset: true, icon: '🤫' },
  { name: '值日生认真负责', points: 2, category: 'hygiene', isPreset: true, icon: '🧹' },
  { name: '参加各类比赛为班级争光', points: 5, category: 'honor', isPreset: true, icon: '🏆' },
  { name: '各类考试中成绩突出，进步较大', points: 3, category: 'study', isPreset: true, icon: '📊' },
  { name: '被学校公开表扬', points: 10, category: 'honor', isPreset: true, icon: '🎖️' },
  { name: '基础分每人', points: 10, category: 'other', isPreset: true, icon: '💰' },
  
  // 减分规则
  { name: '作业未做、漏做', points: -2, category: 'study', isPreset: true, icon: '❌' },
  { name: '课堂说话、注意力不集中', points: -2, category: 'discipline', isPreset: true, icon: '🗣️' },
  { name: '教室内外大声说话、追逐打闹', points: -2, category: 'discipline', isPreset: true, icon: '🏃' },
  { name: '垃圾乱扔', points: -2, category: 'hygiene', isPreset: true, icon: '🗑️' },
  { name: '迟到', points: -2, category: 'discipline', isPreset: true, icon: '⏰' },
  { name: '课堂被老师点名批评', points: -2, category: 'discipline', isPreset: true, icon: '👨‍🏫' },
  { name: '桌面有纸屑等垃圾', points: -1, category: 'hygiene', isPreset: true, icon: '🧻' },
  { name: '语言不文明/辱骂他人', points: -2, category: 'discipline', isPreset: true, icon: '🤬' },
  { name: '打架斗殴', points: -10, category: 'discipline', isPreset: true, icon: '👊' },
  { name: '考试作弊', points: -20, category: 'discipline', isPreset: true, icon: '📋' },
  { name: '值日生不按时打扫卫生、擦黑板', points: -2, category: 'hygiene', isPreset: true, icon: '🚫' },
  { name: '被学校公开批评', points: -10, category: 'discipline', isPreset: true, icon: '📢' },
  { name: '室外集合影响班级纪律', points: -2, category: 'discipline', isPreset: true, icon: '🚶' }
];

// 预设商品
export const presetProducts: Omit<Product, 'id' | 'createTime'>[] = [
  { name: '免作业券', description: '可免做一次作业', requiredPoints: 50, stock: 5, icon: '🎫' },
  { name: '优先选座', description: '下次调座位时优先选择', requiredPoints: 30, stock: 10, icon: '💺' },
  { name: '零食奖励', description: '获得小零食一份', requiredPoints: 20, stock: 15, icon: '🍭' },
  { name: '文具礼包', description: '精美文具套装', requiredPoints: 40, stock: 8, icon: '✏️' },
  { name: '课代表特权', description: '担任一周课代表', requiredPoints: 100, stock: 2, icon: '👑' },
  { name: '班级职务', description: '担任班级管理职务', requiredPoints: 80, stock: 3, icon: '🎖️' }
];

// 初始化数据库
export const initializeDatabase = async () => {
  try {
    // 检查是否已有数据
    const existingRules = await db.rules.count();
    const existingProducts = await db.products.count();
    
    // 如果没有规则，添加预设规则
    if (existingRules === 0) {
      const rulesToAdd = presetRules.map(rule => ({
        ...rule,
        id: crypto.randomUUID(),
        createTime: Date.now()
      }));
      await db.rules.bulkAdd(rulesToAdd);
    }
    
    // 如果没有商品，添加预设商品
    if (existingProducts === 0) {
      const productsToAdd = presetProducts.map(product => ({
        ...product,
        id: crypto.randomUUID(),
        createTime: Date.now()
      }));
      await db.products.bulkAdd(productsToAdd);
    }
    
    // 初始化默认设置
    const settings = await db.settings.get('app');
    if (!settings) {
      await db.settings.put({
        key: 'app',
        value: {
          soundEnabled: true,
          autoSave: true,
          theme: 'light',
          language: 'zh-CN'
        } as AppSettings
      });
    }
    
    console.log('数据库初始化完成');
  } catch (error) {
    console.error('数据库初始化失败:', error);
  }
};

// 工具函数
export const generateId = () => crypto.randomUUID();

export const exportData = async () => {
  const students = await db.students.toArray();
  const groups = await db.groups.toArray();
  const pointRecords = await db.pointRecords.toArray();
  const rules = await db.rules.toArray();
  const products = await db.products.toArray();
  const redemptions = await db.redemptions.toArray();
  const settings = await db.settings.toArray();
  // v1.2 新表
  const pointHistory = await db.pointHistory.toArray();
  const exchangeRecords = await db.exchangeRecords.toArray();
  
  return {
    students,
    groups,
    pointRecords,
    rules,
    products,
    redemptions,
    settings,
    pointHistory,
    exchangeRecords,
    exportTime: Date.now()
  };
};

export const importData = async (data: any) => {
  try {
    await db.transaction('rw', [db.students, db.groups, db.pointRecords, db.rules, db.products, db.redemptions, db.settings, db.pointHistory, db.exchangeRecords], async () => {
      // 清空现有数据
      await db.students.clear();
      await db.groups.clear();
      await db.pointRecords.clear();
      await db.rules.clear();
      await db.products.clear();
      await db.redemptions.clear();
      await db.settings.clear();
      // v1.2 新表清空
      await db.pointHistory.clear();
      await db.exchangeRecords.clear();
      
      // 导入新数据
      if (data.students?.length) await db.students.bulkAdd(data.students);
      if (data.groups?.length) await db.groups.bulkAdd(data.groups);
      if (data.pointRecords?.length) await db.pointRecords.bulkAdd(data.pointRecords);
      if (data.rules?.length) await db.rules.bulkAdd(data.rules);
      if (data.products?.length) await db.products.bulkAdd(data.products);
      if (data.redemptions?.length) await db.redemptions.bulkAdd(data.redemptions);
      if (data.settings?.length) await db.settings.bulkAdd(data.settings);
      // v1.2 新表导入
      if (data.pointHistory?.length) await db.pointHistory.bulkAdd(data.pointHistory);
      if (data.exchangeRecords?.length) await db.exchangeRecords.bulkAdd(data.exchangeRecords);
    });
    
    console.log('数据导入成功');
  } catch (error) {
    console.error('数据导入失败:', error);
    throw error;
  }
};