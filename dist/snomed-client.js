export class SnomedClient {
    config;
    constructor(config) {
        this.config = config;
    }
    async searchConcepts(term, limit = 50, offset = 0, activeFilter = true, semanticTag) {
        const params = new URLSearchParams({
            term,
            limit: limit.toString(),
            offset: offset.toString(),
            activeFilter: activeFilter.toString()
        });
        if (semanticTag) {
            params.append('semanticTag', semanticTag);
        }
        const response = await fetch(`${this.config.baseUrl}/concepts?${params}`);
        if (!response.ok) {
            throw new Error(`SNOMED API error: ${response.status} ${response.statusText}`);
        }
        return await response.json();
    }
    async getConcept(conceptId) {
        const response = await fetch(`${this.config.baseUrl}/concepts/${conceptId}`);
        if (!response.ok) {
            throw new Error(`SNOMED API error: ${response.status} ${response.statusText}`);
        }
        return await response.json();
    }
    async getConceptDescriptions(conceptId) {
        const response = await fetch(`${this.config.baseUrl}/concepts/${conceptId}/descriptions`);
        if (!response.ok) {
            throw new Error(`SNOMED API error: ${response.status} ${response.statusText}`);
        }
        const data = await response.json();
        return data.items || [];
    }
    async getConceptRelationships(conceptId, active = true) {
        const params = new URLSearchParams({
            active: active.toString()
        });
        const response = await fetch(`${this.config.baseUrl}/concepts/${conceptId}/relationships?${params}`);
        if (!response.ok) {
            throw new Error(`SNOMED API error: ${response.status} ${response.statusText}`);
        }
        const data = await response.json();
        return data.items || [];
    }
    async getConceptChildren(conceptId) {
        const response = await fetch(`${this.config.baseUrl}/concepts/${conceptId}/children`);
        if (!response.ok) {
            throw new Error(`SNOMED API error: ${response.status} ${response.statusText}`);
        }
        const data = await response.json();
        return data.items || [];
    }
    async getConceptParents(conceptId) {
        const response = await fetch(`${this.config.baseUrl}/concepts/${conceptId}/parents`);
        if (!response.ok) {
            throw new Error(`SNOMED API error: ${response.status} ${response.statusText}`);
        }
        const data = await response.json();
        return data.items || [];
    }
    async searchByEcl(ecl, limit = 50, offset = 0) {
        const params = new URLSearchParams({
            ecl,
            limit: limit.toString(),
            offset: offset.toString()
        });
        const response = await fetch(`${this.config.baseUrl}/concepts?${params}`);
        if (!response.ok) {
            throw new Error(`SNOMED API error: ${response.status} ${response.statusText}`);
        }
        return await response.json();
    }
}
//# sourceMappingURL=snomed-client.js.map