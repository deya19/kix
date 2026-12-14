import type { CSSProperties } from 'react';
import { radioKeyDown } from './useRadioKeys';

type Props = {
	colors: { name: string; color: string; value?: string }[];
	value?: string;
	onChange: (value: string) => void;
	label?: string;
	className?: string;
};

/** React twin of ui/ColorSwatch.astro: keep classes in step. */
export function ColorSwatch({ colors, value, onChange, label = 'Color', className }: Props) {
	const values = colors.map((c) => c.value ?? c.name);
	return (
		<div
			className={['k-swatches', className].filter(Boolean).join(' ')}
			role="radiogroup"
			aria-label={label}
			onKeyDown={(e) => radioKeyDown(e, values, value, onChange)}
		>
			{colors.map((c) => {
				const v = c.value ?? c.name;
				const on = v === value;
				return (
					<button
						key={v}
						type="button"
						className="k-swatch"
						role="radio"
						aria-checked={on}
						aria-label={c.name}
						tabIndex={on || (!value && v === values[0]) ? 0 : -1}
						style={{ '--swatch': c.color } as CSSProperties}
						onClick={() => onChange(v)}
					/>
				);
			})}
		</div>
	);
}
