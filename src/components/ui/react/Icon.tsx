import {
	Search, User, ShoppingBag, Heart, Menu, LayoutGrid, ChevronLeft, ChevronRight, ChevronUp, ChevronDown,
	Plus, Minus, X, SquarePen, Lock, Truck, ShieldCheck, RefreshCw, Gift, Star, Share, Bookmark, Eye, EyeOff, ArrowLeft, ArrowRight,
	Check, CircleAlert, LoaderCircle,
	type LucideIcon,
} from 'lucide-react';
import { ICON_STROKE, type IconName } from '../icons';

const map: Record<IconName, LucideIcon> = {
	search: Search, user: User, bag: ShoppingBag, heart: Heart, menu: Menu,
	grid: LayoutGrid, 'chevron-left': ChevronLeft, 'chevron-right': ChevronRight, 'chevron-up': ChevronUp, 'chevron-down': ChevronDown,
	plus: Plus, minus: Minus, close: X, customize: SquarePen, 'secure-bag': Lock,
	truck: Truck, shield: ShieldCheck, refresh: RefreshCw, gift: Gift, star: Star,
	share: Share, bookmark: Bookmark, eye: Eye, 'eye-off': EyeOff,
	lock: Lock, 'arrow-left': ArrowLeft, 'arrow-right': ArrowRight,
	check: Check, alert: CircleAlert, loader: LoaderCircle,
};

export function Icon({ name, size = 'md', className }: { name: IconName; size?: 'md' | 'sm'; className?: string }) {
	const Cmp = map[name];
	const cls = ['k-icon', size === 'sm' && 'k-icon--sm', className].filter(Boolean).join(' ');
	return <Cmp className={cls} strokeWidth={ICON_STROKE} aria-hidden="true" />;
}
