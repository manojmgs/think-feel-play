#!/usr/bin/env ts-node

/**
 * Reconciliation script to find duplicate normalized_email entries per role.
 * Exports a CSV for manual review.
 */

import { sequelize } from '../src/config/database';
import fs from 'fs';

async function main() {
  console.log('Connecting to DB...');
  try {
    const [results] = await sequelize.query(`
      SELECT role, normalized_email, COUNT(*) as count
      FROM users
      WHERE normalized_email IS NOT NULL AND normalized_email != ''
      GROUP BY role, normalized_email
      HAVING COUNT(*) > 1
    `);

    const duplicates: any[] = (results as any[]);
    if (!duplicates.length) {
      console.log('No duplicate normalized_email entries found by role.');
      process.exit(0);
    }

    console.log(`Found ${duplicates.length} duplicate groups; exporting to duplicates_by_role.csv`);

    const csvLines = ['role,normalized_email,count'];
    for (const row of duplicates) {
      csvLines.push(`${row.role},${row.normalized_email},${row.count}`);
    }

    fs.writeFileSync('duplicates_by_role.csv', csvLines.join('\n'));
    console.log('Export written to duplicates_by_role.csv');
    console.log('Please review and perform manual reconciliation (merge or delete) before applying role-scoped unique indexes.');
  } catch (err) {
    console.error('Error running reconcile script', err);
    process.exit(2);
  }
}

main();
