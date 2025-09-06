import React, { memo } from 'react';
import { useDroppable } from '@dnd-kit/core';
import { Edit3, Trash2, UserPlus, Plus, Zap, Trophy, Users, Sparkles } from 'lucide-react';
import { Group, Student } from '../../types';
// import MiniMemberCard from './MiniMemberCard';
import DraggableStudentCard from './DraggableStudentCard';
import Button from '../UI/Button';
import { motion, AnimatePresence } from 'framer-motion';

interface DroppableGroupAreaProps {
  group: Group;
  students: Student[];
  onEditGroup: (group: Group) => void;
  onDeleteGroup: (group: Group) => void;
  onAddStudent: (groupId: string) => void;
  onBatchAddPoints: (groupId: string, points: number, reason: string) => void;
  onOpenBatchModal: (groupId: string, type: 'add' | 'deduct') => void;
  onStudentDoubleClick: (student: Student) => void;
}

const DroppableGroupArea: React.FC<DroppableGroupAreaProps> = ({
  group,
  students,
  onEditGroup,
  onDeleteGroup,
  onAddStudent,
  onBatchAddPoints: _onBatchAddPoints,
  onOpenBatchModal,
  onStudentDoubleClick,
}) => {
  const { setNodeRef, isOver } = useDroppable({
    id: `group-${group.id}`,
    data: {
      type: 'group',
      groupId: group.id,
    },
  });

  // 动态网格：10列，最多展示5行；高度随成员数增长
  const maxCapacity = 50;
  const columnsPerRow = 10;
  const maxRows = 5;

  // 按排名排序学生
  const sortedStudents = [...students].sort((a, b) => b.totalPoints - a.totalPoints);

  // 根据成员数量动态计算行数（多渲染一行作为缓冲，最多5行）
  const rowsNeeded = Math.ceil(sortedStudents.length / columnsPerRow);
  const rowsToShow = Math.min(Math.max(rowsNeeded + 1, 1), maxRows);
  const gridRows = Array.from({ length: rowsToShow }, (_, rowIndex) =>
    Array.from({ length: columnsPerRow }, (_, colIndex) => {
      const studentIndex = rowIndex * columnsPerRow + colIndex;
      return studentIndex < sortedStudents.length ? sortedStudents[studentIndex] : null;
    })
  );

  // 批量操作入口由上层通过 onOpenBatchModal 控制弹窗

  // v1.9 美化：计算小组统计数据
  const groupStats = {
    totalPoints: students.reduce((sum, s) => sum + s.totalPoints, 0),
    availablePoints: students.reduce((sum, s) => sum + s.availablePoints, 0),
    avgPoints: students.length > 0
      ? Math.round(students.reduce((sum, s) => sum + s.totalPoints, 0) / students.length)
      : 0,
    topStudent: sortedStudents[0]
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white rounded-xl shadow-lg border border-gray-200 overflow-hidden hover:shadow-xl transition-shadow"
    >
      {/* v1.9 美化：迷你卡片标题栏 */}
      <div className="bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 text-white p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-white bg-opacity-20 rounded-lg backdrop-blur-sm">
              <Users className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-xl font-bold flex items-center gap-2">
                {group.name}
                <Sparkles className="w-4 h-4 text-yellow-300" />
              </h3>
              <div className="flex items-center gap-4 mt-1 text-sm text-white/80">
                <span className="flex items-center gap-1">
                  <Users className="w-3 h-3" />
                  {students.length}人
                </span>
                <span className="flex items-center gap-1">
                  <Trophy className="w-3 h-3" />
                  总分: {groupStats.totalPoints}
                </span>
                <span className="flex items-center gap-1">
                  <Trophy className="w-3 h-3" />
                  可用: {groupStats.availablePoints}
                </span>
              </div>
            </div>
          </div>
          
          <div className="flex items-center gap-2">
            {/* 批量操作按钮（自定义） */}
            <Button
              size="sm"
              variant="secondary"
              icon={Zap}
              onClick={() => onOpenBatchModal(group.id, 'add')}
              className="bg-white bg-opacity-20 hover:bg-opacity-30 text-white border-white border-opacity-30"
              disabled={students.length === 0}
            >
              批量加分
            </Button>
            <Button
              size="sm"
              variant="secondary"
              icon={Zap}
              onClick={() => onOpenBatchModal(group.id, 'deduct')}
              className="bg-white bg-opacity-20 hover:bg-opacity-30 text-white border-white border-opacity-30"
              disabled={students.length === 0}
            >
              批量减分
            </Button>
            
            <Button
              size="sm"
              variant="secondary"
              icon={UserPlus}
              onClick={() => onAddStudent(group.id)}
              className="bg-white bg-opacity-20 hover:bg-opacity-30 text-white border-white border-opacity-30"
            >
              添加成员
            </Button>
            
            <Button
              size="sm"
              variant="secondary"
              icon={Edit3}
              onClick={() => onEditGroup(group)}
              className="bg-white bg-opacity-20 hover:bg-opacity-30 text-white border-white border-opacity-30"
            >
              编辑
            </Button>
            
            <Button
              size="sm"
              variant="secondary"
              icon={Trash2}
              onClick={() => onDeleteGroup(group)}
              className="bg-white bg-opacity-20 hover:bg-opacity-30 text-white border-white border-opacity-30"
            >
              删除
            </Button>
          </div>
        </div>
      </div>

      {/* v1.9 美化：迷你卡片放置区域 */}
      <div
        ref={setNodeRef}
        className={`
          p-4 min-h-[150px] transition-all duration-300
          ${isOver ? 'bg-gradient-to-br from-purple-50 to-pink-50 scale-[1.02]' : 'bg-gray-50'}
        `}
      >
        {students.length > 0 ? (
          <div className="space-y-2">
            {/* v1.9 美化：优化后的迷你卡片网格 */}
            <AnimatePresence>
              {gridRows.map((row, rowIndex) => (
                <div key={rowIndex} className="grid grid-cols-10 gap-2">
                  {row.map((student, colIndex) => {
                    if (student) {
                      const rank = sortedStudents.indexOf(student) + 1;
                      return (
                        <motion.div
                          key={student.id}
                          initial={{ scale: 0, opacity: 0 }}
                          animate={{ scale: 1, opacity: 1 }}
                          exit={{ scale: 0, opacity: 0 }}
                          transition={{ 
                            delay: (rowIndex * columnsPerRow + colIndex) * 0.01,
                            type: "spring",
                            stiffness: 300
                          }}
                          whileHover={{ scale: 1.02, zIndex: 10 }}
                          className="relative"
                        >
                          {/* 前三名特殊标记 */}
                          {rank <= 3 && (
                            <div className="absolute -top-1 -right-1 z-20">
                              <span className="text-xs">
                                {rank === 1 ? '🥇' : rank === 2 ? '🥈' : '🥉'}
                              </span>
                            </div>
                          )}
                          <DraggableStudentCard
                            student={student}
                            groupId={group.id}
                            onDoubleClick={onStudentDoubleClick}
                            rank={rank}
                          />
                        </motion.div>
                      );
                    } else if (rowIndex === rowsToShow - 1 && rowIndex * columnsPerRow + colIndex < maxCapacity) {
                      // 仅在最后一行渲染占位符，保持紧凑
                      return (
                        <div
                          key={`empty-${rowIndex}-${colIndex}`}
                          className="aspect-square border border-dashed border-gray-300 rounded-lg flex items-center justify-center bg-white/50 opacity-10"
                        >
                          <Plus className="w-4 h-4 text-gray-400" />
                        </div>
                      );
                    }
                    return null;
                  })}
                </div>
              ))}
            </AnimatePresence>
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center h-64 text-gray-400">
            <UserPlus className="w-16 h-16 mb-4" />
            <p className="text-lg font-medium">暂无成员</p>
            <p className="text-sm">拖拽学生到这里或点击"添加成员"</p>
          </div>
        )}

        {/* v1.9 美化：拖拽悬停提示 */}
        <AnimatePresence>
          {isOver && (
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="absolute inset-0 bg-gradient-to-br from-purple-400/20 to-pink-400/20 backdrop-blur-sm rounded-xl flex items-center justify-center pointer-events-none"
            >
              <motion.div 
                className="text-center p-6 bg-white rounded-xl shadow-2xl"
                animate={{ y: [0, -10, 0] }}
                transition={{ repeat: Infinity, duration: 1 }}
              >
                <UserPlus className="w-16 h-16 text-purple-600 mx-auto mb-2" />
                <p className="text-purple-800 font-bold text-lg">松开添加到</p>
                <p className="text-purple-600 text-xl font-bold">{group.name}</p>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
};

// v1.3 性能优化：使用React.memo避免不必要的重渲染
export default memo(DroppableGroupArea);
