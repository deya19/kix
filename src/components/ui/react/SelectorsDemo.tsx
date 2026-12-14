import { useState } from 'react';
import { ColorSwatch } from './ColorSwatch';
import { SizeSelector } from './SizeSelector';

type Props = {
	colors: { name: string; color: string }[];
	sizes: { label: string; available?: boolean }[];
	selectedColor?: string;
	selectedSize?: string;
};

/** Sheet island for the Selectors panel: renders the React twins, which must match the Astro primitives. */
export default function SelectorsDemo({ colors, sizes, selectedColor, selectedSize }: Props) {
	const [color, setColor] = useState(selectedColor);
	const [size, setSize] = useState(selectedSize);
	return (
		<div className="grid gap-4">
			<ColorSwatch colors={colors} value={color} onChange={setColor} className="mt-6" />
			<p className="k-label normal-case k-body mt-3">Size</p>
			<SizeSelector sizes={sizes} value={size} onChange={setSize} />
		</div>
	);
}
