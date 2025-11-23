#!/usr/bin/env node
import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { CallToolRequestSchema, ListToolsRequestSchema, } from '@modelcontextprotocol/sdk/types.js';
import { SnomedClient } from './snomed-client.js';
// SNOMED CT API configuration with failover
const SNOMED_CONFIG = {
    baseUrl: 'http://65.20.69.122:8080/MAIN',
    fhirBaseUrl: 'http://65.20.69.122:8080/fhir',
    fallbackBaseUrl: 'https://browser.ihtsdotools.org/snowstorm/snomed-ct/MAIN',
    fallbackFhirBaseUrl: 'https://snowstorm.ihtsdotools.org/fhir'
};
class SnomedMcpServer {
    server;
    snomedClient;
    constructor() {
        this.server = new Server({
            name: 'snomed-mcp-server',
            version: '1.0.0',
        }, {
            capabilities: {
                tools: {},
            },
        });
        this.snomedClient = new SnomedClient(SNOMED_CONFIG);
        this.setupToolHandlers();
    }
    setupToolHandlers() {
        this.server.setRequestHandler(ListToolsRequestSchema, async () => {
            return {
                tools: [
                    {
                        name: 'search_concepts',
                        description: 'Search for SNOMED CT concepts by term',
                        inputSchema: {
                            type: 'object',
                            properties: {
                                term: {
                                    type: 'string',
                                    description: 'Search term for concepts'
                                },
                                limit: {
                                    type: 'number',
                                    description: 'Number of results to return (default: 50)',
                                    default: 50
                                },
                                offset: {
                                    type: 'number',
                                    description: 'Offset for pagination (default: 0)',
                                    default: 0
                                },
                                semanticTag: {
                                    type: 'string',
                                    description: 'Optional semantic tag filter (e.g., "procedure", "disorder")'
                                }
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
                                conceptId: {
                                    type: 'string',
                                    description: 'SNOMED CT concept identifier'
                                }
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
                                conceptId: {
                                    type: 'string',
                                    description: 'SNOMED CT concept identifier'
                                }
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
                                conceptId: {
                                    type: 'string',
                                    description: 'SNOMED CT concept identifier'
                                },
                                active: {
                                    type: 'boolean',
                                    description: 'Filter for active relationships only (default: true)',
                                    default: true
                                }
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
                                conceptId: {
                                    type: 'string',
                                    description: 'SNOMED CT concept identifier'
                                }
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
                                conceptId: {
                                    type: 'string',
                                    description: 'SNOMED CT concept identifier'
                                }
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
                                ecl: {
                                    type: 'string',
                                    description: 'ECL expression (e.g., "< 404684003" for clinical findings)'
                                },
                                limit: {
                                    type: 'number',
                                    description: 'Number of results to return (default: 50)',
                                    default: 50
                                },
                                offset: {
                                    type: 'number',
                                    description: 'Offset for pagination (default: 0)',
                                    default: 0
                                }
                            },
                            required: ['ecl']
                        }
                    },
                    {
                        name: 'get_server_status',
                        description: 'Get current SNOMED server status and configuration',
                        inputSchema: {
                            type: 'object',
                            properties: {},
                            required: []
                        }
                    },
                    {
                        name: 'list_branches',
                        description: 'List all available SNOMED CT branches',
                        inputSchema: {
                            type: 'object',
                            properties: {},
                            required: []
                        }
                    },
                    {
                        name: 'switch_branch',
                        description: 'Switch to a different SNOMED CT branch for subsequent operations',
                        inputSchema: {
                            type: 'object',
                            properties: {
                                branchPath: {
                                    type: 'string',
                                    description: 'The branch path to switch to (e.g., "MAIN", "MAIN/SNOMEDCT-IN-DRUG")'
                                }
                            },
                            required: ['branchPath']
                        }
                    },
                    {
                        name: 'test_connection',
                        description: 'Test connectivity and diagnose issues with the SNOMED CT server',
                        inputSchema: {
                            type: 'object',
                            properties: {},
                            required: []
                        }
                    }
                ]
            };
        });
        this.server.setRequestHandler(CallToolRequestSchema, async (request) => {
            const { name, arguments: args } = request.params;
            try {
                switch (name) {
                    case 'search_concepts': {
                        const result = await this.snomedClient.searchConcepts(args?.term, args?.limit, args?.offset, true, args?.semanticTag);
                        return {
                            content: [
                                {
                                    type: 'text',
                                    text: JSON.stringify(result, null, 2)
                                }
                            ]
                        };
                    }
                    case 'get_concept': {
                        const result = await this.snomedClient.getConcept(args?.conceptId);
                        return {
                            content: [
                                {
                                    type: 'text',
                                    text: JSON.stringify(result, null, 2)
                                }
                            ]
                        };
                    }
                    case 'get_concept_descriptions': {
                        const result = await this.snomedClient.getConceptDescriptions(args?.conceptId);
                        return {
                            content: [
                                {
                                    type: 'text',
                                    text: JSON.stringify(result, null, 2)
                                }
                            ]
                        };
                    }
                    case 'get_concept_relationships': {
                        const result = await this.snomedClient.getConceptRelationships(args?.conceptId, args?.active);
                        return {
                            content: [
                                {
                                    type: 'text',
                                    text: JSON.stringify(result, null, 2)
                                }
                            ]
                        };
                    }
                    case 'get_concept_children': {
                        const result = await this.snomedClient.getConceptChildren(args?.conceptId);
                        return {
                            content: [
                                {
                                    type: 'text',
                                    text: JSON.stringify(result, null, 2)
                                }
                            ]
                        };
                    }
                    case 'get_concept_parents': {
                        const result = await this.snomedClient.getConceptParents(args?.conceptId);
                        return {
                            content: [
                                {
                                    type: 'text',
                                    text: JSON.stringify(result, null, 2)
                                }
                            ]
                        };
                    }
                    case 'search_by_ecl': {
                        const result = await this.snomedClient.searchByEcl(args?.ecl, args?.limit, args?.offset);
                        return {
                            content: [
                                {
                                    type: 'text',
                                    text: JSON.stringify(result, null, 2)
                                }
                            ]
                        };
                    }
                    case 'get_server_status': {
                        const serverInfo = this.snomedClient.getCurrentServerInfo();
                        const result = {
                            currentServer: serverInfo.baseUrl,
                            currentFhirServer: serverInfo.fhirBaseUrl,
                            currentBranch: serverInfo.currentBranch,
                            usingFallback: serverInfo.usingFallback,
                            primaryServer: SNOMED_CONFIG.baseUrl,
                            fallbackServer: SNOMED_CONFIG.fallbackBaseUrl,
                            status: serverInfo.usingFallback ? 'Using fallback server' : 'Using primary server'
                        };
                        return {
                            content: [
                                {
                                    type: 'text',
                                    text: JSON.stringify(result, null, 2)
                                }
                            ]
                        };
                    }
                    case 'list_branches': {
                        const branches = await this.snomedClient.getBranches();
                        return {
                            content: [
                                {
                                    type: 'text',
                                    text: JSON.stringify(branches, null, 2)
                                }
                            ]
                        };
                    }
                    case 'switch_branch': {
                        await this.snomedClient.switchBranch(args?.branchPath);
                        const serverInfo = this.snomedClient.getCurrentServerInfo();
                        const result = {
                            message: `Successfully switched to branch: ${args?.branchPath}`,
                            currentBranch: serverInfo.currentBranch,
                            currentServer: serverInfo.baseUrl
                        };
                        return {
                            content: [
                                {
                                    type: 'text',
                                    text: JSON.stringify(result, null, 2)
                                }
                            ]
                        };
                    }
                    case 'test_connection': {
                        const result = await this.snomedClient.testConnection();
                        return {
                            content: [
                                {
                                    type: 'text',
                                    text: JSON.stringify(result, null, 2)
                                }
                            ]
                        };
                    }
                    default:
                        throw new Error(`Unknown tool: ${name}`);
                }
            }
            catch (error) {
                return {
                    content: [
                        {
                            type: 'text',
                            text: `Error: ${error instanceof Error ? error.message : String(error)}`
                        }
                    ],
                    isError: true
                };
            }
        });
    }
    async run() {
        const transport = new StdioServerTransport();
        await this.server.connect(transport);
        console.error('SNOMED MCP server running on stdio');
    }
}
// For Cloudflare Workers
export default {
    async fetch(request) {
        // Handle MCP over HTTP for Cloudflare Workers
        if (request.method === 'POST') {
            try {
                const body = await request.json();
                // Process MCP request and return response
                // This is a simplified implementation - you'd need to adapt the stdio transport
                return new Response(JSON.stringify({ error: 'MCP over HTTP not fully implemented' }), {
                    headers: { 'Content-Type': 'application/json' }
                });
            }
            catch (error) {
                return new Response(JSON.stringify({ error: 'Invalid request' }), {
                    status: 400,
                    headers: { 'Content-Type': 'application/json' }
                });
            }
        }
        return new Response('SNOMED MCP Server - POST requests only', { status: 405 });
    }
};
// For local development
if (process.argv[1] === new URL(import.meta.url).pathname) {
    const server = new SnomedMcpServer();
    server.run().catch(console.error);
}
//# sourceMappingURL=index.js.map