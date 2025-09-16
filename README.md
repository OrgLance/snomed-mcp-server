# SNOMED CT MCP Server

A Model Context Protocol (MCP) server that provides access to SNOMED CT terminology services. This server can be deployed on Cloudflare Workers for scalable, serverless access to SNOMED CT data.

## Features

- **Search Concepts**: Search for SNOMED CT concepts by term
- **Concept Details**: Get detailed information about specific concepts
- **Descriptions**: Retrieve all descriptions for a concept
- **Relationships**: Get concept relationships and hierarchy
- **Navigation**: Browse concept children and parents
- **ECL Support**: Search using Expression Constraint Language

## Available Tools

1. `search_concepts` - Search for concepts by term
2. `get_concept` - Get concept details by ID
3. `get_concept_descriptions` - Get all descriptions for a concept
4. `get_concept_relationships` - Get concept relationships
5. `get_concept_children` - Get child concepts
6. `get_concept_parents` - Get parent concepts
7. `search_by_ecl` - Search using ECL expressions

## Installation

```bash
npm install
```

## Development

Run locally:
```bash
npm run dev
```

Build:
```bash
npm run build
```

## Deployment to Cloudflare Workers

1. Install Wrangler CLI:
```bash
npm install -g wrangler
```

2. Login to Cloudflare:
```bash
wrangler auth login
```

3. Deploy:
```bash
npm run deploy
```

## Usage Examples

### Search for concepts
```json
{
  "jsonrpc": "2.0",
  "id": 1,
  "method": "tools/call",
  "params": {
    "name": "search_concepts",
    "arguments": {
      "term": "heart attack",
      "limit": 10
    }
  }
}
```

### Get concept details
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

### Search using ECL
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

## API Endpoints

The server uses the SNOMED International public terminology server:
- Base URL: `https://browser.ihtsdotools.org/snowstorm/snomed-ct/MAIN`
- FHIR URL: `https://snowstorm.ihtsdotools.org/fhir`

## License

MIT

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Submit a pull request

## Disclaimer

This server uses the SNOMED International public terminology server for reference purposes. It is not intended for production healthcare systems. Please refer to SNOMED International licensing terms for commercial use.