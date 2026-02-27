import { Router } from 'express';
import { authMiddleware } from '../middlewares';
import { masterGraph } from '../graph/master-graph';
import { logger } from '../shared/utils/logger';
import crypto from 'crypto';
import { config } from '../config';

const router = Router();

/**
 * POST /ai/understand
 *
 * Synchronous AI processing endpoint.
 * Receives a text transcript (already transcribed by device STT),
 * runs it through the master LangGraph, and returns the response.
 *
 * Used by the mobile/web apps for non-WebSocket AI interactions.
 */
router.post('/understand', authMiddleware, async (req, res) => {
  const { text, language, sessionId, context } = req.body;
  const auth = (req as unknown as { auth: { sub: string } }).auth;

  if (!text || typeof text !== 'string') {
    res.status(400).json({
      error: { code: 'VALIDATION_ERROR', message: 'text is required' },
    });
    return;
  }

  const requestId = crypto.randomUUID?.() || `req-${Date.now()}`;

  logger.info('AI understand request', {
    requestId,
    userId: auth.sub,
    textLength: text.length,
    language,
  });

  try {
    const result = await masterGraph.invoke({
      requestId,
      text,
      detectedLanguage: language || 'en',
      userId: auth.sub,
      sessionId: sessionId || undefined,
      userToken: req.headers.authorization?.slice(7),
      confidenceLevel: 0,
      iterationCount: 0,
      conversationHistory: '',
    });

    res.json({
      requestId,
      response: result.agentResponse?.text || 'Unable to process request.',
      intent: result.classifiedIntent,
      confidence: result.confidenceLevel,
      emotionalState: result.emotionalState,
      toolsUsed: result.agentResponse?.toolsUsed || [],
    });
  } catch (error) {
    logger.error('AI understand failed', {
      requestId,
      error: error instanceof Error ? error.message : String(error),
    });

    res.status(500).json({
      error: {
        code: 'AI_PROCESSING_ERROR',
        message: 'Failed to process your request',
      },
    });
  }
});

/**
 * POST /ai/recommend
 * Placeholder for Service Recommendation Engine endpoint.
 */
router.post('/recommend', authMiddleware, async (_req, res) => {
  // TODO: Wire to Service Recommendation Engine
  res.status(501).json({
    error: {
      code: 'NOT_IMPLEMENTED',
      message: 'Recommendation engine not yet available',
    },
  });
});

/**
 * POST /ai/explain
 * Placeholder for explainability endpoint.
 */
router.post('/explain', authMiddleware, async (_req, res) => {
  // TODO: Wire to explainability across engines
  res.status(501).json({
    error: {
      code: 'NOT_IMPLEMENTED',
      message: 'Explanation engine not yet available',
    },
  });
});

/**
 * GET /ai/scribe-token
 *
 * Generates a single-use ElevenLabs token for client-side
 * Scribe v2 Realtime STT streaming. The mobile app calls this
 * to get a token without exposing the API key.
 *
 * The client connects to wss://api.elevenlabs.io/v1/speech-to-text/realtime?token=<token>
 */
router.get('/scribe-token', async (_req, res) => {
  const apiKey = config.elevenlabs.apiKey;
  if (!apiKey) {
    logger.error('ElevenLabs API key not configured');
    res.status(500).json({
      error: { code: 'CONFIG_ERROR', message: 'ElevenLabs API key not configured' },
    });
    return;
  }

  try {
    const response = await fetch(
      'https://api.elevenlabs.io/v1/single-use-token/realtime_scribe',
      {
        method: 'POST',
        headers: { 'xi-api-key': apiKey },
      }
    );

    if (!response.ok) {
      const errText = await response.text();
      logger.error('ElevenLabs token request failed', {
        status: response.status,
        body: errText,
      });
      res.status(502).json({
        error: { code: 'ELEVENLABS_ERROR', message: 'Failed to get STT token' },
      });
      return;
    }

    const data = (await response.json()) as { token?: string };
    if (!data.token) {
      res.status(502).json({
        error: { code: 'ELEVENLABS_ERROR', message: 'No token in response' },
      });
      return;
    }

    res.json({ token: data.token });
  } catch (error) {
    logger.error('Scribe token generation failed', {
      error: error instanceof Error ? error.message : String(error),
    });
    res.status(500).json({
      error: { code: 'INTERNAL_ERROR', message: 'Failed to generate STT token' },
    });
  }
});

/**
 * GET /ai/test-scribe
 *
 * Server-side diagnostic: tests the correct ElevenLabs Scribe v2 Realtime
 * protocol (JSON with message_type: "input_audio_chunk").
 * Uses the same format as the official @elevenlabs/elevenlabs-js SDK.
 */
