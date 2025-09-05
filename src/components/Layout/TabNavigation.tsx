import React, { useState } from 'react';
import { Users, UserCheck, FileDown, RotateCcw, Trash2, Timer } from 'lucide-react';
import { TabType, SystemFunction } from '../../types';
import { useAppStore } from '../../stores/useAppStore';
import { useStudentStore } from '../../stores/useStudentStore';
import { useGroupStore } from '../../stores/useGroupStore';
import { motion } from 'framer-motion';
import TimerModal from '../UI/TimerModal';
import * as XLSX from 'xlsx';

const mainTabs = [
  { id: 'students' as TabType, label: '学生管理', icon: Users },
  { id: 'groups' as TabType, label: '小组管理', icon: UserCheck },
];

const systemFunctions = [
  { id: 'export-details' as SystemFunction, label: '积分导出明细', icon: FileDown },
  { id: 'reset-points' as SystemFunction, label: '积分清零', icon: RotateCcw },
  { id: 'delete-all' as SystemFunction, label: '删除学生', icon: Trash2 },
  { id: 'timer' as SystemFunction, label: '计时器', icon: Timer },
  // 已移除: 修改密码 按钮不再显示
];

const TabNavigation: React.FC = () => {
  const { activeTab, setActiveTab } = useAppStore();
  const { students, loadStudents } = useStudentStore();
  const { groups } = useGroupStore();
  
  // v1.4 计时器Modal状态
  const [isTimerModalOpen, setIsTimerModalOpen] = useState(false);
  

  // Excel导出功能
  const exportToExcel = async () => {
    try {
      // 准备学生基本数据
      const studentsData = students.map((student, index) => ({
        '排名': index + 1,
        '姓名': student.name,
        '性别': student.gender === 'male' ? '男' : '女',
        '总积分': student.totalPoints,
        '可用积分': student.availablePoints,
        '所属小组': groups.find(g => g.id === student.groupId)?.name || '未分组',
        '创建时间': new Date(student.createTime).toLocaleDateString('zh-CN'),
        '最后更新': new Date(student.updateTime).toLocaleDateString('zh-CN'),
      }));

      // 准备小组统计数据
      const groupsData = groups.map((group, index) => {
        const groupStudents = students.filter(s => s.groupId === group.id);
        const totalPoints = groupStudents.reduce((sum, s) => sum + s.totalPoints, 0);
        return {
          '排名': index + 1,
          '小组名称': group.name,
          '成员数量': groupStudents.length,
          '总积分': totalPoints,
          '平均积分': groupStudents.length > 0 ? Math.round(totalPoints / groupStudents.length) : 0,
          '创建时间': new Date(group.createTime).toLocaleDateString('zh-CN'),
        };
      });

      // 创建工作簿
      const wb = XLSX.utils.book_new();
      
      // 添加学生明细工作表
      const studentsWS = XLSX.utils.json_to_sheet(studentsData);
      XLSX.utils.book_append_sheet(wb, studentsWS, '学生明细');
      
      // 添加小组统计工作表
      if (groups.length > 0) {
        const groupsWS = XLSX.utils.json_to_sheet(groupsData);
        XLSX.utils.book_append_sheet(wb, groupsWS, '小组统计');
      }
      
      // 导出文件
      const fileName = `班级积分明细_${new Date().toISOString().split('T')[0]}.xlsx`;
      XLSX.writeFile(wb, fileName);
      
      alert(`导出成功！文件保存为: ${fileName}`);
    } catch (error) {
      console.error('导出失败:', error);
      alert('导出失败，请重试');
    }
  };

  // 积分清零功能
  const resetAllPoints = async () => {
    try {
      const { updateStudent } = useStudentStore.getState();
      
      // 批量重置所有学生积分
      for (const student of students) {
        await updateStudent(student.id, {
          totalPoints: 0,
          availablePoints: 0,
        });
      }
      
      // 重新加载数据
      await loadStudents();
      alert('所有学生积分已清零');
    } catch (error) {
      console.error('积分清零失败:', error);
      alert('积分清零失败，请重试');
    }
  };

  // 删除所有学生功能
  const deleteAllStudents = async () => {
    try {
      const { deleteStudent } = useStudentStore.getState();
      
      // 批量删除所有学生
      for (const student of students) {
        await deleteStudent(student.id);
      }
      
      alert('所有学生数据已删除');
    } catch (error) {
      console.error('删除学生失败:', error);
      alert('删除学生失败，请重试');
    }
  };


  // 修改密码功能
  // 已移除修改密码交互逻辑


  const handleSystemFunction = async (funcId: SystemFunction) => {
    switch (funcId) {
      case 'export-details':
        if (students.length === 0) {
          alert('没有学生数据可导出');
          break;
        }
        await exportToExcel();
        break;
        
      case 'reset-points':
        if (students.length === 0) {
          alert('没有学生数据可清零');
          break;
        }
        if (confirm('确定要清零所有学生的积分吗？此操作不可撤销！')) {
          await resetAllPoints();
        }
        break;
        
      case 'delete-all':
        if (students.length === 0) {
          alert('没有学生数据可删除');
          break;
        }
        const confirmText = `确定要删除所有${students.length}名学生的数据吗？此操作不可撤销！`;
        if (confirm(confirmText)) {
          await deleteAllStudents();
        }
        break;
      
      case 'timer':
        setIsTimerModalOpen(true);
        break;
        
      // 已移除 change-password 案例
    }
  };

  return (
    <nav className="h-12 bg-white border-b border-gray-200 overflow-x-auto">
      <div className="flex items-center h-full px-6">
        {/* 主要Tab */}
        <div className="flex items-center gap-2">
          {mainTabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`
                  relative flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-all duration-200 whitespace-nowrap
                  ${isActive 
                    ? 'text-primary-purple bg-purple-50' 
                    : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
                  }
                `}
              >
                <Icon className="w-4 h-4" />
                <span className="text-sm">{tab.label}</span>
                
                {isActive && (
                  <motion.div
                    layoutId="activeTab"
                    className="absolute inset-0 bg-gradient-to-r from-purple-100 to-pink-100 rounded-lg -z-10"
                    transition={{ type: "spring", bounce: 0.2, duration: 0.6 }}
                  />
                )}
              </button>
            );
          })}
        </div>

        {/* 分隔线 */}
        <div className="mx-4 h-6 w-px bg-gray-300" />

        {/* 系统功能按钮 */}
        <div className="flex items-center gap-2">
          {systemFunctions.map((func) => {
            const Icon = func.icon;
            const buttonText = func.label;
            
            return (
              <button
                key={func.id}
                onClick={() => handleSystemFunction(func.id)}
                className="flex items-center gap-2 px-3 py-2 rounded-lg font-medium transition-all duration-200 whitespace-nowrap text-gray-600 hover:text-gray-900 hover:bg-gray-50"
              >
                <Icon className="w-4 h-4" />
                <span className="text-sm">{buttonText}</span>
              </button>
            );
          })}
        </div>
      </div>
      
      {/* 渐变分隔线 */}
      <div className="h-1 bg-gradient-to-r from-primary-purple via-primary-pink to-purple-600" />
      
      {/* v1.4 计时器Modal */}
      <TimerModal
        isOpen={isTimerModalOpen}
        onClose={() => setIsTimerModalOpen(false)}
      />
    </nav>
  );
};

export default TabNavigation;