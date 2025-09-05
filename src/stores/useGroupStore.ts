import { create } from 'zustand';
import { Group, Student } from '../types';
import { db, generateId } from '../utils/database';

interface GroupStore {
  groups: Group[];
  isLoading: boolean;
  
  // Actions
  loadGroups: () => Promise<void>;
  addGroup: (group: Omit<Group, 'id' | 'createTime' | 'totalPoints'>) => Promise<void>;
  updateGroup: (id: string, updates: Partial<Group>) => Promise<void>;
  deleteGroup: (id: string) => Promise<void>;
  addMemberToGroup: (groupId: string, studentId: string) => Promise<void>;
  removeMemberFromGroup: (groupId: string, studentId: string) => Promise<void>;
  calculateGroupTotalPoints: (groupId: string, students: Student[]) => number;
  updateAllGroupTotalPoints: (students: Student[]) => Promise<void>;
  randomAssignGroups: (students: Student[], groupCount: number) => Promise<void>;
  getGroupRanking: (students: Student[]) => (Group & { totalPoints: number })[];
}

export const useGroupStore = create<GroupStore>((set, get) => ({
  groups: [],
  isLoading: false,
  
  loadGroups: async () => {
    set({ isLoading: true });
    // 安全兜底：若数据库响应异常缓慢，3秒后强制结束加载，避免页面一直显示“加载中”
    setTimeout(() => {
      const { isLoading } = get();
      if (isLoading) set({ isLoading: false });
    }, 3000);
    try {
      const groups = await db.groups.orderBy('createTime').toArray();
      set({ groups });
    } catch (error) {
      console.error('加载小组数据失败:', error);
    } finally {
      set({ isLoading: false });
    }
  },
  
  addGroup: async (groupData) => {
    const group: Group = {
      ...groupData,
      id: generateId(),
      memberIds: [],
      totalPoints: 0,
      createTime: Date.now(),
      icon: groupData.icon || '👥',
      color: groupData.color || '#8B5CF6',
    };
    
    await db.groups.add(group);
    set(state => ({
      groups: [...state.groups, group]
    }));
  },
  
  updateGroup: async (id, updates) => {
    await db.groups.update(id, updates);
    
    set(state => ({
      groups: state.groups.map(g => 
        g.id === id ? { ...g, ...updates } : g
      )
    }));
  },
  
  deleteGroup: async (id) => {
    await db.groups.delete(id);
    
    // 将该小组的学生的groupId设为undefined
    await db.students.where('groupId').equals(id).modify({ groupId: undefined });
    
    set(state => ({
      groups: state.groups.filter(g => g.id !== id)
    }));
  },
  
  // v1.4 性能优化：使用乐观更新策略
  addMemberToGroup: async (groupId, studentId) => {
    const group = get().groups.find(g => g.id === groupId);
    if (!group) return;
    
    const updatedMemberIds = [...new Set([...group.memberIds, studentId])];
    
    // 1. 立即更新UI状态（乐观更新）- Group store
    set(state => ({
      groups: state.groups.map(g =>
        g.id === groupId
          ? { ...g, memberIds: updatedMemberIds }
          : g
      )
    }));
    
    // 同步更新Student store状态
    const { useStudentStore } = await import('./useStudentStore');
    const studentStore = useStudentStore.getState();
    studentStore.updateStudent(studentId, { groupId });
    
    // 2. 异步更新数据库，如果失败则回滚
    try {
      await Promise.all([
        db.students.update(studentId, { groupId }),
        db.groups.update(groupId, { memberIds: updatedMemberIds })
      ]);
    } catch (error) {
      console.error('添加成员到小组失败:', error);
      // 回滚Group store状态
      set(state => ({
        groups: state.groups.map(g =>
          g.id === groupId
            ? { ...g, memberIds: group.memberIds }
            : g
        )
      }));
      // 回滚Student store状态
      studentStore.updateStudent(studentId, { groupId: undefined });
      throw error;
    }
  },
  
  removeMemberFromGroup: async (groupId, studentId) => {
    // 更新学生的groupId
    await db.students.update(studentId, { groupId: undefined });
    
    // 更新小组的memberIds
    const group = get().groups.find(g => g.id === groupId);
    if (group) {
      const updatedMemberIds = group.memberIds.filter(id => id !== studentId);
      await db.groups.update(groupId, { memberIds: updatedMemberIds });
      
      set(state => ({
        groups: state.groups.map(g =>
          g.id === groupId
            ? { ...g, memberIds: updatedMemberIds }
            : g
        )
      }));
    }
  },
  
  calculateGroupTotalPoints: (groupId, students) => {
    const group = get().groups.find(g => g.id === groupId);
    if (!group) return 0;
    
    return students
      .filter(student => student.groupId === groupId)
      .reduce((total, student) => total + student.totalPoints, 0);
  },
  
  updateAllGroupTotalPoints: async (students) => {
    const { groups } = get();
    const updates: { id: string; totalPoints: number }[] = [];
    
    for (const group of groups) {
      const totalPoints = students
        .filter(student => student.groupId === group.id)
        .reduce((total, student) => total + student.totalPoints, 0);
      
      if (group.totalPoints !== totalPoints) {
        updates.push({ id: group.id, totalPoints });
      }
    }
    
    if (updates.length > 0) {
      await db.transaction('rw', db.groups, async () => {
        for (const update of updates) {
          await db.groups.update(update.id, { totalPoints: update.totalPoints });
        }
      });
      
      set(state => ({
        groups: state.groups.map(group => {
          const update = updates.find(u => u.id === group.id);
          return update ? { ...group, totalPoints: update.totalPoints } : group;
        })
      }));
    }
  },
  
  randomAssignGroups: async (students, groupCount) => {
    const { groups } = get();
    if (groups.length < groupCount) return;
    
    // 打乱学生顺序
    const shuffledStudents = [...students].sort(() => Math.random() - 0.5);
    const selectedGroups = groups.slice(0, groupCount);
    
    // 清空所有小组成员
    for (const group of selectedGroups) {
      await db.groups.update(group.id, { memberIds: [] });
    }
    
    // 清空所有学生的小组分配
    await db.students.toCollection().modify({ groupId: undefined });
    
    // 分配学生到小组
    const assignments: { studentId: string; groupId: string }[] = [];
    const groupMemberCounts: { [groupId: string]: string[] } = {};
    
    selectedGroups.forEach(group => {
      groupMemberCounts[group.id] = [];
    });
    
    shuffledStudents.forEach((student, index) => {
      const groupIndex = index % groupCount;
      const group = selectedGroups[groupIndex];
      
      assignments.push({ studentId: student.id, groupId: group.id });
      groupMemberCounts[group.id].push(student.id);
    });
    
    // 批量更新数据库
    await db.transaction('rw', [db.students, db.groups], async () => {
      // 更新学生的groupId
      for (const assignment of assignments) {
        await db.students.update(assignment.studentId, { groupId: assignment.groupId });
      }
      
      // 更新小组的memberIds
      for (const [groupId, memberIds] of Object.entries(groupMemberCounts)) {
        await db.groups.update(groupId, { memberIds });
      }
    });
    
    // 更新状态
    set(state => ({
      groups: state.groups.map(group => ({
        ...group,
        memberIds: groupMemberCounts[group.id] || group.memberIds
      }))
    }));
  },
  
  getGroupRanking: (students) => {
    const { groups } = get();
    return groups
      .map(group => ({
        ...group,
        totalPoints: students
          .filter(student => student.groupId === group.id)
          .reduce((total, student) => total + student.totalPoints, 0)
      }))
      .sort((a, b) => b.totalPoints - a.totalPoints);
  },
}));
