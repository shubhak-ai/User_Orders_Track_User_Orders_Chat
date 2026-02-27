import { RealtimeTrackingEngine } from '../realtime-tracking.engine';
import { ENGINE_NAMES } from '../../../shared/constants/engine-names';

describe('RealtimeTrackingEngine', () => {
  it('should have the correct engine name', () => {
    const engine = new RealtimeTrackingEngine();
    expect(engine.name).toBe(ENGINE_NAMES.REALTIME_TRACKING);
  });
});
