import { makeJayStackComponent, phaseOutput } from '@jay-framework/fullstack-component';
import type { SiteHeaderContract } from './site-header.jay-contract';

export const SiteHeader = makeJayStackComponent<SiteHeaderContract>()
  .withProps()
  .withFastRender(async () => {
    return phaseOutput({}, {});
  })
  .withInteractive(function SiteHeader(props, refs) {
    // Close the menu before navigating, so a back/forward-cache restore doesn't reopen it
    refs.mobileMenu.onclick(() => {
      refs.menuToggle.exec$((element) => {
        element.checked = false;
      });
    });
    return { render: () => ({}) };
  });
