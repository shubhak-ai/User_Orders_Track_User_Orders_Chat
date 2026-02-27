import { VoiceCommandEngine } from '../voice-command.engine';
import { ENGINE_NAMES } from '../../../shared/constants/engine-names';

describe('VoiceCommandEngine', () => {
  it('should have the correct engine name', () => {
    const engine = new VoiceCommandEngine();
    expect(engine.name).toBe(ENGINE_NAMES.VOICE_COMMAND);
  });
});
