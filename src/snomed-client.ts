import { SnomedConcept, SnomedDescription, SnomedRelationship, SearchResponse, SnomedApiConfig, SnomedBranch } from './types.js';

export class SnomedClient {
  private config: SnomedApiConfig;
  private currentBaseUrl: string;
  private currentFhirBaseUrl: string;
  private usingFallback: boolean = false;
  private currentBranch: string = 'MAIN';
  private serverBaseUrl: string;
  private fallbackServerBaseUrl: string | null = null;
  private fallbackTestedAndFailed: boolean = false;

  constructor(config: SnomedApiConfig) {
    this.config = config;
    this.currentBaseUrl = config.baseUrl;
    this.currentFhirBaseUrl = config.fhirBaseUrl;
    // Extract server base URL without branch
    this.serverBaseUrl = config.baseUrl.replace(/\/[A-Z][A-Z\/\-0-9]*$/, '');
    // Extract fallback server base URL if configured
    if (config.fallbackBaseUrl) {
      this.fallbackServerBaseUrl = config.fallbackBaseUrl.replace(/\/[A-Z][A-Z\/\-0-9]*$/, '');
    }
  }

  private async testFallbackConnectivity(): Promise<boolean> {
    if (!this.config.fallbackBaseUrl || this.fallbackTestedAndFailed) {
      return false;
    }

    try {
      const response = await fetch(this.fallbackServerBaseUrl!, {
        signal: AbortSignal.timeout(3000), // Quick 3 second timeout for connectivity test
        headers: {
          'Accept': 'application/json',
          'Accept-Language': 'en-US,en;q=0.9'
        }
      });
      return response.ok || response.status < 500;
    } catch (error) {
      console.warn(`Fallback server connectivity test failed: ${error}`);
      this.fallbackTestedAndFailed = true;
      return false;
    }
  }

  private async makeRequest(url: string): Promise<Response> {
    try {
      const response = await fetch(url, {
        signal: AbortSignal.timeout(10000), // 10 second timeout
        headers: {
          'Accept': 'application/json',
          'Accept-Language': 'en-US,en;q=0.9'
        }
      });

      // Check if response is valid JSON before processing
      await this.validateJsonResponse(response.clone(), url);

      // Handle non-OK responses with proper error messages
      if (!response.ok) {
        const errorText = await response.clone().text();
        let errorMessage = `HTTP ${response.status}: ${response.statusText}`;

        try {
          const errorData = JSON.parse(errorText);
          if (errorData.message) {
            errorMessage = `${errorMessage} - ${errorData.message}`;
          } else if (errorData.error) {
            errorMessage = `${errorMessage} - ${errorData.error}`;
          }
        } catch {
          // If error response is not JSON, include the raw text (truncated)
          if (errorText.length > 0) {
            errorMessage = `${errorMessage} - ${errorText.substring(0, 200)}...`;
          }
        }

        if (response.status >= 500) {
          throw new Error(`Server error: ${errorMessage}`);
        } else {
          throw new Error(`Client error: ${errorMessage}`);
        }
      }

      return response;
    } catch (error) {
      // If primary server fails and we haven't tried fallback yet
      if (!this.usingFallback && this.config.fallbackBaseUrl) {
        // Test fallback connectivity before switching
        const fallbackAvailable = await this.testFallbackConnectivity();

        if (!fallbackAvailable) {
          console.warn(`Primary server failed and fallback is unreachable. Sticking with primary. Error: ${error}`);
          throw error;
        }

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

        try {
          const response = await fetch(fallbackUrl, {
            signal: AbortSignal.timeout(10000),
            headers: {
              'Accept': 'application/json',
              'Accept-Language': 'en-US,en;q=0.9'
            }
          });

          // Validate fallback response as well
          await this.validateJsonResponse(response.clone(), fallbackUrl);

          if (!response.ok) {
            throw new Error(`Fallback server error: ${response.status} ${response.statusText}`);
          }

          return response;
        } catch (fallbackError) {
          // Fallback also failed, revert to primary and throw original error
          console.warn(`Fallback request also failed: ${fallbackError}. Reverting to primary.`);
          this.revertToPrimary();
          throw error;
        }
      }

      throw error;
    }
  }

