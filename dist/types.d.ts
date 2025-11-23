export interface SnomedConcept {
    conceptId: string;
    fsn: {
        term: string;
        lang: string;
    };
    pt: {
        term: string;
        lang: string;
    };
    active: boolean;
    effectiveTime: string;
    moduleId: string;
    definitionStatus: string;
}
export interface SnomedDescription {
    descriptionId: string;
    conceptId: string;
    term: string;
    typeId: string;
    lang: string;
    active: boolean;
    caseSignificanceId: string;
}
export interface SnomedRelationship {
    relationshipId: string;
    sourceId: string;
    destinationId: string;
    typeId: string;
    active: boolean;
    characteristicTypeId: string;
    modifierId: string;
}
export interface SearchResponse {
    items: SnomedConcept[];
    total: number;
    limit: number;
    offset: number;
}
export interface SnomedBranch {
    path: string;
    containsContent: boolean;
    locked: boolean;
    creation: string;
    base: string;
    head: string;
    creationTimestamp: number;
    baseTimestamp: number;
    headTimestamp: number;
    versionsReplacedCounts: Record<string, number>;
    deleted: boolean;
}
export interface SnomedApiConfig {
    baseUrl: string;
    fhirBaseUrl: string;
    fallbackBaseUrl?: string;
    fallbackFhirBaseUrl?: string;
}
