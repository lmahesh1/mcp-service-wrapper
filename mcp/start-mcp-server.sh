#!/bin/bash

# MCP Brand Service Startup Script for Linux
# Environment variables are passed from Claude Desktop config

# Change to the MCP project directory
cd /home/ubuntu/mcp_project/mcp

# Debug: Print environment variables (first 20 chars of API_KEY for security)
echo "Starting MCP Brand Service..." >&2
echo "API_BASE_URL: $API_BASE_URL" >&2
echo "API_KEY: ${API_KEY:0:20}..." >&2
echo "API_DOMAIN: $API_DOMAIN" >&2
echo "MCP_TOOL_TIMEOUT_MS: $MCP_TOOL_TIMEOUT_MS" >&2
echo "Current directory: $(pwd)" >&2

# Validate required environment variables
if [ -z "$API_BASE_URL" ] || [ -z "$API_KEY" ]; then
    echo "Error: Required environment variables not set" >&2
    echo "API_BASE_URL: ${API_BASE_URL:-NOT SET}" >&2
    echo "API_KEY: ${API_KEY:+SET}" >&2
    exit 1
fi

# Check if node_modules exists
if [ ! -d "node_modules" ]; then
    echo "Installing dependencies..." >&2
    npm install >&2
fi

# Start the MCP server
exec node mcp-brand-service.js