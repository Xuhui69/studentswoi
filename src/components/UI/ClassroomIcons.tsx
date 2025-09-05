// 班级管理系统专用图标集合
import {
  // 学生管理
  Users,
  User,
  UserCheck,
  UserPlus,
  UserMinus,
  UserCog,
  
  // 积分相关
  Award,
  Trophy,
  Star,
  Coins,
  Target,
  TrendingUp,
  TrendingDown,
  
  // 小组相关
  UsersRound,
  Crown,
  Shield,
  Zap,
  
  // 规则相关
  BookOpen,
  FileText,
  CheckSquare,
  AlertTriangle,
  Info,
  
  // 商店相关
  ShoppingCart,
  Gift,
  Package,
  Tag,
  
  // 统计相关
  BarChart3,
  LineChart,
  PieChart,
  Calendar,
  Clock,
  
  // 操作相关
  Plus,
  Minus,
  Edit,
  Trash2,
  Save,
  Download,
  Upload,
  Search,
  Filter,
  Settings,
  
  // 状态相关
  CheckCircle,
  XCircle,
  AlertCircle,
  Loader,
  
  // 装饰相关
  Sparkles,
  Heart,
  Smile,
  Frown,
  
  type LucideIcon
} from 'lucide-react';

// 分类图标集合
export const ClassroomIcons = {
  // 学生管理模块
  student: {
    list: Users,
    single: User,
    active: UserCheck,
    add: UserPlus,
    remove: UserMinus,
    settings: UserCog,
  },
  
  // 积分系统
  points: {
    award: Award,
    trophy: Trophy,
    star: Star,
    coins: Coins,
    target: Target,
    increase: TrendingUp,
    decrease: TrendingDown,
  },
  
  // 小组管理
  group: {
    team: UsersRound,
    leader: Crown,
    member: Shield,
    power: Zap,
  },
  
  // 规则管理
  rules: {
    book: BookOpen,
    document: FileText,
    check: CheckSquare,
    warning: AlertTriangle,
    info: Info,
  },
  
  // 积分商店
  shop: {
    cart: ShoppingCart,
    gift: Gift,
    product: Package,
    price: Tag,
  },
  
  // 数据统计
  stats: {
    bar: BarChart3,
    line: LineChart,
    pie: PieChart,
    calendar: Calendar,
    time: Clock,
  },
  
  // 基础操作
  actions: {
    add: Plus,
    remove: Minus,
    edit: Edit,
    delete: Trash2,
    save: Save,
    export: Download,
    import: Upload,
    search: Search,
    filter: Filter,
    settings: Settings,
  },
  
  // 状态指示
  status: {
    success: CheckCircle,
    error: XCircle,
    warning: AlertCircle,
    loading: Loader,
  },
  
  // 情感反馈
  emotion: {
    sparkle: Sparkles,
    love: Heart,
    happy: Smile,
    sad: Frown,
  }
} as const;

// 快速访问常用图标
export const QuickIcons = {
  // 导航图标
  nav: {
    students: ClassroomIcons.student.list,
    groups: ClassroomIcons.group.team,
    rules: ClassroomIcons.rules.book,
    shop: ClassroomIcons.shop.cart,
    stats: ClassroomIcons.stats.bar,
  },
  
  // 操作图标
  crud: {
    create: ClassroomIcons.actions.add,
    read: ClassroomIcons.actions.search,
    update: ClassroomIcons.actions.edit,
    delete: ClassroomIcons.actions.delete,
  },
  
  // 积分操作
  pointOps: {
    add: ClassroomIcons.points.increase,
    subtract: ClassroomIcons.points.decrease,
    award: ClassroomIcons.points.award,
    total: ClassroomIcons.points.coins,
  }
} as const;

// 图标尺寸预设
export const IconSizes = {
  xs: 12,
  sm: 16,
  md: 20,
  lg: 24,
  xl: 32,
} as const;

// 带预设样式的图标组件
export const ClassIcon: React.FC<{
  icon: LucideIcon;
  size?: keyof typeof IconSizes;
  variant?: 'default' | 'primary' | 'success' | 'warning' | 'danger';
  className?: string;
}> = ({ 
  icon: Icon, 
  size = 'md', 
  variant = 'default', 
  className = '' 
}) => {
  const sizeValue = IconSizes[size];
  
  const variantClasses = {
    default: 'text-gray-600',
    primary: 'text-purple-600',
    success: 'text-green-600',
    warning: 'text-yellow-600',
    danger: 'text-red-600',
  };
  
  return (
    <Icon 
      size={sizeValue} 
      className={`${variantClasses[variant]} ${className}`} 
    />
  );
};

export type { LucideIcon };