import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { Plus, Search, Shuffle, Users, CheckSquare, Square } from 'lucide-react';
import { useStudentStore } from '../../stores/useStudentStore';
import { Student, SelectionState } from '../../types';
import StudentCard from './StudentCard';
import AddStudentModal from './AddStudentModal';
import PointsAddModal from './PointsAddModal';
import PointsDeductModal from './PointsDeductModal';
import PointsHistoryModal from './PointsHistoryModal';
import PersonalShopModal from './PersonalShopModal';
import BatchPointsModal from './BatchPointsModal';
import RandomPickerModal from './RandomPickerModal';
import RightSidebar from '../Layout/RightSidebar';
import Button from '../UI/Button';
import Input from '../UI/Input';
import Card from '../UI/Card';
import { showToast } from '../UI/Toast';
import { motion, AnimatePresence } from 'framer-motion';

const StudentsPage: React.FC = () => {
  const {
    students,
    searchQuery,
    selectedGender,
    isLoading,
    loadStudents,
    addStudent,
    deleteStudent,
    batchAddStudents,
    addPoints,
    setSearchQuery,
  } = useStudentStore();


  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isRandomPickerOpen, setIsRandomPickerOpen] = useState(false);
  
  // v1.2 新增Modal状态
  const [pointsModals, setPointsModals] = useState({
    add: { isOpen: false, student: null as Student | null },
    deduct: { isOpen: false, student: null as Student | null },
    history: { isOpen: false, student: null as Student | null },
    shop: { isOpen: false, student: null as Student | null },
  });
  
  // v1.2 积分动画状态
  const [pointsAnimations, setPointsAnimations] = useState<Record<string, { points: number; show: boolean }>>({});
  
  // v1.3 批量操作状态
  const [batchModal, setBatchModal] = useState({
    isOpen: false,
    type: 'add' as 'add' | 'deduct'
  });
  
  // 多选状态管理
  const [selectionState, setSelectionState] = useState<SelectionState>({
    isMultiSelectMode: false,
    selectedStudentIds: [],
  });

  useEffect(() => {
    // v1.7 修复：只在首次加载时调用，避免覆盖乐观更新
    if (students.length === 0) {
      loadStudents();
    }
  }, []); // 移除loadStudents依赖，只在组件挂载时执行一次

  // v1.7 修复：确保filteredStudents响应students变化
  const filteredStudents = useMemo(() => {
    return students.filter(student => {
      const matchesSearch = !searchQuery || 
        student.name.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesGender = selectedGender === 'all' || 
        student.gender === selectedGender;
      return matchesSearch && matchesGender;
    });
  }, [students, searchQuery, selectedGender]);

  // v1.7 终极优化：使用useCallback + 强制刷新
  const handleAddSingle = useCallback(async (name: string, gender: 'male' | 'female', avatar?: string) => {
    // 🚀 立即关闭模态框！用户瞬间看到效果
    setIsAddModalOpen(false);
    
    try {
      await addStudent({
        name,
        gender,
        totalPoints: 0,
        availablePoints: 0,
        avatar: avatar || '',
      });
      console.log('✅ 单个学生添加成功:', name);
      showToast.success(`成功添加学生: ${name}`);
      
      // v1.7: 强制重新加载以确保显示（备用方案）
      // 如果乐观更新失效，这会确保数据显示
      setTimeout(() => {
        loadStudents();
      }, 100);
    } catch (error) {
      // ❌ 失败：乐观更新已自动回滚，显示错误提示
      console.error('添加学生失败:', error);
      showToast.error(`添加学生"${name}"失败，请检查网络连接后重试`);
      // 重新打开模态框，保留用户输入
      setIsAddModalOpen(true);
    }
  }, [addStudent, loadStudents]);

  // v1.9 批量添加优化：简化性别选项
  const handleAddBatch = useCallback(async (names: string[], genderOption?: 'male' | 'female') => {
    // 🚀 立即关闭模态框！用户瞬间看到所有学生出现
    setIsAddModalOpen(false);
    
    try {
      await batchAddStudents(names, genderOption);
      console.log('✅ 批量学生添加成功:', names.join(', '), '性别:', genderOption);
      showToast.success(`成功添加${names.length}名学生：${names.join('、')}`);
      
      // v1.8: 强制重新加载以确保显示
      setTimeout(() => {
        loadStudents();
      }, 100);
    } catch (error) {
      // ❌ 失败：乐观更新已自动回滚，显示错误提示
      console.error('批量添加学生失败:', error);
      showToast.error(`批量添加${names.length}名学生失败，请检查网络连接后重试`);
      // 重新打开模态框，让用户可以重新尝试
      setIsAddModalOpen(true);
    }
  }, [batchAddStudents, loadStudents]);

  const handleDeleteStudent = (student: Student) => {
    // v1.6: 使用非阻塞确认方式，暂时保留confirm，后续可改为自定义确认弹窗
    if (confirm(`确定要删除学生"${student.name}"吗？此操作不可撤销。`)) {
      deleteStudent(student.id);
      showToast.success(`已删除学生 ${student.name}`);
    }
  };

  // v1.2 新的Modal处理函数
  const handleShowAddModal = (student: Student) => {
    setPointsModals(prev => ({
      ...prev,
      add: { isOpen: true, student }
    }));
  };

  const handleShowDeductModal = (student: Student) => {
    setPointsModals(prev => ({
      ...prev,
      deduct: { isOpen: true, student }
    }));
  };

  const handleShowHistory = (student: Student) => {
    setPointsModals(prev => ({
      ...prev,
      history: { isOpen: true, student }
    }));
  };

  const handleShowShop = (student: Student) => {
    setPointsModals(prev => ({
      ...prev,
      shop: { isOpen: true, student }
    }));
  };

  // 关闭所有Modal
  const closeAllModals = () => {
    setPointsModals({
      add: { isOpen: false, student: null },
      deduct: { isOpen: false, student: null },
      history: { isOpen: false, student: null },
      shop: { isOpen: false, student: null },
    });
  };

  // 显示积分动画
  const showPointsAnimation = (studentId: string, points: number) => {
    setPointsAnimations(prev => ({
      ...prev,
      [studentId]: { points, show: true }
    }));
    
    // v1.3 性能优化：0.8秒后隐藏动画，减少延迟
    setTimeout(() => {
      setPointsAnimations(prev => ({
        ...prev,
        [studentId]: { points: 0, show: false }
      }));
    }, 800);
  };

  const handleRandomPick = () => {
    if (filteredStudents.length === 0) {
      showToast.warning('没有符合条件的学生');
      return;
    }
    setIsRandomPickerOpen(true);
  };


  // 切换多选模式
  const toggleMultiSelectMode = () => {
    setSelectionState(prev => ({
      ...prev,
      isMultiSelectMode: !prev.isMultiSelectMode,
      selectedStudentIds: [], // 切换模式时清空选择
    }));
  };

  // 选择/取消选择学生
  const toggleStudentSelection = (studentId: string) => {
    setSelectionState(prev => ({
      ...prev,
      selectedStudentIds: prev.selectedStudentIds.includes(studentId)
        ? prev.selectedStudentIds.filter(id => id !== studentId)
        : [...prev.selectedStudentIds, studentId],
    }));
  };

  // 全选/取消全选
  const toggleSelectAll = () => {
    const { selectedStudentIds, isMultiSelectMode } = selectionState;
    if (!isMultiSelectMode) return;

    const allStudentIds = filteredStudents.map(s => s.id);
    const isAllSelected = allStudentIds.every(id => selectedStudentIds.includes(id));

    setSelectionState(prev => ({
      ...prev,
      selectedStudentIds: isAllSelected ? [] : allStudentIds,
    }));
  };

  // v1.3 头像更新处理
  const handleAvatarUpdate = async (studentId: string, avatar: string) => {
    try {
      const student = students.find(s => s.id === studentId);
      if (!student) return;
      
      // 更新学生头像
      const { updateStudent } = useStudentStore.getState();
      await updateStudent(studentId, { ...student, avatar });
      
      // 重新加载学生数据
      await loadStudents();
    } catch (error) {
      console.error('头像更新失败:', error);
      showToast.error('头像更新失败，请重试');
    }
  };

  // v1.3 批量操作处理
  const handleBatchPoints = async (points: number, reason: string) => {
    const { selectedStudentIds } = selectionState;
    
    try {
      // 导入历史记录store
      const { useHistoryStore } = await import('../../stores/useHistoryStore');
      const { addHistory } = useHistoryStore.getState();
      
      for (const studentId of selectedStudentIds) {
        const student = students.find(s => s.id === studentId);
        if (student) {
          await addPoints(studentId, points, reason);
          
          // 添加历史记录
          await addHistory({
            studentId,
            studentName: student.name,
            points,
            reason,
            category: 'batch',
            type: points > 0 ? 'add' : 'deduct',
            isRevoked: false
          });
          
          // 显示动画
          showPointsAnimation(studentId, points);
        }
      }
      
      // 操作完成后清空选择
      setSelectionState(prev => ({
        ...prev,
        selectedStudentIds: [],
      }));
      
      showToast.success(`批量操作完成！已为${selectedStudentIds.length}名学生${points > 0 ? '加' : '减'}${Math.abs(points)}分`);
    } catch (error) {
      console.error('批量操作失败:', error);
      throw error;
    }
  };

  if (isLoading) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <div className="text-center">
          <div className="w-8 h-8 border-4 border-purple-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">加载中...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 flex">
      {/* 主内容区 */}
      <div className="flex-1 p-6 overflow-y-auto">
        {/* 工具栏 */}
        <div className="mb-6 space-y-4">
          {/* 搜索 */}
          <div className="flex gap-4">
            <div className="flex-1">
              <Input
                icon={Search}
                placeholder="搜索学生姓名..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
          </div>

          {/* 操作按钮 */}
          <div className="flex gap-3 items-center">
            <Button
              icon={Plus}
              onClick={() => setIsAddModalOpen(true)}
            >
              添加学生
            </Button>
            
            {/* 批量加减分模式切换 */}
            <Button
              variant={selectionState.isMultiSelectMode ? 'primary' : 'secondary'}
              icon={selectionState.isMultiSelectMode ? CheckSquare : Square}
              onClick={toggleMultiSelectMode}
            >
              批量加减分: {selectionState.isMultiSelectMode ? 'ON' : 'OFF'}
            </Button>
            
            <Button
              variant="secondary"
              icon={Shuffle}
              onClick={handleRandomPick}
              disabled={filteredStudents.length === 0}
            >
              随机点名
            </Button>
            
            {/* 批量操作按钮 */}
            {selectionState.isMultiSelectMode && (
              <>
                <Button
                  variant="secondary"
                  onClick={toggleSelectAll}
                  disabled={filteredStudents.length === 0}
                  size="sm"
                >
                  {filteredStudents.every(s => selectionState.selectedStudentIds.includes(s.id)) ? '取消全选' : '全选'}
                </Button>
                <Button
                  variant="success"
                  onClick={() => setBatchModal({ isOpen: true, type: 'add' })}
                  disabled={selectionState.selectedStudentIds.length === 0}
                  size="sm"
                >
                  自定义加分
                </Button>
                <Button
                  variant="danger"
                  onClick={() => setBatchModal({ isOpen: true, type: 'deduct' })}
                  disabled={selectionState.selectedStudentIds.length === 0}
                  size="sm"
                >
                  自定义减分
                </Button>
              </>
            )}
            
          </div>
          
          {/* 多选状态显示 */}
          {selectionState.isMultiSelectMode && selectionState.selectedStudentIds.length > 0 && (
            <Card className="bg-purple-50 border-purple-200">
              <p className="text-sm text-purple-800">
                💡 当前选中: <span className="font-bold">{selectionState.selectedStudentIds.length}</span>名学生
              </p>
            </Card>
          )}
        </div>


        {/* 学生列表 */}
        {filteredStudents.length > 0 ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
            <AnimatePresence mode="popLayout">
              {filteredStudents.map((student, index) => (
                <motion.div
                  key={student.id}
                  initial={{ opacity: 0, scale: 0.8, y: 20 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.8, y: -20 }}
                  transition={{
                    type: "spring",
                    stiffness: 260,
                    damping: 20,
                    delay: index * 0.05 // v1.5 错开动画：每个学生延迟50ms
                  }}
                  layout
                >
                  <StudentCard
                    student={student}
                    onDelete={handleDeleteStudent}
                    onShowAddModal={handleShowAddModal}
                    onShowDeductModal={handleShowDeductModal}
                    onShowHistory={handleShowHistory}
                    onShowShop={handleShowShop}
                    onAvatarUpdate={handleAvatarUpdate}
                    isMultiSelectMode={selectionState.isMultiSelectMode}
                    isSelected={selectionState.selectedStudentIds.includes(student.id)}
                    onToggleSelect={toggleStudentSelection}
                    showPointsAnimation={pointsAnimations[student.id]}
                  />
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        ) : (
          <div className="text-center py-12">
            <Users className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              {searchQuery ? '没有找到匹配的学生' : '还没有添加学生'}
            </h3>
            <p className="text-gray-500 mb-6">
              {searchQuery 
                ? '尝试调整搜索条件'
                : '点击"添加学生"按钮开始添加学生信息'
              }
            </p>
            {!searchQuery && (
              <Button
                icon={Plus}
                onClick={() => setIsAddModalOpen(true)}
              >
                添加学生
              </Button>
            )}
          </div>
        )}
      </div>

      {/* 4列功能边栏 */}
      <RightSidebar />

      {/* 添加学生弹窗 */}
      <AddStudentModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        onAddSingle={handleAddSingle}
        onAddBatch={handleAddBatch}
      />
      
      {/* v2.1 随机点名聚光灯 */}
      <RandomPickerModal
        isOpen={isRandomPickerOpen}
        onClose={() => setIsRandomPickerOpen(false)}
      />
      

      {/* v1.2 新增Modal组件 */}
      <PointsAddModal
        isOpen={pointsModals.add.isOpen}
        onClose={closeAllModals}
        student={pointsModals.add.student}
        onSuccess={(points) => {
          if (pointsModals.add.student) {
            showPointsAnimation(pointsModals.add.student.id, points);
          }
        }}
      />
      
      <PointsDeductModal
        isOpen={pointsModals.deduct.isOpen}
        onClose={closeAllModals}
        student={pointsModals.deduct.student}
        onSuccess={(points) => {
          if (pointsModals.deduct.student) {
            showPointsAnimation(pointsModals.deduct.student.id, points);
          }
        }}
      />
      
      <PointsHistoryModal
        isOpen={pointsModals.history.isOpen}
        onClose={closeAllModals}
        student={pointsModals.history.student}
      />
      
      <PersonalShopModal
        isOpen={pointsModals.shop.isOpen}
        onClose={closeAllModals}
        student={pointsModals.shop.student}
        onSuccess={() => {
          // 重新加载学生数据以更新积分显示
          loadStudents();
        }}
      />
      
      {/* v1.3 批量操作弹窗 */}
      <BatchPointsModal
        isOpen={batchModal.isOpen}
        type={batchModal.type}
        selectedStudents={students.filter(s => selectionState.selectedStudentIds.includes(s.id))}
        onConfirm={handleBatchPoints}
        onClose={() => setBatchModal({ ...batchModal, isOpen: false })}
      />
    </div>
  );
};

export default StudentsPage;