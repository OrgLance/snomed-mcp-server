import { SnomedConcept, SnomedDescription, SnomedRelationship, SearchResponse, SnomedApiConfig, SnomedBranch } from './types.js';
export declare class SnomedClient {
    private config;
    private currentBaseUrl;
    private currentFhirBaseUrl;
    private usingFallback;
    private currentBranch;
    private serverBaseUrl;
    private fallbackServerBaseUrl;
    private fallbackTestedAndFailed;
    constructor(config: SnomedApiConfig);
    private testFallbackConnectivity;
    private makeRequest;
    private validateJsonResponse;
    private switchToFallback;
    private revertToPrimary;
    getCurrentServerInfo(): {
        baseUrl: string;
        fhirBaseUrl: string;
        usingFallback: boolean;
        currentBranch: string;
    };
    getBranches(): Promise<SnomedBranch[]>;
    switchBranch(branchPath: string): Promise<void>;
    testConnection(): Promise<{
        success: boolean;
        details: any;
    }>;
    searchConcepts(term: string, limit?: number, offset?: number, activeFilter?: boolean, semanticTag?: string): Promise<SearchResponse>;
    getConcept(conceptId: string): Promise<SnomedConcept>;
    getConceptDescriptions(conceptId: string): Promise<SnomedDescription[]>;
    getConceptRelationships(conceptId: string, active?: boolean): Promise<SnomedRelationship[]>;
    getConceptChildren(conceptId: string): Promise<SnomedConcept[]>;
    getConceptParents(conceptId: string): Promise<SnomedConcept[]>;
    searchByEcl(ecl: string, limit?: number, offset?: number): Promise<SearchResponse>;
}
