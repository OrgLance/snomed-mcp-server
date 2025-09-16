# Deployment Guide

## Prerequisites

1. **Cloudflare Account**: Sign up at [cloudflare.com](https://cloudflare.com)
2. **Wrangler CLI**: Install globally with `npm install -g wrangler`

## Setup Steps

### 1. Install Dependencies
```bash
npm install
```

### 2. Build the Project
```bash
npm run build
```

### 3. Login to Cloudflare
```bash
wrangler auth login
```
This will open a browser window to authenticate with Cloudflare.

### 4. Configure Your Worker Name (Optional)
Edit `wrangler.toml` to change the worker name:
```toml
name = "your-snomed-mcp-server"
```

### 5. Deploy to Cloudflare Workers
```bash
npm run deploy
```

## Testing Your Deployment

After deployment, Wrangler will provide a URL like:
```
https://snomed-mcp-server.your-subdomain.workers.dev
```

### Test the Health Endpoint
```bash
curl https://your-worker-url.workers.dev
```

### Test MCP Functionality
```bash
curl -X POST https://your-worker-url.workers.dev \
  -H "Content-Type: application/json" \
  -d '{
    "jsonrpc": "2.0",
    "id": 1,
    "method": "tools/list"
  }'
```

### Test Concept Search
```bash
curl -X POST https://your-worker-url.workers.dev \
  -H "Content-Type: application/json" \
  -d '{
    "jsonrpc": "2.0",
    "id": 2,
    "method": "tools/call",
    "params": {
      "name": "search_concepts",
      "arguments": {
        "term": "diabetes",
        "limit": 5
      }
    }
  }'
```

## Environment Configuration

### Production Environment
To deploy to a production environment:
```bash
wrangler deploy --env production
```

### Custom Domains
To use a custom domain, configure it in the Cloudflare dashboard and update your `wrangler.toml`:
```toml
[env.production]
name = "snomed-mcp-server-prod"
routes = [
  { pattern = "snomed-api.yourdomain.com/*", zone_name = "yourdomain.com" }
]
```

## Monitoring

Monitor your worker in the Cloudflare dashboard:
1. Go to Workers & Pages
2. Select your worker
3. View metrics, logs, and performance data

## Scaling

Cloudflare Workers automatically scale based on demand. The free tier includes:
- 100,000 requests per day
- 10ms CPU time per request
- 128MB memory

For higher limits, upgrade to the Workers Paid plan.

## Security Considerations

1. **Rate Limiting**: Consider implementing rate limiting for production use
2. **Authentication**: Add API key authentication if needed
3. **CORS**: Configure CORS headers appropriately for your use case
4. **Monitoring**: Set up alerts for errors and unusual traffic patterns

## Troubleshooting

### Build Errors
- Ensure TypeScript compiles without errors: `npm run build`
- Check that all dependencies are installed: `npm install`

### Deployment Errors
- Verify Wrangler authentication: `wrangler auth whoami`
- Check worker size limits (1MB compressed)
- Review Cloudflare dashboard for error details

### Runtime Errors
- Check Cloudflare Workers logs in the dashboard
- Verify SNOMED CT API endpoints are accessible
- Test individual functions locally first