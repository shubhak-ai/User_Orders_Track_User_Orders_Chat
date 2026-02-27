import { DemandAllocationEngine } from '../demand-allocation.engine';
import { ENGINE_NAMES } from '../../../shared/constants/engine-names';

describe('DemandAllocationEngine', () => {
  it('should have the correct engine name', () => {
    const engine = new DemandAllocationEngine();
    expect(engine.name).toBe(ENGINE_NAMES.DEMAND_ALLOCATION);
  });
});
