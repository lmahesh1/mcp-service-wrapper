#!/bin/bash

# MCP Brand Service Debug Startup Script
# Environment variables are passed from Claude Desktop config

# Change to the MCP project directory
cd /home/ubuntu/mcp_project/mcp

# Debug: Print detailed information
echo "=== MCP Debug Startup ===" >&2
echo "Date: $(date)" >&2
echo "Working directory: $(pwd)" >&2
echo "User: $(whoami)" >&2
echo "Node.js version: $(node --version)" >&2
echo "npm version: $(npm --version)" >&2
echo "" >&2

# Print environment variables (with partial masking for security)
echo "Environment Variables:" >&2
echo "API_BASE_URL: $API_BASE_URL" >&2
echo "API_KEY: ${API_KEY:0:20}..." >&2
echo "API_DOMAIN: $API_DOMAIN" >&2
echo "MCP_TOOL_TIMEOUT_MS: $MCP_TOOL_TIMEOUT_MS" >&2
echo "" >&2

# Validate required environment variables
if [ -z "$API_BASE_URL" ] || [ -z "$API_KEY" ]; then
    echo "Error: Required environment variables not set" >&2
    echo "API_BASE_URL: ${API_BASE_URL:-NOT SET}" >&2
    echo "API_KEY: ${API_KEY:+SET}" >&2
    exit 1
fi

# List files in current directory
echo "Files in current directory:" >&2
ls -la >&2
echo "" >&2

# Check if dependencies are installed
if [ ! -d "node_modules" ]; then
    echo "Installing dependencies..." >&2
    npm install >&2 || {
        echo "Failed to install dependencies" >&2
        exit 1
    }
else
    echo "Dependencies already installed" >&2
fi

# Check which files exist
echo "Checking for required files:" >&2
for file in "package.json" "mcp-brand-service.js" "mcp-brand-service-debug.js"; do
    if [ -f "$file" ]; then
        echo "✓ $file exists" >&2
    else
        echo "✗ $file missing" >&2
    fi
done
echo "" >&2

# Start the debug version of the MCP server
echo "Starting MCP server in debug mode..." >&2
exec node mcp-brand-service-debug.js