  private async validateJsonResponse(response: Response, url: string): Promise<void> {
    const contentType = response.headers.get('content-type');

    // Check if content type indicates JSON
    if (!contentType || !contentType.includes('application/json')) {
      // Try to read a small portion of the response to check if it's HTML
      const text = await response.text();

      if (text.trim().toLowerCase().startsWith('<!doctype html') ||
          text.trim().toLowerCase().startsWith('<html')) {
        throw new Error(`Server returned HTML instead of JSON for ${url}. This might indicate a proxy error, redirect, or server misconfiguration. Response content type: ${contentType || 'unknown'}`);
      }

      if (text.trim() === '') {
        throw new Error(`Server returned empty response for ${url}. Content type: ${contentType || 'unknown'}`);
      }

      // If it's not HTML but also not JSON, provide a more informative error
      throw new Error(`Server returned unexpected content type for ${url}. Expected: application/json, Got: ${contentType || 'unknown'}. Response preview: ${text.substring(0, 200)}...`);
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

  private revertToPrimary(): void {
    this.currentBaseUrl = `${this.serverBaseUrl}/${this.currentBranch}`;
    this.currentFhirBaseUrl = this.config.fhirBaseUrl;
    this.usingFallback = false;
    console.log(`Reverted to primary server: ${this.currentBaseUrl}`);
  }

  public getCurrentServerInfo(): { baseUrl: string; fhirBaseUrl: string; usingFallback: boolean; currentBranch: string } {
    return {
      baseUrl: this.currentBaseUrl,
      fhirBaseUrl: this.currentFhirBaseUrl,
      usingFallback: this.usingFallback,
      currentBranch: this.currentBranch
    };
  }

  async getBranches(): Promise<SnomedBranch[]> {
    const response = await this.makeRequest(`${this.serverBaseUrl}/branches`);
    return await response.json() as SnomedBranch[];
  }

  async switchBranch(branchPath: string): Promise<void> {
    // Validate branch exists first
    const branches = await this.getBranches();
    const targetBranch = branches.find(branch => branch.path === branchPath);

    if (!targetBranch) {
      throw new Error(`Branch '${branchPath}' not found`);
    }

    if (!targetBranch.containsContent) {
      throw new Error(`Branch '${branchPath}' does not contain content`);
    }

    this.currentBranch = branchPath;
    this.currentBaseUrl = `${this.serverBaseUrl}/${branchPath}`;

    // Reset fallback status when switching branches
    this.usingFallback = false;
  }

  async testConnection(): Promise<{ success: boolean; details: any }> {
    const results: any[] = [];

    // Helper function to test a URL
    const testUrl = async (name: string, url: string): Promise<any> => {
      try {
        const startTime = Date.now();
        const response = await fetch(url, {
          signal: AbortSignal.timeout(5000),
          headers: {
            'Accept': 'application/json',
            'Accept-Language': 'en-US,en;q=0.9'
          }
        });

        const responseTime = Date.now() - startTime;
        const contentType = response.headers.get('content-type');

        let responsePreview = '';
        try {
          const text = await response.clone().text();
          responsePreview = text.substring(0, 100);
        } catch {
          responsePreview = 'Unable to read response';
        }

        return {
          name,
          url,
          success: response.ok,
          status: response.status,
          statusText: response.statusText,
          contentType,
          responseTime,
          responsePreview
        };
      } catch (error) {
        return {
          name,
          url,
          success: false,
          error: error instanceof Error ? error.message : String(error)
        };
      }
    };

    // Test primary server
    results.push(await testUrl('Primary Server Base', this.serverBaseUrl));
    results.push(await testUrl('Primary Branches Endpoint', `${this.serverBaseUrl}/branches`));
    results.push(await testUrl('Primary Concept Search', `${this.serverBaseUrl}/${this.currentBranch}/concepts?term=test&limit=1`));

    // Test fallback server if configured
    if (this.fallbackServerBaseUrl) {
      results.push(await testUrl('Fallback Server Base', this.fallbackServerBaseUrl));
      if (this.config.fallbackBaseUrl) {
        results.push(await testUrl('Fallback Concept Search', `${this.config.fallbackBaseUrl}/concepts?term=test&limit=1`));
      }
    }

    // Determine overall success based on primary server tests
    const primaryTests = results.filter(r => r.name.startsWith('Primary'));
    const fallbackTests = results.filter(r => r.name.startsWith('Fallback'));

    const primarySuccess = primaryTests.every(r => r.success);
    const fallbackSuccess = fallbackTests.length > 0 ? fallbackTests.every(r => r.success) : null;

    // Determine effective status
    let status: string;
    if (primarySuccess) {
      status = 'Primary server operational';
    } else if (fallbackSuccess) {
      status = 'Primary server down, fallback available';
    } else if (fallbackSuccess === null) {
      status = 'Primary server down, no fallback configured';
    } else {
      status = 'Both primary and fallback servers unreachable';
    }

    return {
      success: primarySuccess || (fallbackSuccess === true),
      details: {
        timestamp: new Date().toISOString(),
        status,
        currentBranch: this.currentBranch,
        usingFallback: this.usingFallback,
        primaryServer: {
          baseUrl: this.serverBaseUrl,
          operational: primarySuccess
        },
        fallbackServer: this.fallbackServerBaseUrl ? {
          baseUrl: this.fallbackServerBaseUrl,
          operational: fallbackSuccess,
          testedAndFailed: this.fallbackTestedAndFailed
        } : null,
        tests: results
      }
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