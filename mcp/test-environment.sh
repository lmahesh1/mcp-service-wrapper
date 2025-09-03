#!/bin/bash

echo "=== Environment Test Script ==="

# Check Node.js version
echo "Node.js version:"
node --version

# Check npm version  
echo "npm version:"
npm --version

# Check current directory
echo "Current directory: $(pwd)"

# Check if MCP project files exist
echo "Checking MCP project files:"
ls -la /home/ubuntu/mcp_project/mcp/

# Check if package.json exists
if [ -f "/home/ubuntu/mcp_project/mcp/package.json" ]; then
    echo "package.json found"
    cat /home/ubuntu/mcp_project/mcp/package.json
else
    echo "package.json NOT found"
fi

# Check if node_modules exists
if [ -d "/home/ubuntu/mcp_project/mcp/node_modules" ]; then
    echo "node_modules directory exists"
else
    echo "node_modules directory does NOT exist"
fi

# Check environment variables (if passed from parent process)
echo "Checking environment variables:"
echo "API_BASE_URL: ${API_BASE_URL:-NOT SET}"
echo "API_KEY: ${API_KEY:+SET (hidden for security)}"
echo "API_DOMAIN: ${API_DOMAIN:-NOT SET}"
echo "MCP_TOOL_TIMEOUT_MS: ${MCP_TOOL_TIMEOUT_MS:-NOT SET}"

if [ -n "$API_BASE_URL" ] && [ -n "$API_KEY" ]; then
    echo "✓ Required environment variables are set"
else
    echo "⚠ Some environment variables are missing (this is normal for testing)"
fi

echo "=== Test Complete ==="