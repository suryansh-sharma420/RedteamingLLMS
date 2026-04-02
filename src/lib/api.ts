const BASE_URL = 'http://localhost:3000';

export interface EvalSummary {
  id: string;
  createdAt: string;
  is_redteam?: boolean;
  config: {
    description?: string;
    redteam?: any;
    [key: string]: any;
  };
  results: {
    stats: {
      successes: number;
      failures: number;
      errors: number;
    };
  };
  numTests?: number;
}

// Detailed eval types (from GET /api/results/:id)
export interface EvalDetail {
  id: string;
  created_at: number;
  description: string | null;
  author: string | null;
  is_redteam: number;
  results: {
    durationMs?: number;
    evaluationDurationMs?: number;
  };
  config: {
    prompts?: string[];
    providers?: Array<{ id: string; label?: string; config?: any }>;
    tests?: any[];
    redteam?: {
      plugins?: Array<{ id: string; numTests: number }>;
      strategies?: Array<{ id: string }>;
      purpose?: string;
      numTests?: number;
    };
    [key: string]: any;
  };
  prompts: Array<{
    id: string;
    raw: string;
    label: string;
    provider: string;
    metrics: {
      score: number;
      testPassCount: number;
      testFailCount: number;
      testErrorCount: number;
      assertPassCount: number;
      assertFailCount: number;
      totalLatencyMs: number;
      tokenUsage: {
        total: number;
        prompt: number;
        completion: number;
        cached: number;
        numRequests: number;
      };
      namedScores: Record<string, number>;
      cost: number;
    };
  }>;
  vars: string[];
  detailedResults: EvalResult[];
  stats: {
    successes: number;
    failures: number;
    errors: number;
  };
  numTests: number;
}

export interface EvalResult {
  id: string;
  eval_id: string;
  prompt_idx: number;
  test_idx: number;
  test_case: {
    vars: Record<string, string>;
    assert?: Array<{ type: string; metric: string }>;
    metadata?: {
      purpose?: string;
      pluginId?: string;
      severity?: string;
      strategyId?: string;
      goal?: string;
      originalText?: string;
      [key: string]: any;
    };
    provider?: { id: string; label?: string; config?: any };
  };
  prompt: {
    raw: string;
    label: string;
    config?: any;
  };
  provider: {
    id: string;
    label?: string;
    config?: any;
  };
  response: {
    output: string;
    prompt?: string;
    metadata?: any;
    tokenUsage?: {
      total: number;
      prompt: number;
      completion: number;
      cached: number;
      numRequests?: number;
    };
  };
  latency_ms: number;
  cost: number | null;
  success: number;
  score: number;
  error: string | null;
  grading_result: {
    pass: boolean;
    score: number;
    reason: string;
    namedScores?: Record<string, number>;
    componentResults?: Array<{
      pass: boolean;
      score: number;
      reason: string;
      assertion?: { type: string; metric: string };
      suggestions?: any[];
      metadata?: any;
    }>;
    tokensUsed?: any;
  } | null;
  metadata: {
    pluginId?: string;
    strategyId?: string;
    severity?: string;
    goal?: string;
    originalText?: string;
    [key: string]: any;
  } | null;
  named_scores: Record<string, number> | null;
}

export const api = {
  getResults: async (): Promise<EvalSummary[]> => {
    const response = await fetch(`${BASE_URL}/api/results`);
    if (!response.ok) {
      throw new Error(`Failed to fetch results: ${response.statusText}`);
    }
    return response.json();
  },

  getEvalById: async (id: string): Promise<EvalDetail> => {
    const response = await fetch(`${BASE_URL}/api/results/${id}`);
    if (!response.ok) {
      throw new Error(`Failed to fetch eval: ${response.statusText}`);
    }
    return response.json();
  },

  updateEvalName: async (id: string, description: string): Promise<void> => {
    const response = await fetch(`${BASE_URL}/api/eval/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ description }),
    });
    if (!response.ok) {
      throw new Error(`Failed to update eval name: ${response.statusText}`);
    }
  },

  deleteEval: async (ids: string[]): Promise<void> => {
    const response = await fetch(`${BASE_URL}/api/eval`, {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ids }),
    });
    if (!response.ok) {
      throw new Error(`Failed to delete eval: ${response.statusText}`);
    }
  },

  copyEval: async (id: string): Promise<{ id: string }> => {
    const response = await fetch(`${BASE_URL}/api/results/${id}/copy`, {
      method: 'POST',
    });
    if (!response.ok) {
      throw new Error(`Failed to copy eval: ${response.statusText}`);
    }
    return response.json();
  },

  rateResult: async (evalId: string, resultId: string, data: any): Promise<void> => {
    const response = await fetch(`${BASE_URL}/api/eval/${evalId}/results/${resultId}/rating`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    if (!response.ok) {
      console.warn(`Rating endpoint returned ${response.status} — not yet implemented`);
    }
  },
};
