import { Router, Request, Response } from 'express';
import { promptfooService } from '../services/promptfoo';
import { runSaver } from '../services/runSaver';

const router = Router();

// GET /api/results
router.get('/results', (req: Request, res: Response) => {
  const results = promptfooService.getResults();
  res.json(results);
});

// GET /api/results/:id
router.get('/results/:id', (req: Request, res: Response) => {
  const id = req.params.id as string;
  const evalData = promptfooService.getEvalById(id);
  if (!evalData) {
    return res.status(404).json({ error: 'Evaluation not found' });
  }
  // Run saving logic
  runSaver.save(evalData);
  res.json(evalData);
});

// PATCH /api/eval/:id
router.patch('/eval/:id', (req: Request, res: Response) => {
  const { id } = req.params;
  const { description } = req.body;
  if (typeof description !== 'string') {
    return res.status(400).json({ error: 'Description is required' });
  }
  const success = promptfooService.updateDescription(id, description);
  if (!success) {
    return res.status(500).json({ error: 'Failed to update description' });
  }
  res.json({ success: true });
});

// DELETE /api/eval (bulk)
router.delete('/eval', (req: Request, res: Response) => {
  const ids = req.body.ids as string[];
  if (!Array.isArray(ids)) {
    return res.status(400).json({ error: 'IDs array is required' });
  }
  const success = promptfooService.deleteEvals(ids);
  if (!success) {
    return res.status(500).json({ error: 'Failed to delete evals' });
  }
  res.json({ success: true });
});

router.post('/results/:id/copy', (req: Request, res: Response) => {
  const id = req.params.id as string;
  const newId = promptfooService.copyEval(id);
  if (!newId) {
    return res.status(500).json({ error: 'Failed to copy evaluation' });
  }
  res.json({ id: newId });
});

// POST /api/eval/:evalId/results/:id/rating
router.post('/eval/:evalId/results/:id/rating', (req: Request, res: Response) => {
  const { evalId, id: resultId } = req.params;
  const { rating } = req.body;
  // Update grading logic
  res.status(501).json({ error: 'Rating not yet implemented' });
});

export default router;
