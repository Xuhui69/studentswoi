import React, { useState, useEffect, useMemo } from 'react';
import { History, Plus, Minus, ShoppingCart, RotateCcw, Download, Filter, Calendar } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { Student, PointHistory } from '../../types';
import Modal from '../UI/Modal';
import Button from '../UI/Button';
import Card from '../UI/Card';
import { useHistoryStore } from '../../stores/useHistoryStore';
import { useStudentStore } from '../../stores/useStudentStore';

interface PointsHistoryModalProps {
  isOpen: boolean;
  onClose: () => void;
  student: Student | null;
}

const PointsHistoryModal: React.FC<PointsHistoryModalProps> = ({
  isOpen,
  onClose,
  student,
}) => {
  const [selectedType, setSelectedType] = useState<'all' | 'add' | 'deduct' | 'exchange'>('all');
  const [histories, setHistories] = useState<PointHistory[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isRevoking, setIsRevoking] = useState<string | null>(null);

  const { loadStudentHistory, revokeHistory, exportStudentHistory } = useHistoryStore();
  const { loadStudents } = useStudentStore();

  // 过滤历史记录
  const filteredHistories = useMemo(() => {
    if (selectedType === 'all') {
      return histories;
    }
    return histories.filter(history => history.type === selectedType);
  }, [histories, selectedType]);

  // 加载学生历史记录
  const loadHistory = async () => {
    if (!student) return;
    
    setIsLoading(true);
    try {
      const studentHistories = await loadStudentHistory(student.id);
      setHistories(studentHistories);
    } catch (error) {
      console.error('加载历史记录失败:', error);
      alert('加载历史记录失败');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (isOpen && student) {
      loadHistory();
    }
  }, [isOpen, student]);

  // 撤回历史记录
  const handleRevoke = async (historyId: string) => {
    const history = histories.find(h => h.id === historyId);
    if (!history) return;

    if (!confirm(`确定要撤回这条记录吗？\n\n操作：${history.reason}\n分值：${history.points > 0 ? '+' : ''}${history.points}分\n\n撤回后将反向操作积分。`)) {
      return;
    }

    setIsRevoking(historyId);
    try {
      const success = await revokeHistory(historyId);
      if (success) {
        // 重新加载历史记录和学生数据
        await loadHistory();
        await loadStudents();
        alert('记录已成功撤回');
      } else {
        alert('撤回失败，请重试');
      }
    } catch (error) {
      console.error('撤回记录失败:', error);
      alert('撤回失败，请重试');
    } finally {
      setIsRevoking(null);
    }
  };

  // 导出历史记录
  const handleExport = async () => {
    if (!student) return;

    try {
      await exportStudentHistory(student.id, student.name);
    } catch (error) {
      console.error('导出历史记录失败:', error);
      alert('导出失败，请重试');
    }
  };

  // 获取操作类型图标和颜色
  const getTypeInfo = (type: string) => {
    switch (type) {
      case 'add':
        return {
          icon: <Plus className="w-4 h-4" />,
          color: 'text-green-600',
          bgColor: 'bg-green-100',
          name: '加分'
        };
      case 'deduct':
        return {
          icon: <Minus className="w-4 h-4" />,
          color: 'text-red-600',
          bgColor: 'bg-red-100',
          name: '减分'
        };
      case 'exchange':
        return {
          icon: <ShoppingCart className="w-4 h-4" />,
          color: 'text-purple-600',
          bgColor: 'bg-purple-100',
          name: '兑换'
        };
      default:
        return {
          icon: <History className="w-4 h-4" />,
          color: 'text-gray-600',
          bgColor: 'bg-gray-100',
          name: '未知'
        };
    }
  };

  // 格式化时间
  const formatTime = (timestamp: number) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    const diffDays = Math.floor(diffHours / 24);

    if (diffHours < 1) {
      return '刚刚';
    } else if (diffHours < 24) {
      return `${diffHours}小时前`;
    } else if (diffDays < 7) {
      return `${diffDays}天前`;
    } else {
      return date.toLocaleDateString('zh-CN', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
    }
  };

  const typeFilters = [
    { key: 'all', name: '全部', icon: <Filter className="w-4 h-4" /> },
    { key: 'add', name: '加分', icon: <Plus className="w-4 h-4" /> },
    { key: 'deduct', name: '减分', icon: <Minus className="w-4 h-4" /> },
    { key: 'exchange', name: '兑换', icon: <ShoppingCart className="w-4 h-4" /> },
  ];

  return (
    <Modal 
      isOpen={isOpen} 
      onClose={onClose} 
      title={`${student?.name} 的积分历史`}
      size="lg"
    >
      <div className="space-y-6">
        {/* 工具栏 */}
        <div className="flex items-center justify-between">
          <div className="flex gap-2 overflow-x-auto">
            {typeFilters.map((filter) => (
              <button
                key={filter.key}
                onClick={() => setSelectedType(filter.key as any)}
                className={`flex items-center gap-2 px-3 py-2 rounded-lg font-medium whitespace-nowrap transition-all ${
                  selectedType === filter.key
                    ? 'bg-purple-100 text-purple-700 border border-purple-300'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                {filter.icon}
                {filter.name}
              </button>
            ))}
          </div>

          <Button
            variant="secondary"
            size="sm"
            icon={Download}
            onClick={handleExport}
            disabled={histories.length === 0}
          >
            导出
          </Button>
        </div>

        {/* 统计信息 */}
        {student && (
          <div className="grid grid-cols-2 gap-4">
            <Card className="bg-gradient-to-r from-green-50 to-emerald-50 border-green-200">
              <div className="p-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-gray-700">总积分</span>
                  <span className="text-lg font-bold text-green-700">{student.totalPoints}</span>
                </div>
              </div>
            </Card>
            <Card className="bg-gradient-to-r from-purple-50 to-indigo-50 border-purple-200">
              <div className="p-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-gray-700">可用积分</span>
                  <span className="text-lg font-bold text-purple-700">{student.availablePoints}</span>
                </div>
              </div>
            </Card>
          </div>
        )}

        {/* 历史记录列表 */}
        <div className="space-y-3 max-h-96 overflow-y-auto">
          {isLoading ? (
            <div className="text-center py-12">
              <div className="w-8 h-8 border-4 border-purple-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
              <p className="text-gray-600">加载中...</p>
            </div>
          ) : filteredHistories.length > 0 ? (
            <AnimatePresence>
              {filteredHistories.map((history, index) => {
                const typeInfo = getTypeInfo(history.type);
                return (
                  <motion.div
                    key={history.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -20 }}
                    transition={{ delay: index * 0.05 }}
                  >
                    <Card 
                      className={`${
                        history.isRevoked 
                          ? 'opacity-50 bg-gray-50 border-gray-200' 
                          : 'hover:shadow-md'
                      } transition-all`}
                    >
                      <div className="p-4">
                        <div className="flex items-start justify-between">
                          <div className="flex items-start gap-3 flex-1">
                            <div className={`p-2 rounded-full ${typeInfo.bgColor} ${typeInfo.color}`}>
                              {typeInfo.icon}
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-2 mb-1">
                                <h4 className="font-medium text-gray-900 truncate">
                                  {history.reason}
                                </h4>
                                {history.isRevoked && (
                                  <span className="px-2 py-1 text-xs bg-gray-200 text-gray-600 rounded-full">
                                    已撤回
                                  </span>
                                )}
                              </div>
                              <div className="flex items-center gap-3 text-sm text-gray-500">
                                <span className="flex items-center gap-1">
                                  <Calendar className="w-3 h-3" />
                                  {formatTime(history.timestamp)}
                                </span>
                                <span>{typeInfo.name}</span>
                                <span>{history.category}</span>
                              </div>
                            </div>
                          </div>
                          
                          <div className="flex items-center gap-3 ml-4">
                            <div className={`text-lg font-bold ${
                              history.points > 0 ? 'text-green-600' : 'text-red-600'
                            }`}>
                              {history.points > 0 ? '+' : ''}{history.points}分
                            </div>
                            
                            {!history.isRevoked && (
                              <Button
                                variant="secondary"
                                size="sm"
                                icon={RotateCcw}
                                onClick={() => handleRevoke(history.id)}
                                loading={isRevoking === history.id}
                                disabled={!!isRevoking}
                                className="opacity-0 group-hover:opacity-100 transition-opacity"
                              >
                                撤回
                              </Button>
                            )}
                          </div>
                        </div>
                      </div>
                    </Card>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          ) : (
            <div className="text-center py-12 text-gray-500">
              <History className="w-12 h-12 text-gray-300 mx-auto mb-3" />
              <p>
                {selectedType === 'all' 
                  ? '暂无积分记录' 
                  : `暂无${typeFilters.find(f => f.key === selectedType)?.name}记录`
                }
              </p>
            </div>
          )}
        </div>

        {/* 操作按钮 */}
        <div className="flex justify-end pt-4 border-t">
          <Button onClick={onClose}>
            关闭
          </Button>
        </div>
      </div>
    </Modal>
  );
};

export default PointsHistoryModal;