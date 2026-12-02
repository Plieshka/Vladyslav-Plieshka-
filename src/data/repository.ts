import type { Car, VehicleTemplate } from '@/domain/schema';

export type CarRecord = Car & { id: string };

/**
 * Source of vehicle data. Async on purpose: today it is the bundled JSON,
 * later it can be a remote database (with caching) without changing callers.
 */
export interface CarRepository {
  listCars(): Promise<CarRecord[]>;
  getCar(id: string): Promise<CarRecord | undefined>;
  listTemplates(): Promise<VehicleTemplate[]>;
  getTemplate(id: string): Promise<VehicleTemplate | undefined>;
  /** Records rejected by schema validation at load time (empty in a healthy build). */
  loadErrors(): Promise<string[]>;
}
