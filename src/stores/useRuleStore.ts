import { create } from 'zustand';
import { PointRule } from '../types';
import { db, generateId } from '../utils/database';

interface RuleStore {
  rules: PointRule[];
  selectedCategory: 'all' | 'study' | 'discipline' | 'hygiene' | 'honor' | 'other';
  isLoading: boolean;
  
  // v2.1 订阅机制
  listeners: Set<() => void>;
  
  // Actions
  loadRules: () => Promise<void>;
  addRule: (rule: Omit<PointRule, 'id' | 'createTime'>) => Promise<void>;
  updateRule: (id: string, updates: Partial<PointRule>) => Promise<void>;
  deleteRule: (id: string) => Promise<void>;
  setSelectedCategory: (category: RuleStore['selectedCategory']) => void;
  getFilteredRules: () => PointRule[];
  getRulesByCategory: (category: PointRule['category']) => PointRule[];
  getQuickActions: () => PointRule[];
  
  // v2.1 订阅相关方法
  subscribeToChanges: (callback: () => void) => () => void;
  notifyListeners: () => void;
}

export const useRuleStore = create<RuleStore>((set, get) => ({
  rules: [],
  selectedCategory: 'all',
  isLoading: false,
  
  // v2.1 订阅机制
  listeners: new Set(),
  
  loadRules: async () => {
    set({ isLoading: true });
    try {
      const rules = await db.rules.orderBy('createTime').toArray();
      set({ rules });
      get().notifyListeners(); // v2.1 通知订阅者
    } catch (error) {
      console.error('加载规则数据失败:', error);
    } finally {
      set({ isLoading: false });
    }
  },
  
  addRule: async (ruleData) => {
    const rule: PointRule = {
      ...ruleData,
      id: generateId(),
      createTime: Date.now(),
    };
    
    await db.rules.add(rule);
    set(state => ({
      rules: [...state.rules, rule]
    }));
    get().notifyListeners(); // v2.1 通知订阅者
  },
  
  updateRule: async (id, updates) => {
    await db.rules.update(id, updates);
    
    set(state => ({
      rules: state.rules.map(r => 
        r.id === id ? { ...r, ...updates } : r
      )
    }));
    get().notifyListeners(); // v2.1 通知订阅者
  },
  
  deleteRule: async (id) => {
    // 只能删除非预设规则
    const rule = get().rules.find(r => r.id === id);
    if (rule && !rule.isPreset) {
      await db.rules.delete(id);
      set(state => ({
        rules: state.rules.filter(r => r.id !== id)
      }));
      get().notifyListeners(); // v2.1 通知订阅者
    }
  },
  
  setSelectedCategory: (category) => {
    set({ selectedCategory: category });
  },
  
  getFilteredRules: () => {
    const { rules, selectedCategory } = get();
    return rules.filter(rule => 
      selectedCategory === 'all' || rule.category === selectedCategory
    );
  },
  
  getRulesByCategory: (category) => {
    const { rules } = get();
    return rules.filter(rule => rule.category === category);
  },
  
  getQuickActions: () => {
    const { rules } = get();
    // 返回常用的快速操作规则
    return rules.filter(rule => 
      Math.abs(rule.points) <= 5 && rule.isPreset
    ).slice(0, 8);
  },
  
  // v2.1 订阅机制实现
  subscribeToChanges: (callback) => {
    const { listeners } = get();
    listeners.add(callback);
    
    // 返回取消订阅的函数
    return () => {
      listeners.delete(callback);
    };
  },
  
  notifyListeners: () => {
    const { listeners } = get();
    listeners.forEach(callback => {
      try {
        callback();
      } catch (error) {
        console.error('通知订阅者时出错:', error);
      }
    });
  },
}));