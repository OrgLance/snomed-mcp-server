# SNOMED MCP Server Deployment Guide

## Prerequisites

1. **Node.js and npm** installed
2. **Built project**: Run `npm run build` first
3. **MCP Client** (Claude Desktop, other MCP-compatible applications)

## Option 1: Local Deployment (Recommended for Development)

### 1. Build the Project
```bash
npm run build
```

### 2. Test Local Server
```bash
npm start
# or
node dist/index.js
```

### 3. Configure MCP Client

#### For Claude Desktop:
1. Locate your Claude Desktop config file:
   - **macOS**: `~/Library/Application Support/Claude/claude_desktop_config.json`
   - **Windows**: `%APPDATA%/Claude/claude_desktop_config.json`
   - **Linux**: `~/.config/claude/claude_desktop_config.json`

2. Add or update the configuration:
```json
{
  "mcpServers": {
    "snomed": {
      "command": "node",
      "args": ["/full/path/to/your/snomedMCP/dist/index.js"],
      "env": {}
    }
  }
}
```

3. **Important**: Use absolute paths, not relative paths
4. Replace `/full/path/to/your/snomedMCP/` with your actual project path

### 4. Restart Claude Desktop

After updating the configuration, completely quit and restart Claude Desktop.

### 5. Test the MCP Server

In Claude Desktop, try using one of the new tools:
```
Please test the SNOMED server connection
```

Claude should now have access to tools like:
- `list_branches`
- `switch_branch`
- `search_concepts`
- `test_connection`
- And all other SNOMED tools

## Option 2: Cloudflare Workers Deployment (Production)

### 1. Install Latest Wrangler
```bash
npm install --save-dev wrangler@4
```

### 2. Authenticate with Cloudflare
```bash
npx wrangler login
```
Or set environment variable:
```bash
export CLOUDFLARE_API_TOKEN=your_api_token_here
```

Get your API token from: https://developers.cloudflare.com/fundamentals/api/get-started/create-token/

### 3. Deploy to Cloudflare Workers
```bash
npm run deploy
```

This will:
- Build the TypeScript project
- Deploy to Cloudflare Workers
- Provide a URL for the deployed worker

### 4. Configure MCP Client for Worker

For HTTP-based MCP (if supported by your client):
```json
{
  "mcpServers": {
    "snomed": {
      "url": "https://your-worker-name.your-subdomain.workers.dev"
    }
  }
}
```

**Note**: The current implementation is optimized for stdio transport. HTTP transport would need additional implementation.

## Option 3: System-wide Installation

### 1. Create a Global Symlink
```bash
npm link
```

### 2. Configure MCP Client
```json
{
  "mcpServers": {
    "snomed": {
      "command": "snomed-mcp-server",
      "args": [],
      "env": {}
    }
  }
}
```

## Troubleshooting Deployment

### Common Issues

1. **"Module not found" errors**:
   - Ensure you've run `npm run build`
   - Check that `dist/` directory exists and contains `.js` files
   - Use absolute paths in configuration

2. **Permission errors**:
   - Ensure the `dist/index.js` file is executable
   - Check file permissions: `chmod +x dist/index.js`

3. **MCP Client can't find server**:
   - Verify the path in your configuration is correct
   - Test the server directly: `node dist/index.js`
   - Check Claude Desktop logs for error messages

4. **Cloudflare deployment issues**:
   - Ensure you're authenticated: `npx wrangler whoami`
   - Update wrangler: `npm install --save-dev wrangler@latest`
   - Check your API token permissions

### Testing Commands

Test the server directly:
```bash
# Test local build
node dist/index.js

# Test with echo (should show MCP server running message)
echo '{"jsonrpc":"2.0","id":1,"method":"initialize","params":{"protocolVersion":"2024-11-05","capabilities":{},"clientInfo":{"name":"test","version":"1.0.0"}}}' | node dist/index.js
```

## Configuration Examples

### Minimal Configuration
```json
{
  "mcpServers": {
    "snomed": {
      "command": "node",
      "args": ["/Users/yourname/code/snomedMCP/dist/index.js"]
    }
  }
}
```

### Configuration with Environment Variables
```json
{
  "mcpServers": {
    "snomed": {
      "command": "node",
      "args": ["/Users/yourname/code/snomedMCP/dist/index.js"],
      "env": {
        "NODE_ENV": "production",
        "SNOMED_SERVER": "http://65.20.69.122:8080"
      }
    }
  }
}
```

## Verification Steps

After deployment:

1. **Check server status**:
   - Use the `get_server_status` tool in Claude
   - Should show current branch and server information

2. **Test connection**:
   - Use the `test_connection` tool
   - Should show successful connections to various endpoints

3. **List branches**:
   - Use the `list_branches` tool
   - Should show available SNOMED branches

4. **Search concepts**:
   - Try searching for a term like "diabetes"
   - Should return SNOMED concept results

## Updates and Maintenance

To update your deployment:

1. **Make code changes**
2. **Rebuild**: `npm run build`
3. **For local**: Restart Claude Desktop
4. **For Cloudflare**: Run `npm run deploy`

The MCP server will automatically use your changes after rebuilding and restarting the client application.

## Environment-Specific Configurations

### Development
- Use local deployment
- Enable detailed logging
- Use development SNOMED servers if available

### Production
- Use Cloudflare Workers deployment
- Configure production SNOMED endpoints
- Set appropriate timeout values
- Monitor server performance

Your enhanced MCP server now includes:
- ✅ Branch switching functionality
- ✅ Enhanced error handling for HTML responses
- ✅ Connection diagnostics
- ✅ Improved server status reporting
- ✅ Better fallback server support