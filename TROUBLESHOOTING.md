# SNOMED CT Server Troubleshooting Guide

## Common Issues and Solutions

### Issue: Server Returns HTML Instead of JSON

**Symptoms:**
- Error messages mentioning "Server returned HTML instead of JSON"
- Unexpected HTML content in responses
- Content-Type errors

**Common Causes:**
1. **Proxy/Load Balancer Issues**: A proxy or load balancer is returning error pages
2. **Server Misconfiguration**: The server is redirecting to a web interface
3. **Network Issues**: Requests are being intercepted or modified
4. **Wrong Endpoint**: Accessing endpoints that serve HTML (like documentation pages)

**Solutions:**
1. **Use the connection test tool:**
   ```json
   { "tool": "test_connection" }
   ```
   This will test multiple endpoints and show exactly what's being returned.

2. **Check server status:**
   ```json
   { "tool": "get_server_status" }
   ```

3. **Verify correct endpoints:**
   - Ensure you're not accessing root endpoints that might redirect to Swagger UI
   - Use specific API endpoints like `/branches` or `/MAIN/concepts`

### Issue: Branch Not Found Errors

**Symptoms:**
- "Branch does not exist" errors
- 400 Bad Request responses

**Solutions:**
1. **List available branches:**
   ```json
   { "tool": "list_branches" }
   ```

2. **Check branch contains content:**
   - Branches with `containsContent: false` cannot be used for searches
   - Switch to branches that have content

3. **Use correct branch paths:**
   - Correct: `"MAIN"`, `"MAIN/SNOMEDCT-IN-DRUG"`
   - Incorrect: `"main"`, `"Main"`, `"MAIN/"`

### Issue: Timeout Errors

**Symptoms:**
- Connection timeout errors
- AbortSignal timeout messages

**Solutions:**
1. **Check network connectivity:**
   - Verify the server is reachable
   - Check firewall settings

2. **Server performance:**
   - Large searches may take time
   - Reduce search limits temporarily

3. **Fallback server:**
   - The client automatically tries fallback servers if configured

### Issue: Empty or Unexpected Responses

**Symptoms:**
- Empty response bodies
- Responses with wrong content types

**Solutions:**
1. **Use the diagnostic tool:**
   ```json
   { "tool": "test_connection" }
   ```

2. **Check request headers:**
   - Ensure `Accept: application/json` is set
   - Verify language preferences

## Enhanced Error Handling Features

The MCP server now includes improved error handling:

### 1. Content Type Validation
- Automatically detects HTML responses
- Validates JSON content types
- Provides detailed error messages

### 2. Comprehensive Error Messages
- Parses JSON error responses from the server
- Includes response previews for debugging
- Distinguishes between client and server errors

### 3. Connection Diagnostics
- Tests multiple endpoints simultaneously
- Measures response times
- Shows content types and response previews
- Identifies specific failure points

### 4. Fallback Server Support
- Automatically switches to fallback servers on failure
- Handles API differences between servers
- Maintains session state across failovers

## Using the Diagnostic Tools

### Test Connection
```json
{
  "tool": "test_connection"
}
```

This tool tests:
- Server base connectivity
- Branches endpoint availability
- Current branch accessibility
- Sample concept search functionality

### Get Server Status
```json
{
  "tool": "get_server_status"
}
```

Shows:
- Current server URLs
- Active branch
- Fallback status
- Server configuration

## Error Message Reference

### HTML Response Errors
```
Server returned HTML instead of JSON for [URL].
This might indicate a proxy error, redirect, or server misconfiguration.
```
**Action:** Check if you're accessing the correct API endpoint.

### Content Type Errors
```
Server returned unexpected content type for [URL].
Expected: application/json, Got: [content-type]
```
**Action:** Verify the endpoint supports JSON responses.

### Branch Errors
```
Branch '[branch-name]' does not exist.
Branch '[branch-name]' does not contain content.
```
**Action:** Use `list_branches` to find valid branches with content.

### Server Errors
```
Server error: HTTP 500: Internal Server Error - [details]
Client error: HTTP 400: Bad Request - [details]
```
**Action:** Check the request parameters and server status.

## Best Practices

1. **Always test connectivity** when experiencing issues
2. **Use specific branch paths** from the branches list
3. **Handle errors gracefully** in your applications
4. **Monitor server status** for fallback usage
5. **Use appropriate timeouts** for your use case

## Getting Help

If issues persist:
1. Run the connection test tool
2. Check the server status
3. Review the error messages for specific details
4. Verify network connectivity to the SNOMED server
5. Contact your SNOMED CT server administrator if needed