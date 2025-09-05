import React, { useState, useMemo } from 'react';
import { 
  Settings, Plus, Edit2, Trash2, Save, 
  BookOpen, Zap, Heart, Award, Star, Lock
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { PointRule } from '../../types';
import { useRuleStore } from '../../stores/useRuleStore';
import { useAppStore } from '../../stores/useAppStore'; // v2.5: 引入 AppStore
import Modal from '../UI/Modal';
import Button from '../UI/Button';
import Input from '../UI/Input';
import Card from '../UI/Card';
import { showToast } from '../UI/Toast';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

// v2.5: 新增密码设置组件
const PasswordSettings: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  const { password, setPassword, removePassword } = useAppStore();
  
  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');

  const handleCreatePassword = () => {
    if (!newPassword) {
      setError('新密码不能为空');
      return;
    }
    if (newPassword !== confirmPassword) {
      setError('两次输入的新密码不一致');
      return;
    }
    const success = setPassword(newPassword);
    if (success) {
      showToast.success('密码创建成功！');
      onClose();
    } else {
      setError('创建密码失败，请重试');
    }
  };

  const handleUpdatePassword = () => {
    if (!oldPassword || !newPassword) {
      setError('旧密码和新密码不能为空');
      return;
    }
    if (newPassword !== confirmPassword) {
      setError('两次输入的新密码不一致');
      return;
    }
    const success = setPassword(newPassword, oldPassword);
    if (success) {
      showToast.success('密码修改成功！');
      onClose();
    } else {
      setError('旧密码错误');
    }
  };

  const handleRemovePassword = () => {
    if (!oldPassword) {
      setError('请输入旧密码以移除保护');
      return;
    }
    const success = removePassword(oldPassword);
    if (success) {
      showToast.success('密码保护已移除');
      onClose();
    } else {
      setError('旧密码错误');
    }
  };

  return (
    <div className="space-y-4 p-4">
      {error && <p className="text-red-500 text-sm">{error}</p>}
      {password === null ? (
        // 状态A: 创建密码
        <div className="space-y-4">
          <p className="text-sm text-gray-600">为了保护您的数据不被他人随意修改，建议设置管理密码。</p>
          <Input type="password" label="新密码" value={newPassword} onChange={e => { setNewPassword(e.target.value); setError(''); }} />
          <Input type="password" label="确认新密码" value={confirmPassword} onChange={e => { setConfirmPassword(e.target.value); setError(''); }} />
          <Button onClick={handleCreatePassword} className="w-full" icon={Lock}>创建密码</Button>
        </div>
      ) : (
        // 状态B: 修改或移除密码
        <div className="space-y-4">
          <p className="text-sm text-gray-600">当前系统已受密码保护。</p>
          <Input type="password" label="旧密码" value={oldPassword} onChange={e => { setOldPassword(e.target.value); setError(''); }} />
          <Input type="password" label="新密码 (不修改请留空)" value={newPassword} onChange={e => { setNewPassword(e.target.value); setError(''); }} />
          <Input type="password" label="确认新密码" value={confirmPassword} onChange={e => { setConfirmPassword(e.target.value); setError(''); }} />
          <div className="flex gap-4">
            <Button onClick={handleUpdatePassword} className="flex-1" disabled={!newPassword}>修改密码</Button>
            <Button onClick={handleRemovePassword} variant="danger" className="flex-1">移除密码保护</Button>
          </div>
        </div>
      )}
    </div>
  );
};

