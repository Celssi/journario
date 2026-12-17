import { readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

/**
 * The journal `allow update` rule is what decides whether an edit can move an entry to
 * another calendar day. The Firestore emulator is not available in this repository, so
 * these tests read the real rule out of `firestore.rules` and check the clauses that
 * matter for a day change: the rule still exists, it is owner-only, it keeps the field
 * type checks, and it no longer pins `createdAt` to its old value. A rule edit that drops
 * one of these fails here instead of silently breaking saves in production.
 */

const rulesSource = readFileSync(path.resolve(process.cwd(), 'firestore.rules'), 'utf8');

/** The `allow update` condition inside a named subcollection match block. */
function updateConditionOf(collection: string): string {
  const start = rulesSource.indexOf(`match /${collection}/{`);
  if (start === -1) throw new Error(`firestore.rules: no match block for /${collection}`);
  const block = rulesSource.slice(start);
  const match = /allow update: if ([\s\S]*?);/.exec(block);
  if (!match) throw new Error(`firestore.rules: no allow update rule for /${collection}`);
  return match[1].replace(/\s+/g, ' ').trim();
}

const journalUpdate = updateConditionOf('journal');
const taskUpdate = updateConditionOf('tasks');

describe('firestore.rules journal update', () => {
  it('lets the owner change createdAt so an entry can move to another day', () => {
    expect(journalUpdate).toContain('isOwner(userId)');
    expect(journalUpdate).not.toContain('createdAt == resource.data.createdAt');
  });

  it('keeps createdAt a timestamp instead of dropping the day check', () => {
    expect(journalUpdate).toContain('request.resource.data.createdAt is timestamp');
  });

  it('keeps the field type checks for a day change', () => {
    expect(journalUpdate).toContain('request.resource.data.title is string');
    expect(journalUpdate).toContain('request.resource.data.content is string');
    expect(journalUpdate).toContain('request.resource.data.tags is list');
    expect(journalUpdate).toContain('request.resource.data.updatedAt is timestamp');
  });

  it('still guards the server-managed user fields', () => {
    expect(rulesSource).toContain("hasAny(['calendarFeedToken'])");
  });

  it('leaves the task rule untouched: createdAt stays immutable there', () => {
    expect(taskUpdate).toContain('request.resource.data.createdAt == resource.data.createdAt');
  });
});
