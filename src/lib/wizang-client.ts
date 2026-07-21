
export interface EnrichOptions {
  domain_hint?: 'general' | 'weather' | 'finance';
  max_results?: number;
}

export interface EnrichResponse {
  id: string;
  answer: string;
  sources: Array<{
    title: string;
    url: string;
    snippet: string;
  }>;
  intent: {
    type: string;
    keywords: string[];
  };
  meta: {
    latency_ms: number;
    api_source: string;
    cache_hit: boolean;
  };
}

export class WizangClient {
  private baseUrl: string;
  private apiKey?: string;
  private supabaseUrl?: string;
  private supabaseKey?: string;

  constructor(config: { 
    baseUrl?: string;
    apiKey?: string;
    supabaseUrl?: string;
    supabaseKey?: string;
  }) {
    this.baseUrl = config.baseUrl || 'https://your-project-ref.supabase.co/functions/v1';
    this.apiKey = config.apiKey;
    this.supabaseUrl = config.supabaseUrl;
    this.supabaseKey = config.supabaseKey;
  }

  /**
   * Enrich a user query with live data.
   * @param query The user's natural language query
   * @param options Optional configuration
   */
  async enrich(query: string, options?: EnrichOptions): Promise<EnrichResponse> {
    const endpoint = `${this.baseUrl}/live-answer`;
    
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
    };

    if (this.apiKey) {
      headers['Authorization'] = `Bearer ${this.apiKey}`;
    } else if (this.supabaseKey) {
      headers['Authorization'] = `Bearer ${this.supabaseKey}`;
    }

    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers,
        body: JSON.stringify({ 
          query,
          ...options 
        }),
      });

      if (!response.ok) {
        const error = await response.json().catch(() => ({ message: 'Unknown error' }));
        throw new Error(`Wizang API Error: ${error.message || response.statusText}`);
      }

      return await response.json();
    } catch (error) {
      console.error('Wizang Enrich Error:', error);
      throw error;
    }
  }
}