const RulesSettings: React.FC = () => {
  const [editingRule, setEditingRule] = useState<PointRule | null>(null);
  const [isAddingRule, setIsAddingRule] = useState(false);
  const [formData, setFormData] = useState({ name: '', points: 0, category: 'other' as PointRule['category'], icon: '⭐' });
  const { rules, addRule, updateRule, deleteRule } = useRuleStore();

  const sortedRules = useMemo(() => [...rules].sort((a, b) => {
    if (!a.isPreset && b.isPreset) return -1;
    if (a.isPreset && !b.isPreset) return 1;
    return (b.createTime || 0) - (a.createTime || 0);
  }), [rules]);

  const groupedRules = useMemo(() => {
    const groups: Record<string, PointRule[]> = { custom: [], study: [], discipline: [], hygiene: [], honor: [], other: [] };
    sortedRules.forEach(rule => {
      if (!rule.isPreset) groups.custom.push(rule); else groups[rule.category]?.push(rule);
    });
    return groups;
  }, [sortedRules]);

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'study': return <BookOpen className="w-4 h-4" />;
      case 'discipline': return <Zap className="w-4 h-4" />;
      case 'hygiene': return <Heart className="w-4 h-4" />;
      case 'honor': return <Award className="w-4 h-4" />;
      case 'custom': return <Star className="w-4 h-4" />;
      default: return <Settings className="w-4 h-4" />;
    }
  };

  const getCategoryName = (category: string) => {
    return { study: '学习', discipline: '纪律', hygiene: '卫生', honor: '荣誉', custom: '自定义规则', other: '其他' }[category] || category;
  };

  const handleAddRule = async () => {
    if (!formData.name.trim()) return showToast.warning('请输入规则名称');
    if (formData.points === 0) return showToast.warning('积分不能为0');
    try {
      await addRule({ name: formData.name.trim(), points: formData.points, category: formData.category, icon: formData.icon, isPreset: false });
      showToast.success('规则添加成功');
      setFormData({ name: '', points: 0, category: 'other', icon: '⭐' });
      setIsAddingRule(false);
    } catch (error) { showToast.error('添加规则失败'); console.error(error); }
  };

  const handleUpdateRule = async () => {
    if (!editingRule) return;
    try {
      await updateRule(editingRule.id, editingRule);
      showToast.success('规则更新成功');
      setEditingRule(null);
    } catch (error) { showToast.error('更新规则失败'); console.error(error); }
  };

  const handleDeleteRule = async (rule: PointRule) => {
    if (rule.isPreset) return showToast.warning('预设规则不能删除');
    if (confirm(`确定要删除规则 "${rule.name}" 吗？`)) {
      try {
        await deleteRule(rule.id);
        showToast.success('规则删除成功');
      } catch (error) { showToast.error('删除规则失败'); console.error(error); }
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h3 className="text-lg font-medium text-gray-900">积分规则列表</h3>
        <Button icon={Plus} size="sm" onClick={() => setIsAddingRule(true)}>添加自定义规则</Button>
      </div>
      <AnimatePresence>
        {isAddingRule && (
          <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}>
            <Card className="bg-green-50 border-green-200 p-4">
              <div className="space-y-4">
                <h4 className="font-medium text-gray-900">新建自定义规则</h4>
                <div className="grid grid-cols-2 gap-4">
                  <Input label="规则名称" value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} placeholder="例如：课堂发言" />
                  <Input label="积分值" type="number" value={formData.points.toString()} onChange={(e) => setFormData({ ...formData, points: parseInt(e.target.value) || 0 })} placeholder="可正可负" />
                </div>
                <div className="flex justify-end gap-2">
                  <Button variant="secondary" size="sm" onClick={() => setIsAddingRule(false)}>取消</Button>
                  <Button icon={Save} size="sm" onClick={handleAddRule}>保存规则</Button>
                </div>
              </div>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>
      <div className="space-y-6">
        {Object.entries(groupedRules).map(([category, rulesInCategory]) => {
          if (rulesInCategory.length === 0) return null;
          return (
            <div key={category}>
              <div className="flex items-center gap-2 mb-3">
                {getCategoryIcon(category)}<h4 className="font-medium text-gray-900">{getCategoryName(category)} <span className="text-sm text-gray-500 ml-2">({rulesInCategory.length})</span></h4>
              </div>
              <div className="space-y-2">
                {rulesInCategory.map((rule) => <RuleCard key={rule.id} rule={rule} onEdit={() => !rule.isPreset && setEditingRule(rule)} onDelete={() => handleDeleteRule(rule)} />)}
              </div>
            </div>
          );
        })}
      </div>
      <AnimatePresence>
        {editingRule && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-[60]">
            <motion.div initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.95, opacity: 0 }} className="bg-white rounded-lg p-6 w-96">
              <h3 className="text-lg font-medium mb-4">编辑规则</h3>
              <div className="space-y-4">
                <Input label="规则名称" value={editingRule.name} onChange={(e) => setEditingRule({ ...editingRule, name: e.target.value })} />
                <Input label="积分值" type="number" value={editingRule.points.toString()} onChange={(e) => setEditingRule({ ...editingRule, points: parseInt(e.target.value) || 0 })} />
                <div className="flex justify-end gap-2">
                  <Button variant="secondary" size="sm" onClick={() => setEditingRule(null)}>取消</Button>
                  <Button icon={Save} size="sm" onClick={handleUpdateRule}>保存</Button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

const RuleCard: React.FC<{ rule: PointRule; onEdit: () => void; onDelete: () => void; }> = ({ rule, onEdit, onDelete }) => {
  const isPositive = rule.points > 0;
  return (
    <Card className={`hover:shadow-sm transition-shadow ${!rule.isPreset ? 'bg-purple-50 border-purple-200' : ''}`}>
      <div className="flex items-center justify-between p-3">
        <div className="flex items-center gap-3">
          <span className="text-2xl">{rule.icon}</span>
          <div>
            <p className="font-medium text-gray-900">{rule.name}</p>
            <p className="text-xs text-gray-500">{rule.isPreset ? '预设规则' : '自定义规则'}</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <span className={`font-bold text-lg ${isPositive ? 'text-green-600' : 'text-red-600'}`}>{isPositive ? '+' : ''}{rule.points}分</span>
          {!rule.isPreset && (
            <div className="flex gap-1">
              <button onClick={onEdit} className="p-1 text-gray-500 hover:text-blue-600 transition-colors" title="编辑"><Edit2 className="w-4 h-4" /></button>
              <button onClick={onDelete} className="p-1 text-gray-500 hover:text-red-600 transition-colors" title="删除"><Trash2 className="w-4 h-4" /></button>
            </div>
          )}
        </div>
      </div>
    </Card>
  );
};

const SettingsModal: React.FC<SettingsModalProps> = ({ isOpen, onClose }) => {
  const [activeTab, setActiveTab] = useState<'rules' | 'password'>('rules');

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="系统设置" size="lg">
      <div className="flex flex-col h-[600px]">
        <div className="flex border-b border-gray-200 mb-4">
          <button
            onClick={() => setActiveTab('rules')}
            className={`px-4 py-2 font-medium transition-colors ${
              activeTab === 'rules' 
                ? 'text-purple-600 border-b-2 border-purple-600' 
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            积分规则管理
          </button>
          <button
            onClick={() => setActiveTab('password')}
            className={`px-4 py-2 font-medium transition-colors ${
              activeTab === 'password' 
                ? 'text-purple-600 border-b-2 border-purple-600' 
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            安全与密码
          </button>
        </div>
        <div className="flex-1 overflow-y-auto">
          {activeTab === 'rules' ? <RulesSettings /> : <PasswordSettings onClose={onClose} />}
        </div>
      </div>
    </Modal>
  );
};

export default SettingsModal;
