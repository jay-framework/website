import { makeJayStackComponent, phaseOutput } from '@jay-framework/fullstack-component';
import type { PageContract } from './page.jay-contract';
import { startHeroWeave, type HeroWeave } from './hero-weave';

export const page = makeJayStackComponent<PageContract>()
    .withProps()
    .withSlowlyRender(async () => {
        return phaseOutput(
            {
                title: 'Jay Framework | AI Agents Wired for the Web',
                description:
                    'Jay bridges the gap between probabilistic AI outputs and deterministic engineering rigor. The self-correcting visual ecosystem for AI-native web development.',
            },
            {},
        );
    })
    .withInteractive(function Page(_props, refs) {
        let weave: HeroWeave | undefined;

        // Start the hero animation once the stage is in the DOM (retry for a few frames after hydration).
        const mount = async (attempt = 0) => {
            const found = await refs.heroWeave.exec$((el) => {
                weave = startHeroWeave(el);
                return true;
            });
            if (!found && attempt < 120) requestAnimationFrame(() => void mount(attempt + 1));
        };
        if (typeof window !== 'undefined') requestAnimationFrame(() => void mount());

        refs.heroReplay.onclick(() => weave?.replay());

        return { render: () => ({}) };
    });
