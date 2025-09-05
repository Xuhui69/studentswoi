import React, { useState, useMemo } from 'react';
import { Users, UserCircle, UserCircle2 } from 'lucide-react';
import Modal from '../UI/Modal';
import Button from '../UI/Button';
import { showToast } from '../UI/Toast';

interface AddStudentModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAddSingle: (name: string, gender: 'male' | 'female', avatar?: string) => void;
  onAddBatch: (names: string[], genderOption?: 'male' | 'female') => void;
}

const AddStudentModal: React.FC<AddStudentModalProps> = ({
  isOpen,
  onClose,
  onAddSingle,
  onAddBatch,
}) => {
  const [inputText, setInputText] = useState('');
  const [genderOption, setGenderOption] = useState<'male' | 'female'>('male');

  // 实时计算识别的学生数量
  const studentNames = useMemo(() => {
    return inputText
      .split('\n')  // 修复：使用正确的换行符
      .map(name => name.trim())
      .filter(name => name.length > 0);
  }, [inputText]);

  const studentCount = studentNames.length;

  const handleSubmit = () => {
    if (studentNames.length === 0) {
      showToast.warning('请至少输入一个学生姓名');
      return;
    }

    // 如果只有一个学生，使用单个添加
    if (studentNames.length === 1) {
      onAddSingle(studentNames[0], genderOption);
    } else {
      // 多个学生使用批量添加，传递性别选项
      onAddBatch(studentNames, genderOption);
    }

    // 清空输入并关闭（由StudentsPage控制关闭）
    setInputText('');
    setGenderOption('male');
  };

  const handleClose = () => {
    setInputText('');
    setGenderOption('male');
    onClose();
  };

  return (
    <Modal isOpen={isOpen} onClose={handleClose} title="添加学生">
      <div className="space-y-6">
        {/* 学生名单输入区 */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            学生名单
          </label>
          <textarea
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder="输入学生名单，每行一个学生名字，回车分隔"
            className="w-full h-48 p-3 border border-gray-300 rounded-lg resize-none 
                     focus:ring-2 focus:ring-purple-500 focus:border-transparent
                     placeholder-gray-400"
            autoFocus
          />
          
          {/* 实时显示识别的学生数量 */}
          <div className="mt-2 flex items-center justify-between">
            <p className="text-sm text-gray-500">
              每行输入一个学生姓名，系统将自动过滤空行
            </p>
            {studentCount > 0 && (
              <p className="text-sm font-medium text-purple-600">
                <Users className="inline w-4 h-4 mr-1" />
                已识别 {studentCount} 名学生
              </p>
            )}
          </div>
        </div>

        {/* 性别设置 */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-3">
            性别设置
          </label>
          <div className="flex gap-3">
            <button
              type="button"
              onClick={() => setGenderOption('male')}
              className={`flex-1 flex items-center justify-center gap-2 p-3 rounded-lg border-2 transition-all ${
                genderOption === 'male' 
                  ? 'border-blue-500 bg-blue-50 text-blue-700' 
                  : 'border-gray-200 hover:border-gray-300 text-gray-700'
              }`}
            >
              <UserCircle className="w-5 h-5" />
              <span className="font-medium">男生</span>
            </button>
            
            <button
              type="button"
              onClick={() => setGenderOption('female')}
              className={`flex-1 flex items-center justify-center gap-2 p-3 rounded-lg border-2 transition-all ${
                genderOption === 'female' 
                  ? 'border-pink-500 bg-pink-50 text-pink-700' 
                  : 'border-gray-200 hover:border-gray-300 text-gray-700'
              }`}
            >
              <UserCircle2 className="w-5 h-5" />
              <span className="font-medium">女生</span>
            </button>
          </div>
        </div>

        {/* 操作按钮 */}
        <div className="flex gap-3 pt-4 border-t">
          <Button 
            variant="secondary" 
            onClick={handleClose} 
            className="flex-1"
          >
            取消
          </Button>
          <Button 
            onClick={handleSubmit} 
            disabled={studentCount === 0} 
            className="flex-1"
          >
            {studentCount > 0 ? `添加学生 (${studentCount})` : '添加学生'}
          </Button>
        </div>
      </div>
    </Modal>
  );
};

export default AddStudentModal;