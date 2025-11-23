import { SnomedClient } from './snomed-client.js';
// SNOMED CT API configuration
const SNOMED_CONFIG = {
    baseUrl: 'http://65.20.69.122:8080/MAIN',
    fhirBaseUrl: 'http://65.20.69.122:8080/fhir',
    fallbackBaseUrl: 'https://browser.ihtsdotools.org/snowstorm/snomed-ct/MAIN',
    fallbackFhirBaseUrl: 'https://snowstorm.ihtsdotools.org/fhir'
};
export default {
    async fetch(request) {
        // Add CORS headers
        const corsHeaders = {
            'Access-Control-Allow-Origin': '*',
            'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
            'Access-Control-Allow-Headers': 'Content-Type, Authorization',
        };
        if (request.method === 'OPTIONS') {
            return new Response(null, { headers: corsHeaders });
        }
        if (request.method === 'GET') {
            return new Response(JSON.stringify({
                name: 'SNOMED CT MCP Server',
                version: '1.0.0',
                description: 'MCP server for SNOMED CT terminology services',
                tools: [
                    'search_concepts',
                    'get_concept',
                    'get_concept_descriptions',
                    'get_concept_relationships',
                    'get_concept_children',
                    'get_concept_parents',
                    'search_by_ecl'
                ]
            }, null, 2), {
                headers: {
                    'Content-Type': 'application/json',
                    ...corsHeaders
                }
            });
        }
        if (request.method !== 'POST') {
            return new Response('Method not allowed', {
                status: 405,
                headers: corsHeaders
            });
        }
        try {
            const mcpRequest = await request.json();
            const snomedClient = new SnomedClient(SNOMED_CONFIG);
            let response = {
                jsonrpc: '2.0',
                id: mcpRequest.id,
            };
            switch (mcpRequest.method) {
                case 'tools/list':
                    response.result = {
                        tools: [
                            {
                                name: 'search_concepts',
                                description: 'Search for SNOMED CT concepts by term',
                                inputSchema: {
                                    type: 'object',
                                    properties: {
                                        term: { type: 'string', description: 'Search term for concepts' },
                                        limit: { type: 'number', description: 'Number of results (default: 50)', default: 50 },
                                        offset: { type: 'number', description: 'Offset for pagination (default: 0)', default: 0 },
                                        semanticTag: { type: 'string', description: 'Optional semantic tag filter' }
                                    },
                                    required: ['term']
                                }
                            },
                            {
                                name: 'get_concept',
                                description: 'Get detailed information about a specific SNOMED CT concept',
                                inputSchema: {
                                    type: 'object',
                                    properties: {
                                        conceptId: { type: 'string', description: 'SNOMED CT concept identifier' }
                                    },
                                    required: ['conceptId']
                                }
                            },
                            {
                                name: 'get_concept_descriptions',
                                description: 'Get all descriptions for a SNOMED CT concept',
                                inputSchema: {
                                    type: 'object',
                                    properties: {
                                        conceptId: { type: 'string', description: 'SNOMED CT concept identifier' }
                                    },
                                    required: ['conceptId']
                                }
                            },
                            {
                                name: 'get_concept_relationships',
                                description: 'Get relationships for a SNOMED CT concept',
                                inputSchema: {
                                    type: 'object',
                                    properties: {
                                        conceptId: { type: 'string', description: 'SNOMED CT concept identifier' },
                                        active: { type: 'boolean', description: 'Filter for active relationships only (default: true)', default: true }
                                    },
                                    required: ['conceptId']
                                }
                            },
                            {
                                name: 'get_concept_children',
                                description: 'Get child concepts of a SNOMED CT concept',
                                inputSchema: {
                                    type: 'object',
                                    properties: {
                                        conceptId: { type: 'string', description: 'SNOMED CT concept identifier' }
                                    },
                                    required: ['conceptId']
                                }
                            },
                            {
                                name: 'get_concept_parents',
                                description: 'Get parent concepts of a SNOMED CT concept',
                                inputSchema: {
                                    type: 'object',
                                    properties: {
                                        conceptId: { type: 'string', description: 'SNOMED CT concept identifier' }
                                    },
                                    required: ['conceptId']
                                }
                            },
                            {
                                name: 'search_by_ecl',
                                description: 'Search concepts using Expression Constraint Language (ECL)',
                                inputSchema: {
                                    type: 'object',
                                    properties: {
                                        ecl: { type: 'string', description: 'ECL expression (e.g., "< 404684003" for clinical findings)' },
                                        limit: { type: 'number', description: 'Number of results (default: 50)', default: 50 },
                                        offset: { type: 'number', description: 'Offset for pagination (default: 0)', default: 0 }
                                    },
                                    required: ['ecl']
                                }
                            }
                        ]
                    };
                    break;
                case 'tools/call':
                    const { name, arguments: args } = mcpRequest.params;
                    try {
                        let result;
                        switch (name) {
                            case 'search_concepts':
                                result = await snomedClient.searchConcepts(args.term, args.limit || 50, args.offset || 0, true, args.semanticTag);
                                break;
                            case 'get_concept':
                                result = await snomedClient.getConcept(args.conceptId);
                                break;
                            case 'get_concept_descriptions':
                                result = await snomedClient.getConceptDescriptions(args.conceptId);
                                break;
                            case 'get_concept_relationships':
                                result = await snomedClient.getConceptRelationships(args.conceptId, args.active !== false);
                                break;
                            case 'get_concept_children':
                                result = await snomedClient.getConceptChildren(args.conceptId);
                                break;
                            case 'get_concept_parents':
                                result = await snomedClient.getConceptParents(args.conceptId);
                                break;
                            case 'search_by_ecl':
                                result = await snomedClient.searchByEcl(args.ecl, args.limit || 50, args.offset || 0);
                                break;
                            default:
                                throw new Error(`Unknown tool: ${name}`);
                        }
                        response.result = {
                            content: [
                                {
                                    type: 'text',
                                    text: JSON.stringify(result, null, 2)
                                }
                            ]
                        };
                    }
                    catch (toolError) {
                        response.result = {
                            content: [
                                {
                                    type: 'text',
                                    text: `Error: ${toolError instanceof Error ? toolError.message : String(toolError)}`
                                }
                            ],
                            isError: true
                        };
                    }
                    break;
                default:
                    response.error = {
                        code: -32601,
                        message: `Method not found: ${mcpRequest.method}`
                    };
            }
            return new Response(JSON.stringify(response), {
                headers: {
                    'Content-Type': 'application/json',
                    ...corsHeaders
                }
            });
        }
        catch (error) {
            const errorResponse = {
                jsonrpc: '2.0',
                id: 'unknown',
                error: {
                    code: -32700,
                    message: 'Parse error',
                    data: error instanceof Error ? error.message : String(error)
                }
            };
            return new Response(JSON.stringify(errorResponse), {
                status: 400,
                headers: {
                    'Content-Type': 'application/json',
                    ...corsHeaders
                }
            });
        }
    }
};
//# sourceMappingURL=cloudflare-worker.js.map