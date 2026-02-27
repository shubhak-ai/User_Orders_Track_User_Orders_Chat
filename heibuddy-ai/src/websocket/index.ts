import { WebSocketServer, WebSocket } from 'ws';
import type { Server } from 'http';
import { handleVoiceConnection } from './voice.ws';
import { handleChatConnection } from './chat.ws';
import { logger } from '../shared/utils/logger';

/**
 * Set up WebSocket server on /ws and /ws/chat paths.
 *
 * Reuses the HTTP server — no extra port needed.
 * ALB ingress is already configured with 3600s idle timeout for WebSocket.
 */
export function setupWebSocket(server: Server): void {
  const wss = new WebSocketServer({
    noServer: true,
  });

  server.on('upgrade', (request, socket, head) => {
    const pathname = new URL(
      request.url || '/',
      `http://${request.headers.host}`
    ).pathname;

    if (pathname === '/ws' || pathname === '/ws/chat') {
      wss.handleUpgrade(request, socket, head, (ws) => {
        wss.emit('connection', ws, request);
      });
    } else {
      socket.destroy();
    }
  });

  wss.on('connection', (ws, request) => {
    const pathname = new URL(
      request.url || '/',
      `http://${request.headers.host}`
    ).pathname;

    logger.info('WebSocket connection from', {
      url: request.url,
      pathname,
      remoteAddress: request.socket.remoteAddress
    });

    // Route to appropriate handler based on path
    if (pathname === '/ws/chat') {
      handleChatConnection(ws, request);
    } else {
      handleVoiceConnection(ws);
    }
  });

  // Heartbeat / ping-pong
  const interval = setInterval(() => {
    wss.clients.forEach((ws) => {
      const extWs = ws as WebSocket & { isAlive?: boolean };
      if (extWs.isAlive === false) {
        ws.terminate();
        return;
      }
      extWs.isAlive = false;
      ws.ping();
    });
  }, 30000);

  wss.on('connection', (ws) => {
    const extWs = ws as WebSocket & { isAlive?: boolean };
    extWs.isAlive = true;
    ws.on('pong', () => {
      extWs.isAlive = true;
    });
  });

  wss.on('close', () => clearInterval(interval));

  logger.info('WebSocket server initialised on /ws');
}
