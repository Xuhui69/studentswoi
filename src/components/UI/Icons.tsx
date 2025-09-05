// 统一的图标管理文件 - 便于维护和替换
import {
  // 基础操作
  Plus,
  Minus,
  Edit2,
  Trash2,
  Search,
  Filter,
  X,
  Check,
  
  // 用户相关
  User,
  Users,
  UserCheck,
  
  // 学习相关
  School,
  Award,
  Trophy,
  Coins,
  BookOpen,
  GraduationCap,
  Target,
  
  // 功能操作
  Shuffle,
  Zap,
  Settings,
  Download,
  Upload,
  Save,
  
  // 导航
  Home,
  BarChart3,
  ShoppingCart,
  
  // 状态
  CheckCircle,
  AlertCircle,
  Info,
  
  // 其他
  Sparkles,
  Star,
  Heart,
  Gift,
  Calendar,
  Clock,
  
  type LucideIcon
} from 'lucide-react';

// 图标分类导出
export const Icons = {
  // 基础操作
  add: Plus,
  remove: Minus,
  edit: Edit2,
  delete: Trash2,
  search: Search,
  filter: Filter,
  close: X,
  check: Check,
  
  // 用户
  user: User,
  users: Users,
  userCheck: UserCheck,
  
  // 学习
  school: School,
  award: Award,
  trophy: Trophy,
  coins: Coins,
  book: BookOpen,
  graduation: GraduationCap,
  target: Target,
  
  // 功能
  shuffle: Shuffle,
  zap: Zap,
  settings: Settings,
  download: Download,
  upload: Upload,
  save: Save,
  
  // 导航
  home: Home,
  stats: BarChart3,
  shop: ShoppingCart,
  
  // 状态
  success: CheckCircle,
  warning: AlertCircle,
  info: Info,
  
  // 装饰
  sparkles: Sparkles,
  star: Star,
  heart: Heart,
  gift: Gift,
  calendar: Calendar,
  clock: Clock,
} as const;

export type IconName = keyof typeof Icons;
export type { LucideIcon };

// 图标组件封装
interface IconProps {
  name: IconName;
  size?: number;
  className?: string;
}

export const Icon: React.FC<IconProps> = ({ name, size = 20, className = '' }) => {
  const IconComponent = Icons[name];
  return <IconComponent size={size} className={className} />;
};

// 主题色图标组件
export const PrimaryIcon: React.FC<Omit<IconProps, 'className'> & { className?: string }> = ({ 
  className = '', 
  ...props 
}) => (
  <Icon {...props} className={`text-purple-600 ${className}`} />
);

export const SuccessIcon: React.FC<Omit<IconProps, 'className'> & { className?: string }> = ({ 
  className = '', 
  ...props 
}) => (
  <Icon {...props} className={`text-green-600 ${className}`} />
);

export const DangerIcon: React.FC<Omit<IconProps, 'className'> & { className?: string }> = ({ 
  className = '', 
  ...props 
}) => (
  <Icon {...props} className={`text-red-600 ${className}`} />
);

export const WarningIcon: React.FC<Omit<IconProps, 'className'> & { className?: string }> = ({ 
  className = '', 
  ...props 
}) => (
  <Icon {...props} className={`text-yellow-600 ${className}`} />
);