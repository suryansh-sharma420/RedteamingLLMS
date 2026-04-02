import { DatabaseSync } from 'node:sqlite';
import path from 'node:path';
import fs from 'node:fs';

const DB_PATH = process.env.PROMPTFOO_DB_PATH || path.join(
  process.env.USERPROFILE || process.env.HOME || '',
  '.promptfoo',
  'promptfoo.db'
);

function tryParseJSON(val: any): any {
  if (val === null || val === undefined) return val;
  if (typeof val !== 'string') return val;
  try {
    return JSON.parse(val);
  } catch {
    return val;
  }
}

const JSON_COLUMNS_EVAL = ['results', 'config', 'prompts', 'vars', 'runtime_options'];
const JSON_COLUMNS_RESULT = ['test_case', 'prompt', 'provider', 'response', 'grading_result', 'metadata', 'named_scores'];

class PromptfooService {
  private db: DatabaseSync | null = null;

  constructor() {
    this.connect();
  }

  private connect() {
    try {
      if (!fs.existsSync(DB_PATH)) {
        console.warn(`Database not found at ${DB_PATH}. Using mock or empty results.`);
        return;
      }
      this.db = new DatabaseSync(DB_PATH);
      console.log(`Connected to promptfoo database at ${DB_PATH}`);
    } catch (err) {
      console.error('Failed to connect to promptfoo database:', err);
    }
  }

  getResults() {
    if (!this.db) return [];
    try {
      const sql = `
        SELECT 
          e.id, 
          e.created_at, 
          e.description, 
          e.is_redteam,
          e.config,
          COUNT(er.id) as num_tests,
          SUM(CASE WHEN er.success = 1 THEN 1 ELSE 0 END) as successes,
          SUM(CASE 
            WHEN er.success = 0 AND (er.error IS NULL OR er.error = '' OR er.error NOT LIKE 'API error%' AND er.error NOT LIKE 'Request failed%' AND er.error NOT LIKE 'Error: %') THEN 1 
            ELSE 0 
          END) as failures,
          SUM(CASE 
            WHEN er.success = 0 AND (er.error LIKE 'API error%' OR er.error LIKE 'Request failed%' OR er.error LIKE 'Error: %') THEN 1 
            ELSE 0 
          END) as errors
        FROM evals e
        LEFT JOIN eval_results er ON e.id = er.eval_id
        GROUP BY e.id
        ORDER BY e.created_at DESC
      `;
      const rows = this.db.prepare(sql).all() as any[];
      
      return rows.map(row => {
        const config = tryParseJSON(row.config);
        return {
          id: row.id,
          createdAt: row.created_at,
          is_redteam: Boolean(row.is_redteam),
          config: {
            ...config,
            description: row.description || config?.description || row.id
          },
          results: {
            stats: {
              successes: Number(row.successes || 0),
              failures: Number(row.failures || 0),
              errors: Number(row.errors || 0)
            }
          },
          numTests: Number(row.num_tests || 0)
        };
      });
    } catch (err) {
      console.error('Error querying evals:', err);
      return [];
    }
  }

  getEvalById(id: string) {
    if (!this.db) return null;
    try {
      const evalRow = this.db.prepare('SELECT * FROM evals WHERE id = ?').get(id) as any;
      if (!evalRow) return null;

      // Parse JSON columns on the eval row
      const evalData: any = { ...evalRow };
      for (const col of JSON_COLUMNS_EVAL) {
        if (evalData[col] !== undefined) {
          evalData[col] = tryParseJSON(evalData[col]);
        }
      }

      // Fetch detailed results
      const rawResults = this.db.prepare('SELECT * FROM eval_results WHERE eval_id = ? ORDER BY test_idx ASC').all(id) as any[];

      // Parse JSON columns on each result row
      const parsedResults = rawResults.map(row => {
        const parsed: any = { ...row };
        for (const col of JSON_COLUMNS_RESULT) {
          if (parsed[col] !== undefined) {
            parsed[col] = tryParseJSON(parsed[col]);
          }
        }
        return parsed;
      });

      // Compute aggregate stats
      let successes = 0, failures = 0, errors = 0;
      for (const r of rawResults) {
        if (r.success === 1) successes++;
        else if (r.error && r.error !== '') errors++;
        else failures++;
      }

      return {
        ...evalData,
        detailedResults: parsedResults,
        stats: { successes, failures, errors },
        numTests: parsedResults.length
      };
    } catch (err) {
      console.error(`Error querying eval ${id}:`, err);
      return null;
    }
  }

  updateDescription(id: string, description: string) {
    if (!this.db) return false;
    try {
      this.db.prepare('UPDATE evals SET description = ? WHERE id = ?').run(description, id);
      return true;
    } catch (err) {
      console.error(`Error updating description for ${id}:`, err);
      return false;
    }
  }

  deleteEvals(ids: string[]) {
    if (!this.db) return false;
    try {
      const placeholders = ids.map(() => '?').join(',');
      this.db.prepare(`DELETE FROM evals WHERE id IN (${placeholders})`).run(...ids);
      this.db.prepare(`DELETE FROM eval_results WHERE eval_id IN (${placeholders})`).run(...ids);
      return true;
    } catch (err) {
      console.error('Error deleting evals:', err);
      return false;
    }
  }

  copyEval(id: string) {
    if (!this.db) return null;
    try {
      const evalRow = this.db.prepare('SELECT * FROM evals WHERE id = ?').get(id) as any;
      if (!evalRow) return null;

      const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
      const newId = `eval-copy-${timestamp}`;
      
      const evalCols = Object.keys(evalRow).filter(k => k !== 'id').join(', ');
      const placeholders = Object.keys(evalRow).filter(k => k !== 'id').map(() => '?').join(', ');
      const evalValues = Object.entries(evalRow).filter(([k]) => k !== 'id').map(([, v]) => v) as any[];

      this.db.prepare(`INSERT INTO evals (id, ${evalCols}) VALUES (?, ${placeholders})`).run(newId, ...evalValues);

      const results = this.db.prepare('SELECT * FROM eval_results WHERE eval_id = ?').all(id) as any[];
      for (const res of results) {
         const newResId = crypto.randomUUID();
         const resCols = Object.keys(res).filter(k => k !== 'id' && k !== 'eval_id').join(', ');
         const resPlaceholders = Object.keys(res).filter(k => k !== 'id' && k !== 'eval_id').map(() => '?').join(', ');
         const resValues = Object.entries(res).filter(([k]) => k !== 'id' && k !== 'eval_id').map(([, v]) => v) as any[];

         this.db.prepare(`INSERT INTO eval_results (id, eval_id, ${resCols}) VALUES (?, ?, ${resPlaceholders})`).run(newResId, newId, ...resValues);
      }
      return newId;
    } catch (err) {
      console.error(`Error copying eval ${id}:`, err);
      return null;
    }
  }
}

export const promptfooService = new PromptfooService();
