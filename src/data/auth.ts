/** Auth page copy and hero photos (prompt/03-auth-pages.md). Page copy, not store data. */
export interface AuthHeroContent {
	title: string[];
	lead: string;
	image: string;
	alt: string;
	tone: 'sand' | 'rose';
}

export const signInHero: AuthHeroContent = {
	title: ['Sneakers', 'move culture', 'forward'],
	lead: 'Same passion.\nA more personal experience.',
	image: '/home/stage/kix-court-1-retro--team-red-white.webp',
	alt: 'Kix Court 1 Retro high-top in Team Red and White',
	tone: 'sand',
};

export const signUpHero: AuthHeroContent = {
	title: ['Join a bigger', 'sneaker culture'],
	lead: 'Create an account to track orders, save your favorites, and get early access to new releases.',
	image: '/auth/kix-strap-high-lx--burgundy-sail.webp',
	alt: 'Kix Strap High LX in Burgundy and Sail',
	tone: 'rose',
};
