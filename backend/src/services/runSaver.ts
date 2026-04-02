import fs from 'node:fs';
import path from 'node:path';
import { format } from 'date-fns';

const RUNS_DIR = path.join(process.cwd(), 'runs');

if (!fs.existsSync(RUNS_DIR)) {
  fs.mkdirSync(RUNS_DIR, { recursive: true });
}

class RunSaver {
  save(evalData: any) {
    if (!evalData || !evalData.id) return;

    const shortId = evalData.id.substring(0, 8);
    const dateStr = format(new Date(evalData.createdAt || Date.now()), 'yyyy-MM-dd_HH-mm');
    const fileName = `${dateStr}_${shortId}.json`;
    const filePath = path.join(RUNS_DIR, fileName);

    if (!fs.existsSync(filePath)) {
      try {
        fs.writeFileSync(filePath, JSON.stringify(evalData, null, 2));
        console.log(`Saved evaluation run to ${filePath}`);
      } catch (err) {
        console.error(`Error saving evaluation run:`, err);
      }
    }
  }
}

export const runSaver = new RunSaver();
