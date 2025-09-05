// 图标使用示例文件
import React from 'react';
import { Icon, Icons, PrimaryIcon, SuccessIcon, DangerIcon } from '../components/UI/Icons';

const IconUsageExample: React.FC = () => {
  return (
    <div className="p-6 space-y-6">
      
      {/* 方式1: 使用统一Icon组件 */}
      <div>
        <h3 className="text-lg font-semibold mb-3">统一Icon组件</h3>
        <div className="flex gap-4">
          <Icon name="user" size={24} />
          <Icon name="trophy" size={24} className="text-yellow-500" />
          <Icon name="school" size={24} />
        </div>
      </div>

      {/* 方式2: 使用主题色图标 */}
      <div>
        <h3 className="text-lg font-semibold mb-3">主题色图标</h3>
        <div className="flex gap-4">
          <PrimaryIcon name="star" size={24} />
          <SuccessIcon name="check" size={24} />
          <DangerIcon name="delete" size={24} />
        </div>
      </div>

      {/* 方式3: 直接导入使用（原有方式） */}
      <div>
        <h3 className="text-lg font-semibold mb-3">直接导入</h3>
        <div className="flex gap-4">
          <Icons.users className="w-6 h-6 text-blue-500" />
          <Icons.award className="w-6 h-6 text-purple-500" />
          <Icons.coins className="w-6 h-6 text-yellow-500" />
        </div>
      </div>

      {/* 按钮中使用 */}
      <div>
        <h3 className="text-lg font-semibold mb-3">在按钮中使用</h3>
        <div className="flex gap-3">
          <button className="flex items-center gap-2 px-4 py-2 bg-purple-600 text-white rounded-lg">
            <Icon name="add" size={16} />
            添加学生
          </button>
          <button className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg">
            <SuccessIcon name="save" size={16} className="text-white" />
            保存数据
          </button>
        </div>
      </div>

      {/* 卡片中使用 */}
      <div>
        <h3 className="text-lg font-semibold mb-3">在卡片中使用</h3>
        <div className="bg-white p-4 rounded-lg shadow-sm border">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 bg-purple-100 rounded-lg">
              <Icon name="trophy" size={20} className="text-purple-600" />
            </div>
            <div>
              <h4 className="font-medium">积分排行榜</h4>
              <p className="text-sm text-gray-500">查看学生积分排名</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default IconUsageExample;