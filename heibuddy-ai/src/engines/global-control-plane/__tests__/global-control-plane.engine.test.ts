import { GlobalControlPlaneEngine } from '../global-control-plane.engine';
import { ENGINE_NAMES } from '../../../shared/constants/engine-names';

describe('GlobalControlPlaneEngine', () => {
  it('should have the correct engine name', () => {
    const engine = new GlobalControlPlaneEngine();
    expect(engine.name).toBe(ENGINE_NAMES.GLOBAL_CONTROL_PLANE);
  });
});
