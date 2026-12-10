import { makeJayStackComponent, phaseOutput } from '@jay-framework/fullstack-component';
import type { AboutContract } from './page.jay-contract';

export const page = makeJayStackComponent<AboutContract>().withProps().withSlowlyRender(async () => {
    return phaseOutput(
        {
            title: 'About Jay | Jay Framework',
            description:
                'Jay is an open-source, AI-native web framework: contracts, a validation feedback loop, and defined agent roles that turn AI output into production-ready code.',
        },
        {},
    );
});
