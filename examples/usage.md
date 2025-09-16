# SNOMED CT MCP Server Usage Examples

## Local Development

Run the MCP server locally:

```bash
npm run dev
```

## MCP Protocol Examples

### Search for Concepts

```json
{
  "jsonrpc": "2.0",
  "id": 1,
  "method": "tools/call",
  "params": {
    "name": "search_concepts",
    "arguments": {
      "term": "myocardial infarction",
      "limit": 10
    }
  }
}
```

Response:
```json
{
  "jsonrpc": "2.0",
  "id": 1,
  "result": {
    "content": [
      {
        "type": "text",
        "text": "{\n  \"items\": [\n    {\n      \"conceptId\": \"22298006\",\n      \"fsn\": {\n        \"term\": \"Myocardial infarction (disorder)\",\n        \"lang\": \"en\"\n      },\n      \"pt\": {\n        \"term\": \"Myocardial infarction\",\n        \"lang\": \"en\"\n      },\n      \"active\": true\n    }\n  ],\n  \"total\": 1,\n  \"limit\": 10,\n  \"offset\": 0\n}"
      }
    ]
  }
}
```

### Get Concept Details

```json
{
  "jsonrpc": "2.0",
  "id": 2,
  "method": "tools/call",
  "params": {
    "name": "get_concept",
    "arguments": {
      "conceptId": "22298006"
    }
  }
}
```

### Search Using ECL (Expression Constraint Language)

```json
{
  "jsonrpc": "2.0",
  "id": 3,
  "method": "tools/call",
  "params": {
    "name": "search_by_ecl",
    "arguments": {
      "ecl": "< 404684003",
      "limit": 20
    }
  }
}
```

### Get Concept Relationships

```json
{
  "jsonrpc": "2.0",
  "id": 4,
  "method": "tools/call",
  "params": {
    "name": "get_concept_relationships",
    "arguments": {
      "conceptId": "22298006",
      "active": true
    }
  }
}
```

### Browse Concept Hierarchy

Get parent concepts:
```json
{
  "jsonrpc": "2.0",
  "id": 5,
  "method": "tools/call",
  "params": {
    "name": "get_concept_parents",
    "arguments": {
      "conceptId": "22298006"
    }
  }
}
```

Get child concepts:
```json
{
  "jsonrpc": "2.0",
  "id": 6,
  "method": "tools/call",
  "params": {
    "name": "get_concept_children",
    "arguments": {
      "conceptId": "22298006"
    }
  }
}
```

## Cloudflare Worker Deployment

The server is configured to deploy to Cloudflare Workers for serverless operation:

```bash
npm run deploy
```

Once deployed, you can access the MCP server via HTTP POST requests to your Cloudflare Worker URL.

## Common Use Cases

1. **Medical Coding**: Search for appropriate SNOMED CT codes for clinical conditions
2. **Terminology Validation**: Verify that concept IDs are valid and active
3. **Hierarchy Browsing**: Navigate the SNOMED CT hierarchy to find related concepts
4. **Relationship Analysis**: Understand relationships between medical concepts
5. **ECL Queries**: Perform complex queries using Expression Constraint Language