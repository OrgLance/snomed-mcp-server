import { SnomedConcept, SnomedDescription, SnomedRelationship, SearchResponse, SnomedApiConfig } from './types.js';

export class SnomedClient {
  private config: SnomedApiConfig;

  constructor(config: SnomedApiConfig) {
    this.config = config;
  }

  async searchConcepts(
    term: string,
    limit: number = 50,
    offset: number = 0,
    activeFilter: boolean = true,
    semanticTag?: string
  ): Promise<SearchResponse> {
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

    return await response.json() as SearchResponse;
  }

  async getConcept(conceptId: string): Promise<SnomedConcept> {
    const response = await fetch(`${this.config.baseUrl}/concepts/${conceptId}`);

    if (!response.ok) {
      throw new Error(`SNOMED API error: ${response.status} ${response.statusText}`);
    }

    return await response.json() as SnomedConcept;
  }

  async getConceptDescriptions(conceptId: string): Promise<SnomedDescription[]> {
    const response = await fetch(`${this.config.baseUrl}/concepts/${conceptId}/descriptions`);

    if (!response.ok) {
      throw new Error(`SNOMED API error: ${response.status} ${response.statusText}`);
    }

    const data = await response.json() as { items?: SnomedDescription[] };
    return data.items || [];
  }

  async getConceptRelationships(
    conceptId: string,
    active: boolean = true
  ): Promise<SnomedRelationship[]> {
    const params = new URLSearchParams({
      active: active.toString()
    });

    const response = await fetch(`${this.config.baseUrl}/concepts/${conceptId}/relationships?${params}`);

    if (!response.ok) {
      throw new Error(`SNOMED API error: ${response.status} ${response.statusText}`);
    }

    const data = await response.json() as { items?: SnomedRelationship[] };
    return data.items || [];
  }

  async getConceptChildren(conceptId: string): Promise<SnomedConcept[]> {
    const response = await fetch(`${this.config.baseUrl}/concepts/${conceptId}/children`);

    if (!response.ok) {
      throw new Error(`SNOMED API error: ${response.status} ${response.statusText}`);
    }

    const data = await response.json() as { items?: SnomedConcept[] };
    return data.items || [];
  }

  async getConceptParents(conceptId: string): Promise<SnomedConcept[]> {
    const response = await fetch(`${this.config.baseUrl}/concepts/${conceptId}/parents`);

    if (!response.ok) {
      throw new Error(`SNOMED API error: ${response.status} ${response.statusText}`);
    }

    const data = await response.json() as { items?: SnomedConcept[] };
    return data.items || [];
  }

  async searchByEcl(
    ecl: string,
    limit: number = 50,
    offset: number = 0
  ): Promise<SearchResponse> {
    const params = new URLSearchParams({
      ecl,
      limit: limit.toString(),
      offset: offset.toString()
    });

    const response = await fetch(`${this.config.baseUrl}/concepts?${params}`);

    if (!response.ok) {
      throw new Error(`SNOMED API error: ${response.status} ${response.statusText}`);
    }

    return await response.json() as SearchResponse;
  }
}