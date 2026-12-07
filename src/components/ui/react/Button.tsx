import type { ButtonHTMLAttributes, ReactNode } from 'react';
import type { IconName } from '../icons';
import { Icon } from './Icon';

type Props = {
	variant?: 'primary' | 'secondary';
	size?: 'lg' | 'md' | 'sm';
	icon?: IconName;
	trailingIcon?: IconName;
	block?: boolean;
	children: ReactNode;
} & ButtonHTMLAttributes<HTMLButtonElement>;

/** React twin of ui/Button.astro: keep classes in step. */
export function Button({ variant = 'primary', size = 'lg', icon, trailingIcon, block, className, children, type = 'button', ...rest }: Props) {
	const cls = ['k-btn', `k-btn--${variant}`, size !== 'lg' && `k-btn--${size}`, block && 'k-btn--block', trailingIcon && 'k-btn--has-trail', className]
		.filter(Boolean)
		.join(' ');
	return (
		<button type={type} className={cls} {...rest}>
			{icon && <Icon name={icon} />}
			<span className="k-btn__label">{children}</span>
			{trailingIcon && <Icon name={trailingIcon} size="sm" />}
		</button>
	);
}
