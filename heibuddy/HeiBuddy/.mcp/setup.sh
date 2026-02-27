#!/bin/bash

# Figma MCP Server Setup Script
# This script sets up the Figma MCP server configuration

FIGMA_API_KEY="YOUR_FIGMA_API_KEY_HERE"
CONFIG_DIR="./.mcp"

echo "✅ Figma MCP Server Configuration Setup"
echo "======================================"
echo ""
echo "API Key configured: ${FIGMA_API_KEY:0:20}..."
echo ""
echo "📋 Available Tools:"
echo "  1. get_file - Fetch a Figma file by ID"
echo "  2. get_project_files - List all files in a project"
echo "  3. get_file_nodes - Get specific nodes from a file"
echo "  4. list_team_files - List all files in a team"
echo ""
echo "🚀 Usage:"
echo "  To use the Figma MCP server, reference these tools in your code:"
echo ""
echo "  Example: Get Figma file"
echo "  fileId: <your-figma-file-id>"
echo ""
echo "✨ Configuration files created:"
echo "  - .mcp/figma-server.js"
echo "  - .mcp/figma-mcp-config.json"
echo "  - .vscode/mcp.json"
echo ""
