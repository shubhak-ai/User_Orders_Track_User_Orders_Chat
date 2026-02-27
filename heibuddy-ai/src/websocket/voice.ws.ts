import type WebSocket from 'ws';
import { VoiceSession } from './voice-session';
import { verifyToken } from '../middlewares/auth.middleware';
import { logger } from '../shared/utils/logger';
import type { WsIncomingMessage, WsOutgoingMessage } from '../shared/types/voice.types';

export function handleVoiceConnection(ws: WebSocket): void {
  let session: VoiceSession | null = null;

  function send(msg: WsOutgoingMessage): void {
    if (ws.readyState === ws.OPEN) {
      ws.send(JSON.stringify(msg));
    }
  }

  logger.info('New voice WebSocket connection established');

  ws.on('message', async (data: WebSocket.RawData) => {
    let message: WsIncomingMessage;

    const rawStr = data.toString().substring(0, 500);
    logger.info('WS raw message received', { raw: rawStr, byteLength: Buffer.byteLength(data.toString()) });

    try {
      message = JSON.parse(data.toString());
    } catch {
      logger.warn('WS invalid JSON received', { raw: rawStr });
      send({ action: 'error', code: 'INVALID_JSON', message: 'Invalid JSON message', recoverable: true });
      return;
    }

    logger.info('WS parsed message', { action: message.action, hasText: !!(message as any).text, hasToken: !!(message as any).token });

    try {
      switch (message.action) {
        case 'start_session': {
          if (session) {
            session.destroy();
          }
          session = new VoiceSession(send);

          // JWT auth (optional — continue without userId if no token)
          if (message.token) {
            try {
              const auth = await verifyToken(message.token);
              session.setUserId(auth.sub);
            } catch {
              // Optional auth — continue without userId
            }
          }

          logger.info('Voice session started', { sessionId: session.sessionId, userId: session.getUserId() });
          send({ action: 'session_started', sessionId: session.sessionId });
          break;
        }

        case 'transcript': {
          if (!session) {
            logger.warn('WS transcript received but no active session');
            send({ action: 'error', code: 'NO_SESSION', message: 'No active session. Send start_session first.', recoverable: true });
            return;
          }
          if (!message.text?.trim()) {
            logger.warn('WS transcript received but empty text');
            return;
          }
          logger.info('WS processing transcript', {
            sessionId: session.sessionId,
            text: message.text.trim().substring(0, 200),
            language: message.language,
            sessionState: session.getState(),
          });
          await session.processTranscript(message.text.trim(), message.language);
          break;
        }

        case 'followup_response': {
          if (!session) {
            send({ action: 'error', code: 'NO_SESSION', message: 'No active session.', recoverable: true });
            return;
          }
          if (!message.text?.trim() && !message.selectedOption) {
            return;
          }
          logger.info('WS processing followup response', {
            sessionId: session.sessionId,
            text: message.text?.trim().substring(0, 200),
            selectedOption: message.selectedOption,
            sessionState: session.getState(),
          });
          await session.processFollowup(message.text?.trim() || '', message.selectedOption);
          break;
        }

        case 'end_session': {
          if (session) {
            logger.info('Voice session ended', { sessionId: session.sessionId });
            session.destroy();
            session = null;
          }
          break;
        }

        default: {
          send({ action: 'error', code: 'UNKNOWN_ACTION', message: `Unknown action: ${(message as { action: string }).action}`, recoverable: true });
          break;
        }
      }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      logger.error('WebSocket message handler error', { error: errorMessage, sessionId: session?.sessionId });
      send({ action: 'error', code: 'INTERNAL_ERROR', message: errorMessage, recoverable: true });
    }
  });

  ws.on('close', () => {
    if (session) {
      logger.info('WebSocket closed, cleaning up session', { sessionId: session.sessionId });
      session.destroy();
      session = null;
    }
  });

  ws.on('error', (error: Error) => {
    logger.error('WebSocket error', { error: error.message, sessionId: session?.sessionId });
  });
}
