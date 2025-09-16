import { SnomedConcept, SnomedDescription, SnomedRelationship, SearchResponse, SnomedApiConfig } from './types.js';

export class SnomedClient {
  private config: SnomedApiConfig;
  private currentBaseUrl: string;
  private currentFhirBaseUrl: string;
  private usingFallback: boolean = false;

  constructor(config: SnomedApiConfig) {
    this.config = config;
    this.currentBaseUrl = config.baseUrl;
    this.currentFhirBaseUrl = config.fhirBaseUrl;
  }

  private async makeRequest(url: string): Promise<Response> {
    try {
      const response = await fetch(url, {
        signal: AbortSignal.timeout(10000), // 10 second timeout
        headers: {
          'Accept-Language': 'en-US,en;q=0.9'
        }
      });

      if (!response.ok && response.status >= 500) {
        throw new Error(`Server error: ${response.status}`);
      }

      return response;
    } catch (error) {
      // If primary server fails and we haven't tried fallback yet
      if (!this.usingFallback && this.config.fallbackBaseUrl) {
        console.warn(`Primary server failed, switching to fallback: ${error}`);
        this.switchToFallback();

        // Retry with fallback URL, adjusting for API differences
        let fallbackUrl = url.replace(this.config.baseUrl, this.currentBaseUrl);

        // Remove activeFilter parameter for fallback server as it may not support it
        if (fallbackUrl.includes('activeFilter=')) {
          const urlObj = new URL(fallbackUrl);
          urlObj.searchParams.delete('activeFilter');
          fallbackUrl = urlObj.toString();
        }

        const response = await fetch(fallbackUrl, {
          signal: AbortSignal.timeout(10000),
          headers: {
            'Accept-Language': 'en-US,en;q=0.9'
          }
        });

        if (!response.ok) {
          throw new Error(`Fallback server error: ${response.status} ${response.statusText}`);
        }

        return response;
      }

      throw error;
    }
  }

  private switchToFallback(): void {
    if (this.config.fallbackBaseUrl) {
      this.currentBaseUrl = this.config.fallbackBaseUrl;
      this.currentFhirBaseUrl = this.config.fallbackFhirBaseUrl || this.config.fallbackBaseUrl;
      this.usingFallback = true;
      console.log(`Switched to fallback server: ${this.currentBaseUrl}`);
    }
  }

  public getCurrentServerInfo(): { baseUrl: string; fhirBaseUrl: string; usingFallback: boolean } {
    return {
      baseUrl: this.currentBaseUrl,
      fhirBaseUrl: this.currentFhirBaseUrl,
      usingFallback: this.usingFallback
    };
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

    const response = await this.makeRequest(`${this.currentBaseUrl}/concepts?${params}`);

    return await response.json() as SearchResponse;
  }

  async getConcept(conceptId: string): Promise<SnomedConcept> {
    const response = await this.makeRequest(`${this.currentBaseUrl}/concepts/${conceptId}`);

    return await response.json() as SnomedConcept;
  }

  async getConceptDescriptions(conceptId: string): Promise<SnomedDescription[]> {
    const response = await this.makeRequest(`${this.currentBaseUrl}/concepts/${conceptId}/descriptions`);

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

    const response = await this.makeRequest(`${this.currentBaseUrl}/concepts/${conceptId}/relationships?${params}`);

    const data = await response.json() as { items?: SnomedRelationship[] };
    return data.items || [];
  }

  async getConceptChildren(conceptId: string): Promise<SnomedConcept[]> {
    const response = await this.makeRequest(`${this.currentBaseUrl}/concepts/${conceptId}/children`);

    const data = await response.json() as { items?: SnomedConcept[] };
    return data.items || [];
  }

  async getConceptParents(conceptId: string): Promise<SnomedConcept[]> {
    const response = await this.makeRequest(`${this.currentBaseUrl}/concepts/${conceptId}/parents`);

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

    const response = await this.makeRequest(`${this.currentBaseUrl}/concepts?${params}`);

    return await response.json() as SearchResponse;
  }
}