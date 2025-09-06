import React, { useState, useEffect } from 'react';
import Modal from '../UI/Modal';
import Input from '../UI/Input';
import Button from '../UI/Button';

interface EditGroupNameModalProps {
  isOpen: boolean;
  defaultName: string;
  onClose: () => void;
  onSave: (newName: string) => void;
}

const EditGroupNameModal: React.FC<EditGroupNameModalProps> = ({
  isOpen,
  defaultName,
  onClose,
  onSave,
}) => {
  const [name, setName] = useState(defaultName || '');
  const [error, setError] = useState('');

  useEffect(() => {
    if (isOpen) {
      setName(defaultName || '');
      setError('');
    }
  }, [isOpen, defaultName]);

  const handleSubmit = () => {
    const newName = name.trim();
    if (!newName) {
      setError('小组名称不能为空');
      return;
    }
    onSave(newName);
    onClose();
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="编辑小组" size="sm">
      <div className="space-y-4">
        <Input
          label="小组名称"
          value={name}
          onChange={(e) => { setName(e.target.value); setError(''); }}
          placeholder="请输入小组名称"
        />
        {error && (
          <div className="text-sm text-red-600">{error}</div>
        )}
        <div className="flex gap-3 justify-end pt-2">
          <Button variant="secondary" onClick={onClose}>取消</Button>
          <Button onClick={handleSubmit}>保存</Button>
        </div>
      </div>
    </Modal>
  );
};

export default EditGroupNameModal;

