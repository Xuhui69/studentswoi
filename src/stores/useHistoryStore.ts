import { create } from 'zustand';
import { PointHistory } from '../types';
import { db } from '../utils/database';

interface HistoryStore {
  histories: PointHistory[];
  isLoading: boolean;
  
  // Actions
  loadHistories: () => Promise<void>;
  loadStudentHistory: (studentId: string) => Promise<PointHistory[]>;
  addHistory: (history: Omit<PointHistory, 'id' | 'timestamp'>) => Promise<void>;
  revokeHistory: (historyId: string) => Promise<boolean>;
  clearStudentHistory: (studentId: string) => Promise<void>;
  clearAllHistory: () => Promise<void>;
  exportStudentHistory: (studentId: string, studentName: string) => Promise<void>;
}

export const useHistoryStore = create<HistoryStore>((set, get) => ({
  histories: [],
  isLoading: false,

  loadHistories: async () => {
    set({ isLoading: true });
    try {
      const histories = await db.pointHistory
        .orderBy('timestamp')
        .reverse()
        .toArray();
      set({ histories, isLoading: false });
    } catch (error) {
      console.error('加载历史记录失败:', error);
      set({ isLoading: false });
    }
  },

  loadStudentHistory: async (studentId: string) => {
    try {
      const studentHistories = await db.pointHistory
        .where('studentId')
        .equals(studentId)
        .and(history => !history.isRevoked) // 只显示未撤回的记录
        .reverse()
        .sortBy('timestamp');
      
      return studentHistories;
    } catch (error) {
      console.error('加载学生历史失败:', error);
      return [];
    }
  },

  addHistory: async (historyData) => {
    try {
      const history: PointHistory = {
        ...historyData,
        id: crypto.randomUUID(),
        timestamp: Date.now(),
        isRevoked: false,
      };
      
      await db.pointHistory.add(history);
      
      // 更新本地状态
      set(state => ({
        histories: [history, ...state.histories]
      }));
      
      console.log('历史记录已添加:', history);
    } catch (error) {
      console.error('添加历史记录失败:', error);
      throw error;
    }
  },

  revokeHistory: async (historyId: string) => {
    try {
      const history = await db.pointHistory.get(historyId);
      if (!history) {
        console.error('历史记录不存在');
        return false;
      }

      if (history.isRevoked) {
        console.error('历史记录已撤回');
        return false;
      }

      // 标记为已撤回
      await db.pointHistory.update(historyId, {
        isRevoked: true,
        revokedAt: Date.now()
      });

      // 撤回积分操作：直接操作数据库
      
      const student = await db.students.get(history.studentId);
      if (student) {
        // 反向操作：加分变减分，减分变加分，兑换变退还
        const reversePoints = history.type === 'exchange' 
          ? history.points // 兑换时退还积分
          : -history.points; // 正常操作时反向
          
        await db.students.update(history.studentId, {
          totalPoints: student.totalPoints + reversePoints,
          availablePoints: student.availablePoints + reversePoints,
          updateTime: Date.now()
        });
        
        // 添加撤回记录
        await get().addHistory({
          studentId: history.studentId,
          studentName: history.studentName,
          points: reversePoints,
          reason: `撤回：${history.reason}`,
          category: history.category,
          type: 'add',
          isRevoked: false
        });
      }

      // 更新本地状态
      set(state => ({
        histories: state.histories.map(h => 
          h.id === historyId 
            ? { ...h, isRevoked: true, revokedAt: Date.now() }
            : h
        )
      }));

      return true;
    } catch (error) {
      console.error('撤回历史记录失败:', error);
      return false;
    }
  },

  clearStudentHistory: async (studentId: string) => {
    try {
      await db.pointHistory
        .where('studentId')
        .equals(studentId)
        .delete();
      
      // 更新本地状态
      set(state => ({
        histories: state.histories.filter(h => h.studentId !== studentId)
      }));
      
      console.log('学生历史记录已清空');
    } catch (error) {
      console.error('清空学生历史失败:', error);
      throw error;
    }
  },

  clearAllHistory: async () => {
    try {
      await db.pointHistory.clear();
      set({ histories: [] });
      console.log('所有历史记录已清空');
    } catch (error) {
      console.error('清空所有历史失败:', error);
      throw error;
    }
  },

  exportStudentHistory: async (studentId: string, studentName: string) => {
    try {
      const histories = await get().loadStudentHistory(studentId);
      
      // 格式化数据供导出
      const exportData = histories.map(history => ({
        '时间': new Date(history.timestamp).toLocaleString('zh-CN'),
        '操作': history.reason,
        '分值变化': history.points > 0 ? `+${history.points}` : history.points.toString(),
        '操作类型': history.type === 'add' ? '加分' : history.type === 'deduct' ? '减分' : '兑换',
        '分类': history.category,
        '状态': history.isRevoked ? '已撤回' : '有效'
      }));

      // 创建并下载Excel文件
      const XLSX = await import('xlsx');
      const wb = XLSX.utils.book_new();
      const ws = XLSX.utils.json_to_sheet(exportData);
      XLSX.utils.book_append_sheet(wb, ws, `${studentName}积分历史`);
      
      const fileName = `${studentName}_积分历史_${new Date().toISOString().split('T')[0]}.xlsx`;
      XLSX.writeFile(wb, fileName);
      
      console.log(`${studentName}的历史记录已导出为 ${fileName}`);
    } catch (error) {
      console.error('导出历史记录失败:', error);
      throw error;
    }
  },
}));