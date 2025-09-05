import { create } from 'zustand';
import { Student, PointRecord } from '../types';
import { db, generateId } from '../utils/database';

interface StudentStore {
  students: Student[];
  searchQuery: string;
  selectedGender: 'all' | 'male' | 'female';
  isLoading: boolean;
  
  // Actions
  loadStudents: () => Promise<void>;
  addStudent: (student: Omit<Student, 'id' | 'createTime' | 'updateTime'>) => Promise<void>;
  updateStudent: (id: string, updates: Partial<Student>) => Promise<void>;
  deleteStudent: (id: string) => Promise<void>;
  batchAddStudents: (names: string[], genderOption?: 'male' | 'female') => Promise<void>;
  addPoints: (studentId: string, points: number, reason: string, ruleId?: string) => Promise<void>;
  batchAddPoints: (points: number, reason: string, ruleId?: string) => Promise<void>;
  setSearchQuery: (query: string) => void;
  setSelectedGender: (gender: 'all' | 'male' | 'female') => void;
  getFilteredStudents: () => Student[];
  randomPickStudents: (count?: number) => Student[];
}

export const useStudentStore = create<StudentStore>((set, get) => ({
  students: [],
  searchQuery: '',
  selectedGender: 'all',
  isLoading: false,
  
  loadStudents: async () => {
    // v1.7: 不在加载时设置isLoading，避免触发不必要的重渲染
    try {
      const students = await db.students.orderBy('createTime').reverse().toArray();
      // v1.7: 保持新学生在前的顺序
      set({ students, isLoading: false });
      console.log('📚 学生数据加载完成，共', students.length, '名学生');
    } catch (error) {
      console.error('加载学生数据失败:', error);
      set({ isLoading: false });
    }
  },
  
  addStudent: async (studentData) => {
    const student: Student = {
      ...studentData,
      id: generateId(),
      createTime: Date.now(),
      updateTime: Date.now(),
    };
    
    // v1.6 强化乐观更新：新学生置顶，添加时间戳强制更新
    set(state => {
      console.log('🚀 乐观更新：添加学生', student.name);
      return {
        students: [student, ...state.students], // 新学生放在最前面
        lastUpdateTime: Date.now(), // 添加时间戳确保组件检测到变化
      } as any;
    });
    
    // 异步写入数据库
    try {
      await db.students.add(student);
    } catch (error) {
      // 数据库失败时回滚UI状态
      set(state => ({
        students: state.students.filter(s => s.id !== student.id),
        lastUpdateTime: Date.now(),
      } as any));
      console.error('添加学生失败:', error);
      throw error; // 向上传递错误，让UI层处理
    }
  },
  
  updateStudent: async (id, updates) => {
    const updatedStudent = { ...updates, updateTime: Date.now() };
    await db.students.update(id, updatedStudent);
    
    set(state => ({
      students: state.students.map(s => 
        s.id === id ? { ...s, ...updatedStudent } : s
      )
    }));
  },
  
  deleteStudent: async (id) => {
    await db.students.delete(id);
    // 同时删除相关的积分记录
    await db.pointRecords.where('studentId').equals(id).delete();
    
    set(state => ({
      students: state.students.filter(s => s.id !== id)
    }));
  },
  
  batchAddStudents: async (names, genderOption = 'male') => {
    const students: Student[] = names.map(name => ({
      id: generateId(),
      name: name.trim(),
      gender: genderOption,
      totalPoints: 0,
      availablePoints: 0,
      createTime: Date.now(),
      updateTime: Date.now(),
    }));
    
    // v1.6 强化乐观更新：新学生置顶，添加时间戳强制更新
    set(_state => {
      console.log('🚀 批量乐观更新：添加学生', names.join(', '));
      return {
        students: [...students, ...students.filter(s => !names.includes(s.name))], // 新学生放在最前面
        lastUpdateTime: Date.now(), // 添加时间戳确保组件检测到变化
      } as any;
    });
    
    // 异步批量写入数据库
    try {
      await db.students.bulkAdd(students);
    } catch (error) {
      // 数据库失败时回滚所有添加的学生
      const studentIds = students.map(s => s.id);
      set(state => ({
        students: state.students.filter(s => !studentIds.includes(s.id)),
        lastUpdateTime: Date.now(),
      } as any));
      console.error('批量添加学生失败:', error);
      throw error; // 向上传递错误，让UI层处理
    }
  },
  
  addPoints: async (studentId, points, reason, ruleId) => {
    // 创建积分记录
    const pointRecord: PointRecord = {
      id: generateId(),
      studentId,
      points,
      reason,
      ruleId,
      timestamp: Date.now(),
    };
    
    await db.pointRecords.add(pointRecord);
    
    // 更新学生积分
    const student = get().students.find(s => s.id === studentId);
    if (student) {
      const newTotalPoints = student.totalPoints + points;
      const newAvailablePoints = student.availablePoints + points;
      
      await db.students.update(studentId, {
        totalPoints: newTotalPoints,
        availablePoints: Math.max(0, newAvailablePoints), // 可用积分不能为负
        updateTime: Date.now(),
      });
      
      set(state => ({
        students: state.students.map(s =>
          s.id === studentId
            ? {
                ...s,
                totalPoints: newTotalPoints,
                availablePoints: Math.max(0, newAvailablePoints),
                updateTime: Date.now(),
              }
            : s
        )
      }));
    }
  },
  
  batchAddPoints: async (points, reason, ruleId) => {
    const { students } = get();
    const records: PointRecord[] = [];
    const updates: { id: string; totalPoints: number; availablePoints: number }[] = [];
    
    for (const student of students) {
      records.push({
        id: generateId(),
        studentId: student.id,
        points,
        reason,
        ruleId,
        timestamp: Date.now(),
      });
      
      updates.push({
        id: student.id,
        totalPoints: student.totalPoints + points,
        availablePoints: Math.max(0, student.availablePoints + points),
      });
    }
    
    // 批量添加记录
    await db.pointRecords.bulkAdd(records);
    
    // 批量更新学生积分
    await db.transaction('rw', db.students, async () => {
      for (const update of updates) {
        await db.students.update(update.id, {
          totalPoints: update.totalPoints,
          availablePoints: update.availablePoints,
          updateTime: Date.now(),
        });
      }
    });
    
    set(state => ({
      students: state.students.map(student => {
        const update = updates.find(u => u.id === student.id);
        return update
          ? {
              ...student,
              totalPoints: update.totalPoints,
              availablePoints: update.availablePoints,
              updateTime: Date.now(),
            }
          : student;
      })
    }));
  },
  
  setSearchQuery: (query) => {
    set({ searchQuery: query });
  },
  
  setSelectedGender: (gender) => {
    set({ selectedGender: gender });
  },
  
  getFilteredStudents: () => {
    const { students, searchQuery, selectedGender } = get();
    return students.filter(student => {
      const matchesSearch = !searchQuery || 
        student.name.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesGender = selectedGender === 'all' || student.gender === selectedGender;
      return matchesSearch && matchesGender;
    });
  },
  
  randomPickStudents: (count = 1) => {
    const filteredStudents = get().getFilteredStudents();
    if (filteredStudents.length === 0) return [];

    // Fisher-Yates shuffle to get random students without replacement
    const shuffled = [...filteredStudents];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }

    return shuffled.slice(0, count);
  },
}));
