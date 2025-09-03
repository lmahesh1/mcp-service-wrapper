# MCP Brand Service - Linux Deployment Guide

## Overview
This guide explains how to deploy the MCP Brand Service on a Linux server and configure it with Claude Desktop using user-specific environment variables.

## Files Structure

### Main Files
- `mcp-brand-service.js` - Main MCP service (production)
- `mcp-brand-service-debug.js` - Debug version with extensive logging
- `package.json` - Node.js dependencies

### Startup Scripts
- `start-mcp-server.sh` - Production startup script
- `start-mcp-debug.sh` - Debug startup script with verbose logging
- `test-environment.sh` - Environment testing script

### Configuration Templates
- `claude_desktop_config_linux.json` - Your current config
- `claude_desktop_config_debug.json` - Debug config
- `claude_desktop_config_template.json` - Template for other users

## Deployment Steps

### 1. Upload Files to Linux Server

```bash
# Upload all files to your server
scp *.sh *.js *.json ubuntu@202.65.155.125:/home/ubuntu/mcp_project/mcp/

# SSH to server and make scripts executable
ssh ubuntu@202.65.155.125
cd /home/ubuntu/mcp_project/mcp
chmod +x *.sh
```

### 2. Test Environment

```bash
# Test the basic environment setup
./test-environment.sh

# Test with your environment variables (debug mode)
# This will be done automatically when called from Claude Desktop
```

### 3. Update Claude Desktop Configuration

Replace your current configuration with the debug version first:

```json
{
  "mcpServers": {
    "brandService": {
      "command": "ssh",
      "args": [
        "-T",
        "ubuntu@202.65.155.125",
        "bash",
        "/home/ubuntu/mcp_project/mcp/start-mcp-debug.sh"
      ],
      "env": {
        "API_BASE_URL": "http://202.65.155.125:8080/myapp",
        "API_KEY": "your_api_key_here",
        "API_DOMAIN": "your_domain_here",
        "MCP_TOOL_TIMEOUT_MS": "15000"
      }
    }
  }
}
```

### 4. Switch to Production

Once debugging is complete and everything works, switch to the production version:

```json
{
  "mcpServers": {
    "brandService": {
      "command": "ssh",
      "args": [
        "-T",
        "ubuntu@202.65.155.125",
        "bash",
        "/home/ubuntu/mcp_project/mcp/start-mcp-server.sh"
      ],
      "env": {
        "API_BASE_URL": "http://202.65.155.125:8080/myapp",
        "API_KEY": "your_api_key_here",
        "API_DOMAIN": "your_domain_here",
        "MCP_TOOL_TIMEOUT_MS": "15000"
      }
    }
  }
}
```

## Key Features

### Environment Variable Handling
- Environment variables are passed from Claude Desktop config
- Each user can have their own API_KEY and API_DOMAIN
- Variables are validated before starting the service
- Security: API_KEY is partially masked in logs

### Error Handling
- Comprehensive error logging to stderr
- Stack traces for debugging
- Graceful process exit handling
- Environment validation with clear error messages

### Debug Mode
- Extensive logging of startup process
- Environment variable verification
- System information display
- Process lifecycle tracking

## Troubleshooting

### Common Issues

1. **Server exits immediately**
   - Use debug version to see detailed logs
   - Check if environment variables are being passed correctly
   - Verify Node.js and npm are installed on server

2. **Environment variables not set**
   - Verify the `env` section in your Claude Desktop config
   - Check that SSH is properly forwarding environment variables
   - Use debug mode to see what variables are received

3. **Dependencies not installed**
   - The startup script will automatically run `npm install`
   - Check if the server has internet access to download packages
   - Verify package.json exists in the correct directory

### Debug Commands

```bash
# Test SSH connection
ssh -T ubuntu@202.65.155.125 echo "Connection test"

# Test environment script directly
ssh ubuntu@202.65.155.125 "bash /home/ubuntu/mcp_project/mcp/test-environment.sh"

# Test with debug startup
ssh -T ubuntu@202.65.155.125 "bash /home/ubuntu/mcp_project/mcp/start-mcp-debug.sh"
```

## For Other Users

To set up for different users:

1. Copy `claude_desktop_config_template.json`
2. Replace placeholders:
   - `YOUR_SERVER_IP` - Your Linux server IP
   - `YOUR_API_BASE_URL` - Your API base URL
   - `YOUR_API_KEY` - Your unique API key
   - `YOUR_API_DOMAIN` - Your domain

3. Upload the scripts to your server with appropriate paths

## Security Notes

- API keys are partially masked in logs (first 20 characters shown)
- Environment variables are not hardcoded in scripts
- SSH connection uses key-based authentication
- Logs use stderr to avoid mixing with MCP protocol messages

## Support

If issues persist:
1. Start with debug mode configuration
2. Check Claude Desktop logs for detailed error messages  
3. Verify all environment variables are correctly set
4. Test SSH connection and server environment separately