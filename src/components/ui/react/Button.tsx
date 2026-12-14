import type { ButtonHTMLAttributes, ReactNode } from 'react';
import type { IconName } from '../icons';
import { Icon } from './Icon';

type Props = {
	variant?: 'primary' | 'secondary';
	size?: 'auth' | 'lg' | 'md' | 'sm';
	icon?: IconName;
	trailingIcon?: IconName;
	block?: boolean;
	caps?: boolean;
	/** Busy: spinner, aria-busy, disabled; shows loadingLabel when given. */
	loading?: boolean;
	loadingLabel?: string;
	/** A leading mark such as the Google G; centers mark and label as a group. */
	leading?: ReactNode;
	children: ReactNode;
} & ButtonHTMLAttributes<HTMLButtonElement>;

/** React twin of ui/Button.astro: keep classes in step. */
export function Button({
	variant = 'primary', size = 'lg', icon, trailingIcon, block, caps, loading, loadingLabel, leading, className, children,
	type = 'button', disabled, ...rest
}: Props) {
	const cls = [
		'k-btn', `k-btn--${variant}`, size !== 'lg' && `k-btn--${size}`, block && 'k-btn--block', caps && 'k-btn--caps',
		leading && 'k-btn--grouped', trailingIcon && 'k-btn--has-trail', className,
	]
		.filter(Boolean)
		.join(' ');
	return (
		<button type={type} className={cls} disabled={disabled || loading} aria-busy={loading || undefined} {...rest}>
			{loading && <Icon name="loader" className="k-btn__spinner" />}
			{icon && <Icon name={icon} />}
			{leading}
			<span className="k-btn__label">{loading && loadingLabel ? loadingLabel : children}</span>
			{trailingIcon && <Icon name={trailingIcon} size="sm" />}
		</button>
	);
}
