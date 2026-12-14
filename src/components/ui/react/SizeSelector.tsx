import { radioKeyDown } from './useRadioKeys';

type Props = {
	sizes: { label: string; available?: boolean }[];
	value?: string;
	onChange: (size: string) => void;
	label?: string;
	className?: string;
};

/** React twin of ui/SizeSelector.astro: keep classes in step. */
export function SizeSelector({ sizes, value, onChange, label = 'Size', className }: Props) {
	const enabled = sizes.filter((s) => s.available !== false).map((s) => s.label);
	const focusable = value ?? enabled[0];
	return (
		<div
			className={['k-sizes', className].filter(Boolean).join(' ')}
			role="radiogroup"
			aria-label={label}
			onKeyDown={(e) => radioKeyDown(e, enabled, value, onChange)}
		>
			{sizes.map((s) => (
				<button
					key={s.label}
					type="button"
					className="k-size"
					role="radio"
					aria-checked={s.label === value}
					tabIndex={s.label === focusable ? 0 : -1}
					disabled={s.available === false}
					onClick={() => onChange(s.label)}
				>
					{s.label}
				</button>
			))}
		</div>
	);
}
