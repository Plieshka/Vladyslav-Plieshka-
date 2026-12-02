import { rawCars, rawTemplates } from '@data/index.generated';

import { createLocalRepository } from './localRepository';
import type { CarRepository } from './repository';

export type { CarRecord, CarRepository } from './repository';

/** The app-wide repository. Swap for a remote implementation later. */
export const carRepository: CarRepository = createLocalRepository(rawCars, rawTemplates);
