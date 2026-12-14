import type { ButtonHTMLAttributes } from 'react';
import type { IconName } from '../icons';
import { Icon } from './Icon';

type Props = {
	icon: IconName;
	label: string;
	variant?: 'outline' | 'solid' | 'ghost';
	size?: 'md' | 'sm';
} & ButtonHTMLAttributes<HTMLButtonElement>;

/** React twin of ui/IconButton.astro: keep classes in step. */
export function IconButton({ icon, label, variant = 'outline', size = 'md', className, type = 'button', ...rest }: Props) {
	const cls = ['k-icon-btn', variant !== 'outline' && `k-icon-btn--${variant}`, size === 'sm' && 'k-icon-btn--sm', className].filter(Boolean).join(' ');
	return (
		<button type={type} className={cls} aria-label={label} {...rest}>
			<Icon name={icon} size={size === 'sm' ? 'sm' : 'md'} />
		</button>
	);
}
