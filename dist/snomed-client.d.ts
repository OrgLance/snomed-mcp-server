import { SnomedConcept, SnomedDescription, SnomedRelationship, SearchResponse, SnomedApiConfig } from './types.js';
export declare class SnomedClient {
    private config;
    private currentBaseUrl;
    private currentFhirBaseUrl;
    private usingFallback;
    constructor(config: SnomedApiConfig);
    private makeRequest;
    private switchToFallback;
    getCurrentServerInfo(): {
        baseUrl: string;
        fhirBaseUrl: string;
        usingFallback: boolean;
    };
    searchConcepts(term: string, limit?: number, offset?: number, activeFilter?: boolean, semanticTag?: string): Promise<SearchResponse>;
    getConcept(conceptId: string): Promise<SnomedConcept>;
    getConceptDescriptions(conceptId: string): Promise<SnomedDescription[]>;
    getConceptRelationships(conceptId: string, active?: boolean): Promise<SnomedRelationship[]>;
    getConceptChildren(conceptId: string): Promise<SnomedConcept[]>;
    getConceptParents(conceptId: string): Promise<SnomedConcept[]>;
    searchByEcl(ecl: string, limit?: number, offset?: number): Promise<SearchResponse>;
}
