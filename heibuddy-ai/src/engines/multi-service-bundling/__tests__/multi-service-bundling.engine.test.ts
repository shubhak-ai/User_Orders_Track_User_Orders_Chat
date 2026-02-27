import { MultiServiceBundlingEngine } from '../multi-service-bundling.engine';
import { ENGINE_NAMES } from '../../../shared/constants/engine-names';

describe('MultiServiceBundlingEngine', () => {
  it('should have the correct engine name', () => {
    const engine = new MultiServiceBundlingEngine();
    expect(engine.name).toBe(ENGINE_NAMES.MULTI_SERVICE_BUNDLING);
  });
});
