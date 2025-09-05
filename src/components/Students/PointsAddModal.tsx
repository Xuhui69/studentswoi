import React, { useState, useEffect, useMemo } from 'react';
import { Plus, Zap, BookOpen, Award, Heart, Settings } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { Student, PointRule } from '../../types';
import { showToast } from '../UI/Toast';
import Modal from '../UI/Modal';
import Button from '../UI/Button';
import Input from '../UI/Input';
import Card from '../UI/Card';
import { useRuleStore } from '../../stores/useRuleStore';
import { useStudentStore } from '../../stores/useStudentStore';
import { useHistoryStore } from '../../stores/useHistoryStore';

interface PointsAddModalProps {
  isOpen: boolean;
  onClose: () => void;
  student: Student | null;
  onSuccess?: (points: number) => void;
}

const PointsAddModal: React.FC<PointsAddModalProps> = ({
  isOpen,
  onClose,
  student,
  onSuccess,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<'all' | 'study' | 'discipline' | 'hygiene' | 'honor' | 'other'>('all');
  const [selectedRule, setSelectedRule] = useState<PointRule | null>(null);
  const [customPoints, setCustomPoints] = useState('');
  const [customReason, setCustomReason] = useState('');
  const [mode, setMode] = useState<'preset' | 'custom'>('preset');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { rules, loadRules, subscribeToChanges } = useRuleStore();
  const { addPoints } = useStudentStore();
  const { addHistory } = useHistoryStore();

  // 过滤加分规则
  const addRules = useMemo(() => {
    return rules.filter(rule => rule.points > 0);
  }, [rules]);

  const filteredRules = useMemo(() => {
    if (selectedCategory === 'all') {
      return addRules;
    }
    return addRules.filter(rule => rule.category === selectedCategory);
  }, [addRules, selectedCategory]);
  
  // v2.1 订阅规则变化实现实时更新
  useEffect(() => {
    if (isOpen) {
      const unsubscribe = subscribeToChanges(() => {
        // 规则变化时自动重新加载
        loadRules();
      });
      
      return () => {
        unsubscribe();
      };
    }
  }, [isOpen, subscribeToChanges, loadRules]);

  useEffect(() => {
    if (isOpen && rules.length === 0) {
      loadRules();
    }
  }, [isOpen, rules.length, loadRules]);

  const handlePresetSubmit = async () => {
    if (!student || !selectedRule || isSubmitting) return;

    setIsSubmitting(true);
    try {
      // 添加积分
      await addPoints(student.id, selectedRule.points, selectedRule.name);
      
      // 添加历史记录
      await addHistory({
        studentId: student.id,
        studentName: student.name,
        points: selectedRule.points,
        reason: selectedRule.name,
        ruleId: selectedRule.id,
        category: selectedRule.category,
        type: 'add',
        isRevoked: false
      });

      // 触发动画
      onSuccess?.(selectedRule.points);
      
      // 重置状态并关闭
      setSelectedRule(null);
      onClose();
    } catch (error) {
      console.error('加分操作失败:', error);
      showToast.error('加分操作失败，请重试');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCustomSubmit = async () => {
    if (!student || !customPoints || !customReason || isSubmitting) return;

    const points = parseInt(customPoints);
    if (isNaN(points) || points <= 0) {
      showToast.error('请输入有效的正整数分值');
      return;
    }

    setIsSubmitting(true);
    try {
      // 添加积分
      await addPoints(student.id, points, customReason);
      
      // 添加历史记录
      await addHistory({
        studentId: student.id,
        studentName: student.name,
        points: points,
        reason: customReason,
        category: 'other',
        type: 'add',
        isRevoked: false
      });

      // 触发动画
      onSuccess?.(points);
      
      // 重置状态并关闭
      setCustomPoints('');
      setCustomReason('');
      onClose();
    } catch (error) {
      console.error('自定义加分操作失败:', error);
      showToast.error('加分操作失败，请重试');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleClose = () => {
    setSelectedRule(null);
    setCustomPoints('');
    setCustomReason('');
    setMode('preset');
    setSelectedCategory('all');
    onClose();
  };

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'study': return <BookOpen className="w-4 h-4" />;
      case 'discipline': return <Zap className="w-4 h-4" />;
      case 'hygiene': return <Heart className="w-4 h-4" />;
      case 'honor': return <Award className="w-4 h-4" />;
      case 'other': return <Settings className="w-4 h-4" />;
      default: return <Plus className="w-4 h-4" />;
    }
  };

  const getCategoryName = (category: string) => {
    switch (category) {
      case 'study': return '学习';
      case 'discipline': return '纪律';
      case 'hygiene': return '卫生';
      case 'honor': return '荣誉';
      case 'other': return '其他';
      default: return '全部';
    }
  };

  const categories = [
    { key: 'all', name: '全部', icon: <Plus className="w-4 h-4" /> },
    { key: 'study', name: '学习', icon: <BookOpen className="w-4 h-4" /> },
    { key: 'honor', name: '荣誉', icon: <Award className="w-4 h-4" /> },
    { key: 'other', name: '其他', icon: <Settings className="w-4 h-4" /> },
  ];

  return (
    <Modal 
      isOpen={isOpen} 
      onClose={handleClose} 
      title={`为 ${student?.name} 加分`}
      size="lg"
    >
      <div className="space-y-6">
        {/* 模式切换 */}
        <div className="flex gap-2 p-1 bg-gray-100 rounded-lg">
          <button
            onClick={() => setMode('preset')}
            className={`flex-1 flex items-center justify-center gap-2 py-2 px-4 rounded-md font-medium transition-all ${
              mode === 'preset'
                ? 'bg-white text-green-600 shadow-sm'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            <Zap className="w-4 h-4" />
            预设规则
          </button>
          <button
            onClick={() => setMode('custom')}
            className={`flex-1 flex items-center justify-center gap-2 py-2 px-4 rounded-md font-medium transition-all ${
              mode === 'custom'
                ? 'bg-white text-green-600 shadow-sm'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            <Plus className="w-4 h-4" />
            自定义加分
          </button>
        </div>

        {mode === 'preset' ? (
          <>
            {/* 分类筛选 */}
            <div className="flex gap-2 overflow-x-auto pb-2">
              {categories.map((category) => (
                <button
                  key={category.key}
                  onClick={() => setSelectedCategory(category.key as any)}
                  className={`flex items-center gap-2 px-3 py-2 rounded-lg font-medium whitespace-nowrap transition-all ${
                    selectedCategory === category.key
                      ? 'bg-green-100 text-green-700 border border-green-300'
                      : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  }`}
                >
                  {category.icon}
                  {category.name}
                </button>
              ))}
            </div>

            {/* 规则列表 */}
            <div className="max-h-64 overflow-y-auto space-y-2">
              <AnimatePresence>
                {filteredRules.map((rule, index) => (
                  <motion.div
                    key={rule.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -20 }}
                    transition={{ delay: index * 0.05 }}
                  >
                    <Card 
                      className={`cursor-pointer transition-all hover:shadow-md ${
                        selectedRule?.id === rule.id
                          ? 'ring-2 ring-green-400 bg-green-50 border-green-300'
                          : 'hover:border-green-300'
                      }`}
                      onClick={() => setSelectedRule(rule)}
                    >
                      <div className="flex items-center justify-between p-3">
                        <div className="flex items-center gap-3">
                          <span className="text-2xl">{rule.icon}</span>
                          <div>
                            <div className="font-medium text-gray-900">{rule.name}</div>
                            <div className="text-sm text-gray-500 flex items-center gap-2">
                              {getCategoryIcon(rule.category)}
                              {getCategoryName(rule.category)}
                            </div>
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="text-lg font-bold text-green-600">+{rule.points}分</div>
                          {rule.isPreset && (
                            <div className="text-xs text-gray-400">预设</div>
                          )}
                        </div>
                      </div>
                    </Card>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>

            {filteredRules.length === 0 && (
              <div className="text-center py-8 text-gray-500">
                <Plus className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                <p>该分类下暂无加分规则</p>
              </div>
            )}

            {/* 操作按钮 */}
            <div className="flex gap-3 pt-4 border-t">
              <Button variant="secondary" onClick={handleClose} className="flex-1">
                取消
              </Button>
              <Button 
                onClick={handlePresetSubmit} 
                disabled={!selectedRule || isSubmitting}
                className="flex-1"
                loading={isSubmitting}
              >
                {isSubmitting ? '加分中...' : `确认加分 +${selectedRule?.points || 0}分`}
              </Button>
            </div>
          </>
        ) : (
          <>
            {/* 自定义加分表单 */}
            <div className="space-y-4">
              <Input
                label="加分分值"
                type="number"
                value={customPoints}
                onChange={(e) => setCustomPoints(e.target.value)}
                placeholder="请输入加分分值（正整数）"
                required
              />

              <Input
                label="加分原因"
                value={customReason}
                onChange={(e) => setCustomReason(e.target.value)}
                placeholder="请输入加分原因"
                required
              />

              {/* 预览卡片 */}
              {customPoints && customReason && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ type: "spring", bounce: 0.3 }}
                >
                  <Card className="bg-green-50 border-green-200">
                    <div className="p-3">
                      <div className="flex items-center justify-between">
                        <div>
                          <div className="font-medium text-gray-900">{customReason}</div>
                          <div className="text-sm text-gray-500">自定义加分</div>
                        </div>
                        <div className="text-lg font-bold text-green-600">
                          +{customPoints}分
                        </div>
                      </div>
                    </div>
                  </Card>
                </motion.div>
              )}
            </div>

            {/* 操作按钮 */}
            <div className="flex gap-3 pt-4 border-t">
              <Button variant="secondary" onClick={handleClose} className="flex-1">
                取消
              </Button>
              <Button 
                onClick={handleCustomSubmit} 
                disabled={!customPoints || !customReason || isSubmitting}
                className="flex-1"
                loading={isSubmitting}
              >
                {isSubmitting ? '加分中...' : `确认加分 +${customPoints || 0}分`}
              </Button>
            </div>
          </>
        )}
      </div>
    </Modal>
  );
};

export default PointsAddModal;