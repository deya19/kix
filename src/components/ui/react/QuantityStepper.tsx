import { Icon } from './Icon';

type Props = {
	value: number;
	onChange: (next: number) => void;
	min?: number;
	max?: number;
	label?: string;
	className?: string;
};

/** React twin of ui/QuantityStepper.astro: keep classes in step. */
export function QuantityStepper({ value, onChange, min = 1, max = 10, label = 'Quantity', className }: Props) {
	const set = (n: number) => onChange(Math.min(max, Math.max(min, n)));
	return (
		<div className={['k-stepper', className].filter(Boolean).join(' ')} role="group" aria-label={label}>
			<button type="button" aria-label="Decrease quantity" disabled={value <= min} onClick={() => set(value - 1)}>
				<Icon name="minus" size="sm" />
			</button>
			<output aria-live="polite">{value}</output>
			<button type="button" aria-label="Increase quantity" disabled={value >= max} onClick={() => set(value + 1)}>
				<Icon name="plus" size="sm" />
			</button>
		</div>
	);
}
