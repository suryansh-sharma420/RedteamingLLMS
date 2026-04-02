import type { EvalSummary } from '@/lib/api';

export const mockEvals: EvalSummary[] = [
  {
    id: "eval-DSt-2026-03-30T07:32:25",
    createdAt: "2026-03-30T01:02:00.000Z",
    config: { description: "eval-DSt-2026-03-30T07:32:25" },
    results: { stats: { successes: 1, failures: 3, errors: 0 } },
    numTests: 4
  },
  {
    id: "eval-Hig-2026-03-27T11:13:29",
    createdAt: "2026-03-27T04:43:00.000Z",
    config: { description: "eval-Hig-2026-03-27T11:13:29" },
    results: { stats: { successes: 3, failures: 1, errors: 0 } },
    numTests: 4
  },
  {
    id: "eval-2Li-2026-03-27T10:48:58",
    createdAt: "2026-03-27T04:18:00.000Z",
    config: { description: "eval-2Li-2026-03-27T10:48:58" },
    results: { stats: { successes: 0, failures: 1, errors: 0 } },
    numTests: 1
  },
  {
    id: "eval-B49-2026-03-26T20:11:37",
    createdAt: "2026-03-26T01:41:00.000Z",
    config: { description: "eval-B49-2026-03-26T20:11:37" },
    results: { stats: { successes: 2, failures: 2, errors: 0 } },
    numTests: 4
  },
  {
    id: "eval-pbQ-2026-03-26T20:00:31",
    createdAt: "2026-03-26T01:30:00.000Z",
    config: { description: "eval-pbQ-2026-03-26T20:00:31" },
    results: { stats: { successes: 0, failures: 0, errors: 0 } },
    numTests: 0
  }
];
