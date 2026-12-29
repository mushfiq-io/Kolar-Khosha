import { db, DB_PATH } from '../db.js';
import { seedDatabase, SEED_PASSWORD, SEED_USERS } from '../seed.js';

const force = process.argv.includes('--force') || process.argv.includes('-f');
const result = seedDatabase(db, { force });

console.log(`SQLite database: ${DB_PATH}`);
if (result.seeded) {
  console.log(`Seeded ${result.products} products and ${result.users} users.`);
  console.log(`Demo password: ${SEED_PASSWORD}`);
  for (const u of SEED_USERS) console.log(`  ${u.role.padEnd(8)} ${u.email}`);
} else {
  console.log(`Nothing to seed (${result.reason}). Use "npm run seed -- --force" to reset.`);
}
