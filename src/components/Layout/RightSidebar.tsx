import React, { useState, useEffect, useMemo, memo } from 'react';
import { User, Users, BookOpen, Store, PackageSearch, Edit2, Trash2, Crown, PlusCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useStudentStore } from '../../stores/useStudentStore';
import { useGroupStore } from '../../stores/useGroupStore';
import { useRuleStore } from '../../stores/useRuleStore';
import { useShopStore } from '../../stores/useShopStore';
import { Product, PointRule } from '../../types';
import EditShopItemModal from '../Shop/EditShopItemModal';
import IconButton from '../UI/IconButton';
import Button from '../UI/Button';
import Input from '../UI/Input';
import Card from '../UI/Card';
import { showToast } from '../UI/Toast';

type ActiveTab = 'personal' | 'group' | 'rules' | 'shop';

// #region Sub-Components for each tab

const PersonalRankingTab: React.FC<{ ranking: any[] }> = memo(({ ranking }) => (
  <div className="p-3 space-y-2">
    {ranking.map((student, index) => (
      <div key={student.id} className="flex items-center bg-white p-2 rounded-lg shadow-sm">
        <div className={`w-8 text-center font-bold ${index === 0 ? 'text-yellow-500' : index === 1 ? 'text-gray-400' : index === 2 ? 'text-yellow-700' : 'text-gray-500'}`}>
          {index < 3 ? <Crown className="w-5 h-5 mx-auto" /> : `#${index + 1}`}
        </div>
        <div className={`w-8 h-8 rounded-full ${student.gender === 'male' ? 'bg-blue-100' : 'bg-pink-100'} flex items-center justify-center font-bold text-sm ${student.gender === 'male' ? 'text-blue-600' : 'text-pink-600'}`}>
          {student.name.charAt(0)}
        </div>
        <p className="flex-1 ml-3 font-medium text-gray-700 truncate">{student.name}</p>
        <p className="font-bold text-purple-600">{student.totalPoints}分</p>
      </div>
    ))}
  </div>
));

const GroupRankingTab: React.FC<{ ranking: any[] }> = memo(({ ranking }) => (
  <div className="p-3 space-y-2">
    {ranking.map((group, index) => (
      <div key={group.id} className="flex items-center bg-white p-3 rounded-lg shadow-sm">
        <div className={`w-8 text-center font-bold ${index === 0 ? 'text-yellow-500' : index === 1 ? 'text-gray-400' : index === 2 ? 'text-yellow-700' : 'text-gray-500'}`}>
          {index < 3 ? <Crown className="w-5 h-5 mx-auto" /> : `#${index + 1}`}
        </div>
        <div className="w-8 h-8 rounded-full flex items-center justify-center text-xl" style={{ backgroundColor: group.color, color: 'white' }}>
          {group.icon}
        </div>
        <p className="flex-1 ml-3 font-medium text-gray-700 truncate">{group.name}</p>
        <p className="font-bold text-purple-600">{group.totalPoints}分</p>
      </div>
    ))}
  </div>
));

const RulesTab: React.FC<{ rules: PointRule[], addRule: any, updateRule: any, deleteRule: any }> = memo(({ rules, addRule, updateRule, deleteRule }) => {
  const [name, setName] = useState('');
  const [points, setPoints] = useState('');
  // reference to avoid TS6133 unused warning while keeping prop for future edits
  void updateRule;

  const handleAddRule = async () => {
    const pointValue = parseInt(points, 10);
    if (!name.trim()) {
      showToast.warning('规则名称不能为空');
      return;
    }
    if (isNaN(pointValue)) {
      showToast.warning('请输入有效的积分值');
      return;
    }
    try {
      await addRule({ name: name.trim(), points: pointValue, isPreset: false, icon: '⭐', category: 'custom' });
      showToast.success('新规则添加成功');
      setName('');
      setPoints('');
    } catch (error) {
      showToast.error('添加失败');
    }
  };

  return (
    <div className="p-3 space-y-4">
      <Card className="p-4 bg-white">
        <h3 className="font-bold text-md mb-3 flex items-center gap-2"><PlusCircle className="text-green-500"/>快速添加自定义规则</h3>
        <div className="space-y-3">
          <Input label="规则名称" placeholder="例如：主动打扫卫生" value={name} onChange={e => setName(e.target.value)} />
          <Input label="积分值 (正加负减)" type="number" placeholder="例如: 5 或 -5" value={points} onChange={e => setPoints(e.target.value)} />
          <Button onClick={handleAddRule} className="w-full">添加规则</Button>
        </div>
      </Card>
      <div className="space-y-2">
        {rules.map(rule => (
          <div key={rule.id} className={`flex items-center p-3 rounded-lg shadow-sm ${rule.isPreset ? 'bg-white' : 'bg-purple-50'}`}>
            <span className="text-2xl">{rule.icon}</span>
            <p className="flex-1 ml-3 font-medium text-gray-700">{rule.name}</p>
            {!rule.isPreset && (
              <div className="flex items-center gap-1">
                {/* 编辑功能待实现 */}
                <IconButton icon={Trash2} variant="danger" onClick={() => deleteRule(rule.id)} title="删除" />
              </div>
            )}
            <p className={`font-bold w-16 text-right ${rule.points > 0 ? 'text-green-600' : 'text-red-600'}`}>
              {rule.points > 0 ? `+${rule.points}` : rule.points}分
            </p>
          </div>
        ))}
      </div>
    </div>
  );
});

