#!/usr/bin/env node
/**
 * Figma MCP Server
 * Reads Figma design files and projects using the official Figma API
 */

const https = require('https');

const FIGMA_API_KEY = process.env.FIGMA_API_KEY;
const FIGMA_API_URL = 'https://api.figma.com/v1';

if (!FIGMA_API_KEY) {
  console.error('Error: FIGMA_API_KEY environment variable is not set');
  process.exit(1);
}

// Make HTTP request to Figma API
function figmaRequest(path) {
  return new Promise((resolve, reject) => {
    const url = new URL(`${FIGMA_API_URL}${path}`);
    
    https.get(url, {
      headers: {
        'X-FIGMA-TOKEN': FIGMA_API_KEY,
      },
    }, (res) => {
      let data = '';
      res.on('data', (chunk) => {
        data += chunk;
      });
      res.on('end', () => {
        if (res.statusCode === 200) {
          resolve(JSON.parse(data));
        } else {
          reject(new Error(`Figma API Error: ${res.statusCode} ${data}`));
        }
      });
    }).on('error', reject);
  });
}

// MCP Server implementation
async function handleToolCall(toolName, input) {
  switch (toolName) {
    case 'get_file': {
      const { fileId } = input;
      const result = await figmaRequest(`/files/${fileId}`);
      return {
        content: [
          {
            type: 'text',
            text: JSON.stringify(result, null, 2),
          },
        ],
      };
    }
    
    case 'get_project_files': {
      const { projectId } = input;
      const result = await figmaRequest(`/projects/${projectId}/files`);
      return {
        content: [
          {
            type: 'text',
            text: JSON.stringify(result, null, 2),
          },
        ],
      };
    }
    
    case 'get_file_nodes': {
      const { fileId, nodeIds } = input;
      const nodesParam = Array.isArray(nodeIds) ? nodeIds.join(',') : nodeIds;
      const result = await figmaRequest(`/files/${fileId}/nodes?ids=${nodesParam}`);
      return {
        content: [
          {
            type: 'text',
            text: JSON.stringify(result, null, 2),
          },
        ],
      };
    }

    case 'list_team_files': {
      const { teamId } = input;
      const result = await figmaRequest(`/teams/${teamId}/files`);
      return {
        content: [
          {
            type: 'text',
            text: JSON.stringify(result, null, 2),
          },
        ],
      };
    }

    default:
      throw new Error(`Unknown tool: ${toolName}`);
  }
}

// Initialize MCP Server
const tools = [
  {
    name: 'get_file',
    description: 'Fetch a Figma file by ID',
    inputSchema: {
      type: 'object',
      properties: {
        fileId: {
          type: 'string',
          description: 'The Figma file ID',
        },
      },
      required: ['fileId'],
    },
  },
  {
    name: 'get_project_files',
    description: 'List all files in a Figma project',
    inputSchema: {
      type: 'object',
      properties: {
        projectId: {
          type: 'string',
          description: 'The Figma project ID',
        },
      },
      required: ['projectId'],
    },
  },
  {
    name: 'get_file_nodes',
    description: 'Get specific nodes from a Figma file',
    inputSchema: {
      type: 'object',
      properties: {
        fileId: {
          type: 'string',
          description: 'The Figma file ID',
        },
        nodeIds: {
          oneOf: [
            { type: 'string' },
            { type: 'array', items: { type: 'string' } },
          ],
          description: 'Node ID or comma-separated list of node IDs',
        },
      },
      required: ['fileId', 'nodeIds'],
    },
  },
  {
    name: 'list_team_files',
    description: 'List all files in a Figma team',
    inputSchema: {
      type: 'object',
      properties: {
        teamId: {
          type: 'string',
          description: 'The Figma team ID',
        },
      },
      required: ['teamId'],
    },
  },
];

// MCP Protocol Handler
console.log(JSON.stringify({
  jsonrpc: '2.0',
  id: 1,
  method: 'initialize',
  params: {
    protocolVersion: '2024-11-05',
    capabilities: {},
    clientInfo: { name: 'vscode', version: '1.0' },
  },
}));

process.on('message', async (message) => {
  try {
    if (message.method === 'tools/list') {
      console.log(JSON.stringify({
        jsonrpc: '2.0',
        id: message.id,
        result: { tools },
      }));
    } else if (message.method === 'tools/call') {
      const result = await handleToolCall(message.params.name, message.params.arguments);
      console.log(JSON.stringify({
        jsonrpc: '2.0',
        id: message.id,
        result,
      }));
    }
  } catch (error) {
    console.log(JSON.stringify({
      jsonrpc: '2.0',
      id: message.id,
      error: { code: -32603, message: error.message },
    }));
  }
});

// Handle stdin for non-IPC communication
if (!process.send) {
  let buffer = '';
  process.stdin.on('data', async (data) => {
    buffer += data.toString();
    const lines = buffer.split('\n');
    buffer = lines[lines.length - 1];

    for (let i = 0; i < lines.length - 1; i++) {
      try {
        const message = JSON.parse(lines[i]);
        if (message.method === 'tools/list') {
          console.log(JSON.stringify({
            jsonrpc: '2.0',
            id: message.id,
            result: { tools },
          }));
        } else if (message.method === 'tools/call') {
          const result = await handleToolCall(message.params.name, message.params.arguments);
          console.log(JSON.stringify({
            jsonrpc: '2.0',
            id: message.id,
            result,
          }));
        }
      } catch (error) {
        console.error('Error processing message:', error);
      }
    }
  });
}
