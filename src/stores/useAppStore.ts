import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { TabType, AppSettings } from '../types';
import { db } from '../utils/database';

interface AppState {
  activeTab: TabType;
  settings: AppSettings;
  isInitialized: boolean;
  
  // v2.5: 密码与认证状态重构
  password: string | null;
  isAuthenticated: boolean;

  recentActions: Array<{
    id: string;
    action: string;
    timestamp: number;
    data: any;
  }>;
  
  // Actions
  setActiveTab: (tab: TabType) => void;
  loadSettings: () => Promise<void>;
  updateSettings: (updates: Partial<AppSettings>) => Promise<void>;
  initialize: () => Promise<void>;
  addRecentAction: (action: string, data: any) => void;
  clearRecentActions: () => void;

  // v2.5: 新的认证方法
  initializeAuth: () => void;
  checkPassword: (input: string) => boolean;
  setPassword: (newPassword: string, oldPassword?: string) => boolean;
  removePassword: (oldPassword: string) => boolean;
  login: () => void;
  logout: () => void;
}

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      activeTab: 'students',
      settings: {
        soundEnabled: true,
        autoSave: true,
        theme: 'light',
        language: 'zh-CN',
      },
      isInitialized: false,
      recentActions: [],
      
      // v2.5: 状态默认值
      password: null,
      isAuthenticated: false,
      
      setActiveTab: (tab) => {
        set({ activeTab: tab });
      },
      
      loadSettings: async () => {
        try {
          const settingsRecord = await db.settings.get('app');
          if (settingsRecord) {
            set({ settings: settingsRecord.value });
          }
        } catch (error) {
          console.error('加载设置失败:', error);
        }
      },
      
      updateSettings: async (updates) => {
        const newSettings = { ...get().settings, ...updates };
        try {
          await db.settings.put({ key: 'app', value: newSettings });
          set({ settings: newSettings });
        } catch (error) {
          console.error('更新设置失败:', error);
        }
      },
      
      initialize: async () => {
        try {
          await get().loadSettings();
          get().initializeAuth(); // 初始化认证状态
          set({ isInitialized: true });
        } catch (error) {
          console.error('应用初始化失败:', error);
        }
      },
      
      addRecentAction: (action, data) => {
        const newAction = {
          id: crypto.randomUUID(),
          action,
          data,
          timestamp: Date.now(),
        };
        set(state => ({
          recentActions: [newAction, ...state.recentActions].slice(0, 10)
        }));
      },
      
      clearRecentActions: () => {
        set({ recentActions: [] });
      },
      
      // v2.5: 全新的认证逻辑实现
      initializeAuth: () => {
        const { password } = get();
        if (password === null) {
          set({ isAuthenticated: true });
        } else {
          set({ isAuthenticated: false });
        }
      },

      checkPassword: (input) => {
        const { password } = get();
        return password !== null && input === password;
      },

      setPassword: (newPassword, oldPassword) => {
        const currentPassword = get().password;
        // 状态A: 首次创建密码
        if (currentPassword === null) {
          set({ password: newPassword, isAuthenticated: true });
          get().addRecentAction('安全: 创建密码', {});
          return true;
        }
        // 状态B: 修改现有密码
        if (currentPassword !== null && oldPassword === currentPassword) {
          set({ password: newPassword });
          get().addRecentAction('安全: 修改密码', {});
          return true;
        }
        return false; // 旧密码错误
      },

      removePassword: (oldPassword) => {
        const { password } = get();
        if (password !== null && oldPassword === password) {
          set({ password: null, isAuthenticated: true }); // 移除密码并保持登录
          get().addRecentAction('安全: 移除密码保护', {});
          return true;
        }
        return false;
      },

      login: () => {
        set({ isAuthenticated: true });
        get().addRecentAction('系统: 用户登录', { timestamp: Date.now() });
      },

      logout: () => {
        // 只有在设置了密码的情况下，登出才会锁定系统
        if (get().password !== null) {
          set({ isAuthenticated: false });
        }
        get().addRecentAction('系统: 用户登出', { timestamp: Date.now() });
      },
    }),
    {
      name: 'app-storage', // 在localStorage中的名称
      storage: createJSONStorage(() => localStorage), // 使用localStorage
      partialize: (state) => ({ password: state.password }), // 只持久化存储password字段
    }
  )
);
