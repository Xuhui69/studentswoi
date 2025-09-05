import React, { useState } from 'react';
import { Users, Sparkles } from 'lucide-react';
import Modal from '../UI/Modal';
import Button from '../UI/Button';
import Input from '../UI/Input';
import { showToast } from '../UI/Toast';

interface CreateGroupModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCreateGroup: (name: string, description: string) => void;
}

const CreateGroupModal: React.FC<CreateGroupModalProps> = ({
  isOpen,
  onClose,
  onCreateGroup,
}) => {
  const [groupName, setGroupName] = useState('');
  const [description, setDescription] = useState('');

  const handleSubmit = () => {
    if (!groupName.trim()) {
      showToast.warning('请输入小组名称');
      return;
    }

    onCreateGroup(groupName.trim(), description.trim());
    
    // 重置表单并关闭
    setGroupName('');
    setDescription('');
    onClose();
  };

  const handleClose = () => {
    setGroupName('');
    setDescription('');
    onClose();
  };

  return (
    <Modal isOpen={isOpen} onClose={handleClose} title="创建新小组">
      <div className="space-y-6">
        {/* 图标和说明 */}
        <div className="text-center py-4">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-purple-100 rounded-full mb-3">
            <Users className="w-8 h-8 text-purple-600" />
          </div>
          <p className="text-sm text-gray-600">
            创建一个新的小组，可以通过拖拽将学生分配到小组中
          </p>
        </div>

        {/* 小组名称输入 */}
        <div>
          <Input
            label="小组名称"
            value={groupName}
            onChange={(e) => setGroupName(e.target.value)}
            placeholder="例如：学习小组A"
            icon={Sparkles}
            required
            autoFocus
          />
          <p className="mt-1 text-xs text-gray-500">
            建议使用简洁明了的名称，方便识别
          </p>
        </div>

        {/* 小组描述输入 */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            小组描述（选填）
          </label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="描述这个小组的特点或目标..."
            className="w-full h-20 p-3 border border-gray-300 rounded-lg resize-none 
                     focus:ring-2 focus:ring-purple-500 focus:border-transparent
                     placeholder-gray-400 text-sm"
          />
        </div>

        {/* 提示信息 */}
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
          <p className="text-sm text-blue-800">
            <span className="font-medium">💡 提示：</span>
            创建小组后，你可以通过拖拽学生卡片将他们分配到不同的小组中
          </p>
        </div>

        {/* 操作按钮 */}
        <div className="flex gap-3 pt-2">
          <Button 
            variant="secondary" 
            onClick={handleClose} 
            className="flex-1"
          >
            取消
          </Button>
          <Button 
            onClick={handleSubmit} 
            disabled={!groupName.trim()} 
            className="flex-1"
          >
            创建小组
          </Button>
        </div>
      </div>
    </Modal>
  );
};

export default CreateGroupModal;