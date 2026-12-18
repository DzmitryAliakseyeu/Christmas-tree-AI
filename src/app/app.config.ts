import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideTreeBuildSteps } from './features/tree/tree-build-steps.provider';

export const appConfig: ApplicationConfig = {
  providers: [provideBrowserGlobalErrorListeners(), provideTreeBuildSteps()],
};
