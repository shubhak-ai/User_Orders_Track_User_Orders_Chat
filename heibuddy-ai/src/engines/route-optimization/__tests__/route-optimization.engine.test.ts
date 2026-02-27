import { RouteOptimizationEngine } from '../route-optimization.engine';
import { ENGINE_NAMES } from '../../../shared/constants/engine-names';

describe('RouteOptimizationEngine', () => {
  it('should have the correct engine name', () => {
    const engine = new RouteOptimizationEngine();
    expect(engine.name).toBe(ENGINE_NAMES.ROUTE_OPTIMIZATION);
  });
});
