import fs from 'node:fs';
import path from 'node:path';
import { db, DB_PATH } from '../db.js';

const backupDir = path.resolve(path.dirname(DB_PATH), 'backups');
fs.mkdirSync(backupDir, { recursive: true });

const stamp = new Date().toISOString().replace(/[:.]/g, '-');
const outFile = path.join(backupDir, `kolarkhosha-${stamp}.db`);

db.exec(`VACUUM INTO '${outFile.replace(/'/g, "''")}'`);
console.log(`Backup written: ${outFile}`);