const ShopTab: React.FC<{ products: Product[], onEditProduct: (p: Product) => void, deleteProduct: any, addProduct: any }> = 
memo(({ products, onEditProduct, deleteProduct, addProduct }) => {
  const [name, setName] = useState('');
  const [points, setPoints] = useState('');
  const [stock, setStock] = useState('');

  const handleAddProduct = async () => {
    if (!name.trim()) {
      showToast.warning('商品名称不能为空');
      return;
    }
    const pointsValue = parseInt(points, 10);
    if (isNaN(pointsValue) || pointsValue <= 0) {
      showToast.warning('所需积分必须是大于0的数字');
      return;
    }
    const stockValue = parseInt(stock, 10);
    if (isNaN(stockValue) || stockValue < 0) {
      showToast.warning('库存数量必须是大于或等于0的数字');
      return;
    }

    try {
      await addProduct({ name: name.trim(), requiredPoints: pointsValue, stock: stockValue, isCustom: true, icon: '🎁' });
      showToast.success('新商品添加成功');
      setName('');
      setPoints('');
      setStock('');
    } catch (error) {
      showToast.error('添加失败');
    }
  };

  return (
    <div className="p-3 space-y-4">
      <Card className="p-4 bg-white">
        <h3 className="font-bold text-md mb-3 flex items-center gap-2"><PlusCircle className="text-blue-500"/>快速添加商品</h3>
        <div className="space-y-3">
          <Input label="商品名称" placeholder="例如: 免作业券" value={name} onChange={e => setName(e.target.value)} />
          <div className="grid grid-cols-2 gap-2">
            <Input label="所需积分" type="number" placeholder="例如: 100" value={points} onChange={e => setPoints(e.target.value)} />
            <Input label="库存" type="number" placeholder="例如: 10" value={stock} onChange={e => setStock(e.target.value)} />
          </div>
          <Button onClick={handleAddProduct} className="w-full">添加商品</Button>
        </div>
      </Card>
      <div className="space-y-2">
        {products.map(product => (
          <div key={product.id} className={`flex items-center p-3 rounded-lg shadow-sm ${product.isCustom ? 'bg-purple-50' : 'bg-white'}`}>
            <span className="text-2xl">{product.isCustom ? <PackageSearch className="text-purple-600"/> : product.icon}</span>
            <div className="ml-3 flex-1">
              <p className="font-medium text-gray-800">{product.name}</p>
              <p className="text-xs text-gray-500">库存: {product.stock}</p>
            </div>
            <div className="flex items-center gap-1">
              <p className="font-bold text-purple-600 mr-2">{product.requiredPoints}分</p>
              <IconButton icon={Edit2} onClick={() => onEditProduct(product)} title="编辑" />
              <IconButton icon={Trash2} variant="danger" onClick={() => deleteProduct(product.id)} title="删除" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
});

// #endregion

// Main Component
const RightSidebar: React.FC = () => {
  const [activeTab, setActiveTab] = useState<ActiveTab>('personal');
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);

  const { students, loadStudents } = useStudentStore();
  const { getGroupRanking, loadGroups } = useGroupStore();
  const { rules, loadRules, addRule, updateRule, deleteRule } = useRuleStore();
  const { products, loadProducts, addProduct, deleteProduct } = useShopStore();

  useEffect(() => {
    loadStudents();
    loadGroups();
    loadRules();
    loadProducts();
  }, [loadStudents, loadGroups, loadRules, loadProducts]);

  const personalRanking = useMemo(() => 
    [...students].sort((a, b) => b.totalPoints - a.totalPoints), 
    [students]
  );

  const groupRanking = useMemo(() => 
    getGroupRanking(students), 
    [students, getGroupRanking]
  );

  const tabs: { id: ActiveTab; name: string; icon: React.ReactNode }[] = [
    { id: 'personal', name: '个人排行', icon: <User /> },
    { id: 'group', name: '小组排行', icon: <Users /> },
    { id: 'rules', name: '积分规则', icon: <BookOpen /> },
    { id: 'shop', name: '积分商店', icon: <Store /> },
  ];

  const renderContent = () => {
    switch (activeTab) {
      case 'personal': return <PersonalRankingTab ranking={personalRanking} />;
      case 'group': return <GroupRankingTab ranking={groupRanking} />;
      case 'rules': return <RulesTab rules={rules} addRule={addRule} updateRule={updateRule} deleteRule={deleteRule} />;
      case 'shop': return <ShopTab products={products} onEditProduct={setEditingProduct} deleteProduct={deleteProduct} addProduct={addProduct} />;
      default: return null;
    }
  };

  return (
    <>
      <div className="w-80 bg-gray-50 h-full border-l border-gray-200 flex flex-col">
        <div className="flex justify-around border-b border-gray-200 bg-white p-1">
          {tabs.map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex-1 flex flex-col items-center justify-center p-2 rounded-lg transition-colors ${activeTab === tab.id ? 'bg-purple-100 text-purple-700' : 'text-gray-500 hover:bg-gray-100'}`}>
              {React.cloneElement(tab.icon as React.ReactElement, { className: 'w-5 h-5' })}
              <span className="text-xs font-medium mt-1">{tab.name}</span>
            </button>
          ))}
        </div>
        <div className="flex-1 overflow-y-auto">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
            >
              {renderContent()}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
      <EditShopItemModal
        isOpen={!!editingProduct}
        onClose={() => setEditingProduct(null)}
        product={editingProduct}
      />
    </>
  );
};

export default memo(RightSidebar);
