import React, { useState, useMemo } from 'react';
import { Search, Users, UserCheck, Filter } from 'lucide-react';
import { Student } from '../../types';
import Modal from '../UI/Modal';
import Input from '../UI/Input';
import Button from '../UI/Button';
import Card from '../UI/Card';
import { motion } from 'framer-motion';

interface AddGroupMemberModalProps {
  isOpen: boolean;
  onClose: () => void;
  groupName: string;
  ungroupedStudents: Student[];
  onAddMember: (studentId: string) => void;
}

const AddGroupMemberModal: React.FC<AddGroupMemberModalProps> = ({
  isOpen,
  onClose,
  groupName,
  ungroupedStudents,
  onAddMember,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedGender, setSelectedGender] = useState<'all' | 'male' | 'female'>('all');
  const [selectedStudents, setSelectedStudents] = useState<Set<string>>(new Set());
  const [isAddingMultiple, setIsAddingMultiple] = useState(false);

  // 过滤学生
  const filteredStudents = useMemo(() => {
    return ungroupedStudents.filter(student => {
      const matchesSearch = student.name.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesGender = selectedGender === 'all' || student.gender === selectedGender;
      return matchesSearch && matchesGender;
    });
  }, [ungroupedStudents, searchQuery, selectedGender]);

  // 处理单个学生添加
  const handleSingleAdd = (studentId: string) => {
    onAddMember(studentId);
    handleClose();
  };

  // 切换学生选择
  const toggleStudentSelection = (studentId: string) => {
    const newSelected = new Set(selectedStudents);
    if (newSelected.has(studentId)) {
      newSelected.delete(studentId);
    } else {
      newSelected.add(studentId);
    }
    setSelectedStudents(newSelected);
  };

  // 处理批量添加
  const handleBatchAdd = () => {
    if (selectedStudents.size === 0) {
      alert('请先选择要添加的学生');
      return;
    }

    selectedStudents.forEach(studentId => {
      onAddMember(studentId);
    });
    
    handleClose();
  };

  // 关闭并重置状态
  const handleClose = () => {
    setSearchQuery('');
    setSelectedGender('all');
    setSelectedStudents(new Set());
    setIsAddingMultiple(false);
    onClose();
  };

  // 全选/取消全选
  const handleSelectAll = () => {
    if (selectedStudents.size === filteredStudents.length) {
      setSelectedStudents(new Set());
    } else {
      setSelectedStudents(new Set(filteredStudents.map(s => s.id)));
    }
  };

  if (!isOpen) return null;

  return (
    <Modal 
      isOpen={isOpen} 
      onClose={handleClose} 
      title={`向"${groupName}"添加成员`}
      size="lg"
    >
      <div className="space-y-6">
        {/* 统计信息 */}
        <div className="bg-gradient-to-r from-blue-50 to-purple-50 p-4 rounded-lg border border-blue-200">
          <div className="flex items-center gap-2 text-blue-700">
            <Users className="w-5 h-5" />
            <span className="font-medium">
              可添加学生：{filteredStudents.length}人
              {selectedStudents.size > 0 && ` | 已选择：${selectedStudents.size}人`}
            </span>
          </div>
        </div>

        {/* 搜索和筛选 */}
        <div className="space-y-4">
          <div className="flex gap-4">
            <div className="flex-1">
              <Input
                icon={Search}
                placeholder="搜索学生姓名..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            <div className="flex items-center gap-2">
              <Filter className="w-4 h-4 text-gray-500" />
              <select
                value={selectedGender}
                onChange={(e) => setSelectedGender(e.target.value as 'all' | 'male' | 'female')}
                className="px-3 py-2 border border-gray-300 rounded-md text-sm focus:ring-2 focus:ring-purple-500 focus:border-transparent"
              >
                <option value="all">全部</option>
                <option value="male">男生</option>
                <option value="female">女生</option>
              </select>
            </div>
          </div>

          {/* 操作模式切换 */}
          <div className="flex gap-2 p-1 bg-gray-100 rounded-lg">
            <button
              onClick={() => {
                setIsAddingMultiple(false);
                setSelectedStudents(new Set());
              }}
              className={`flex-1 flex items-center justify-center gap-2 py-2 px-4 rounded-md font-medium transition-all ${
                !isAddingMultiple
                  ? 'bg-white text-purple-600 shadow-sm'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              <UserCheck className="w-4 h-4" />
              单个添加
            </button>
            <button
              onClick={() => setIsAddingMultiple(true)}
              className={`flex-1 flex items-center justify-center gap-2 py-2 px-4 rounded-md font-medium transition-all ${
                isAddingMultiple
                  ? 'bg-white text-purple-600 shadow-sm'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              <Users className="w-4 h-4" />
              批量添加
            </button>
          </div>

          {/* 批量操作按钮 */}
          {isAddingMultiple && (
            <div className="flex gap-2">
              <Button
                variant="secondary"
                size="sm"
                onClick={handleSelectAll}
                disabled={filteredStudents.length === 0}
              >
                {selectedStudents.size === filteredStudents.length ? '取消全选' : '全选'}
              </Button>
              {selectedStudents.size > 0 && (
                <Button
                  variant="primary"
                  size="sm"
                  onClick={handleBatchAdd}
                >
                  添加选中的{selectedStudents.size}人
                </Button>
              )}
            </div>
          )}
        </div>

        {/* 学生列表 */}
        <div className="max-h-96 overflow-y-auto border border-gray-200 rounded-lg">
          {filteredStudents.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-4">
              {filteredStudents.map((student, index) => {
                const isSelected = selectedStudents.has(student.id);
                const genderColor = student.gender === 'male' ? 'bg-blue-100 text-blue-700' : 'bg-pink-100 text-pink-700';
                const genderIcon = student.gender === 'male' ? '👦' : '👧';
                
                return (
                  <motion.div
                    key={student.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.05 }}
                  >
                    <Card 
                      className={`group cursor-pointer transition-all border-2 ${
                        isSelected 
                          ? 'border-purple-400 bg-purple-50' 
                          : 'border-gray-200 hover:border-purple-300 hover:shadow-md'
                      }`}
                      onClick={() => 
                        isAddingMultiple 
                          ? toggleStudentSelection(student.id)
                          : handleSingleAdd(student.id)
                      }
                    >
                      <div className="flex items-center gap-3 p-3">
                        {/* 头像 */}
                        <div className={`w-10 h-10 rounded-full ${genderColor} flex items-center justify-center text-lg flex-shrink-0`}>
                          {student.avatar ? (
                            <img 
                              src={student.avatar} 
                              alt={student.name} 
                              className="w-full h-full rounded-full object-cover" 
                            />
                          ) : (
                            genderIcon
                          )}
                        </div>

                        {/* 学生信息 */}
                        <div className="flex-1 min-w-0">
                          <h3 className="font-semibold text-gray-900 truncate">{student.name}</h3>
                          <div className="flex items-center gap-3 text-sm text-gray-600">
                            <span>{student.gender === 'male' ? '男' : '女'}</span>
                            <span>总积分: {student.totalPoints}</span>
                            <span>可用: {student.availablePoints}</span>
                          </div>
                        </div>

                        {/* 选择指示器 */}
                        {isAddingMultiple && (
                          <div className={`w-5 h-5 rounded border-2 flex items-center justify-center transition-all ${
                            isSelected 
                              ? 'bg-purple-600 border-purple-600 text-white' 
                              : 'bg-white border-gray-300 group-hover:border-purple-400'
                          }`}>
                            {isSelected && (
                              <motion.div
                                initial={{ scale: 0 }}
                                animate={{ scale: 1 }}
                                transition={{ type: "spring", bounce: 0.5 }}
                              >
                                ✓
                              </motion.div>
                            )}
                          </div>
                        )}

                        {/* 单个添加指示器 */}
                        {!isAddingMultiple && (
                          <div className="opacity-0 group-hover:opacity-100 transition-opacity">
                            <div className="w-5 h-5 rounded-full bg-purple-600 flex items-center justify-center text-white text-xs">
                              +
                            </div>
                          </div>
                        )}
                      </div>
                    </Card>
                  </motion.div>
                );
              })}
            </div>
          ) : (
            <div className="text-center py-12 text-gray-400">
              <Users className="w-12 h-12 mx-auto mb-3" />
              <p className="text-lg">
                {searchQuery || selectedGender !== 'all' ? '没有找到匹配的学生' : '暂无可添加的学生'}
              </p>
              <p className="text-sm mt-1">
                {searchQuery || selectedGender !== 'all' 
                  ? '尝试调整搜索条件' 
                  : '所有学生都已分组'
                }
              </p>
            </div>
          )}
        </div>

        {/* 底部操作按钮 */}
        <div className="flex gap-3 pt-4 border-t border-gray-200">
          <Button
            variant="secondary"
            onClick={handleClose}
            className="flex-1"
          >
            取消
          </Button>
          {!isAddingMultiple && filteredStudents.length > 0 && (
            <div className="flex-1 text-center text-sm text-gray-500 py-2">
              点击学生卡片即可添加到小组
            </div>
          )}
        </div>
      </div>
    </Modal>
  );
};

export default AddGroupMemberModal;