router.get('/test-scribe', async (_req, res) => {
  const apiKey = config.elevenlabs.apiKey;
  if (!apiKey) {
    res.status(500).json({ error: 'No API key' });
    return;
  }

  const { WebSocket: WS } = await import('ws');

  // Generate 3s of near-silence PCM (16kHz, 16-bit, mono = 96000 bytes)
  const pcmBuf = Buffer.alloc(96000);
  for (let i = 0; i < pcmBuf.length; i += 2) {
    pcmBuf.writeInt16LE(Math.floor(Math.random() * 20) - 10, i);
  }

  const log: string[] = [];
  const addLog = (msg: string) => {
    const ts = new Date().toISOString().slice(11, 23);
    log.push(`[${ts}] ${msg}`);
    logger.info(`[test-scribe] ${msg}`);
  };

  try {
    // Get single-use token
    const tokenRes = await fetch(
      'https://api.elevenlabs.io/v1/single-use-token/realtime_scribe',
      { method: 'POST', headers: { 'xi-api-key': apiKey } }
    );
    const { token } = (await tokenRes.json()) as { token: string };
    addLog('Got single-use token');

    // Use audio_format=pcm_16000 (SDK format) instead of encoding=pcm_s16le
    const wsUrl =
      `wss://api.elevenlabs.io/v1/speech-to-text/realtime` +
      `?token=${encodeURIComponent(token)}` +
      `&model_id=scribe_v2_realtime` +
      `&language_code=en` +
      `&audio_format=pcm_16000`;

    addLog('Connecting to ElevenLabs WS...');

    await new Promise<void>((resolve) => {
      const ws = new WS(wsUrl);
      let closed = false;

      ws.on('open', () => addLog('WS opened'));

      ws.on('message', (data: Buffer) => {
        const msg = data.toString();
        addLog(`WS ← ${msg.slice(0, 400)}`);

        try {
          const parsed = JSON.parse(msg);
          if (parsed.message_type === 'session_started') {
            addLog('Session started — sending 3s PCM as input_audio_chunk JSON...');

            // Send audio in 16000-byte chunks using the correct SDK protocol
            for (let offset = 0; offset < pcmBuf.length; offset += 16000) {
              const chunk = pcmBuf.subarray(offset, offset + 16000);
              ws.send(JSON.stringify({
                message_type: 'input_audio_chunk',
                audio_base_64: chunk.toString('base64'),
                commit: false,
                sample_rate: 16000,
              }));
            }
            addLog(`Sent ${pcmBuf.length} bytes as 6 JSON input_audio_chunk messages`);

            // Commit to trigger transcription
            ws.send(JSON.stringify({
              message_type: 'input_audio_chunk',
              audio_base_64: '',
              commit: true,
              sample_rate: 16000,
            }));
            addLog('Sent commit message');
          }
        } catch {}
      });

      ws.on('close', (code: number, reason: Buffer) => {
        addLog(`WS closed: code=${code}, reason="${reason.toString()}"`);
        closed = true;
        resolve();
      });

      ws.on('error', (err: Error) => {
        addLog(`WS error: ${err.message}`);
        if (!closed) resolve();
      });

      setTimeout(() => {
        if (!closed) {
          addLog('15s timeout — closing');
          ws.close();
        }
      }, 15000);
    });

    res.json({ success: true, log });
  } catch (error) {
    res.json({
      success: false,
      error: error instanceof Error ? error.message : String(error),
      log,
    });
  }
});

/**
 * GET /ai/elevenlabs-status
 * Check ElevenLabs account subscription and usage.
 */
router.get('/elevenlabs-status', async (_req, res) => {
  const apiKey = config.elevenlabs.apiKey;
  if (!apiKey) {
    res.status(500).json({ error: 'No API key' });
    return;
  }

  try {
    const [subRes, userRes] = await Promise.all([
      fetch('https://api.elevenlabs.io/v1/user/subscription', {
        headers: { 'xi-api-key': apiKey },
      }),
      fetch('https://api.elevenlabs.io/v1/user', {
        headers: { 'xi-api-key': apiKey },
      }),
    ]);

    const subscription = await subRes.json();
    const user = await userRes.json();

    res.json({
      user: {
        name: (user as any)?.first_name,
        email: (user as any)?.email,
      },
      subscription: {
        tier: (subscription as any)?.tier,
        status: (subscription as any)?.status,
        character_count: (subscription as any)?.character_count,
        character_limit: (subscription as any)?.character_limit,
        can_use_realtime_stt: (subscription as any)?.can_use_realtime_stt,
        available_models: (subscription as any)?.available_models,
      },
      raw_subscription: subscription,
    });
  } catch (error) {
    res.status(500).json({
      error: error instanceof Error ? error.message : String(error),
    });
  }
});

export { router as aiRoutes };
