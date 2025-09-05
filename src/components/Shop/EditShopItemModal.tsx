import React, { useState, useEffect } from 'react';
import { Product } from '../../types';
import { useShopStore } from '../../stores/useShopStore';
import Modal from '../UI/Modal';
import Button from '../UI/Button';
import { showToast } from '../UI/Toast';
import { PackageSearch, Tag, Coins } from 'lucide-react';

interface EditShopItemModalProps {
  isOpen: boolean;
  onClose: () => void;
  product: Product | null;
}

const EditShopItemModal: React.FC<EditShopItemModalProps> = ({ isOpen, onClose, product }) => {
  const { updateProduct } = useShopStore();
  
  const [name, setName] = useState('');
  const [requiredPoints, setRequiredPoints] = useState('');
  const [stock, setStock] = useState('');

  useEffect(() => {
    if (product) {
      setName(product.name);
      setRequiredPoints(String(product.requiredPoints));
      setStock(String(product.stock));
    } else {
      // Reset form when no product is selected (or on close)
      setName('');
      setRequiredPoints('');
      setStock('');
    }
  }, [product, isOpen]);

  const handleSave = async () => {
    if (!product) return;

    const points = parseInt(requiredPoints, 10);
    const stockCount = parseInt(stock, 10);

    if (!name.trim()) {
      showToast.warning('商品名称不能为空');
      return;
    }
    if (isNaN(points) || points <= 0) {
      showToast.warning('请输入有效的积分');
      return;
    }
    if (isNaN(stockCount) || stockCount < 0) {
      showToast.warning('请输入有效的库存');
      return;
    }

    try {
      await updateProduct(product.id, { 
        name: name.trim(), 
        requiredPoints: points, 
        stock: stockCount 
      });
      showToast.success('商品更新成功');
      onClose();
    } catch (error) {
      showToast.error('更新失败，请重试');
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="编辑商品">
      <div className="space-y-6">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center">
            <PackageSearch className="w-4 h-4 mr-2" />
            商品名称
          </label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
            autoFocus
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center">
            <Coins className="w-4 h-4 mr-2" />
            所需积分
          </label>
          <input
            type="number"
            value={requiredPoints}
            onChange={(e) => setRequiredPoints(e.target.value)}
            className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center">
            <Tag className="w-4 h-4 mr-2" />
            库存数量
          </label>
          <input
            type="number"
            value={stock}
            onChange={(e) => setStock(e.target.value)}
            className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
          />
        </div>

        <div className="flex gap-3 pt-4 border-t">
          <Button variant="secondary" onClick={onClose} className="flex-1">
            取消
          </Button>
          <Button onClick={handleSave} className="flex-1">
            保存更改
          </Button>
        </div>
      </div>
    </Modal>
  );
};

export default EditShopItemModal;
