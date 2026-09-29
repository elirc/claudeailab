import Database from 'better-sqlite3';
import { drizzle } from 'drizzle-orm/better-sqlite3';
import * as schema from './schema';
import path from 'path';
import fs from 'fs';
import { randomUUID } from 'crypto';

const dbPath = path.join(process.cwd(), 'data', 'lab.db');
const dbDir = path.dirname(dbPath);
if (!fs.existsSync(dbDir)) {
  fs.mkdirSync(dbDir, { recursive: true });
}

const sqlite = new Database(dbPath);
sqlite.pragma('journal_mode = WAL');
sqlite.pragma('foreign_keys = ON');
const db = drizzle(sqlite, { schema });

const now = Math.floor(Date.now() / 1000);

export async function seed() {
  // Check if already seeded
  const existing = db.select().from(schema.skillNodes).all();
  if (existing.length > 0) {
    console.log('Database already seeded, skipping.');
    return;
  }

  console.log('Seeding database...');

  // Create tables
  sqlite.exec(`
    CREATE TABLE IF NOT EXISTS experiments (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      hypothesis TEXT,
      tool TEXT,
      skill TEXT,
      status TEXT DEFAULT 'planned',
      tags TEXT,
      outcome TEXT,
      started_at INTEGER,
      completed_at INTEGER,
      created_at INTEGER
    );
    CREATE TABLE IF NOT EXISTS evaluations (
      id TEXT PRIMARY KEY,
      experiment_id TEXT NOT NULL REFERENCES experiments(id),
      dimension TEXT NOT NULL,
      score INTEGER NOT NULL,
      notes TEXT,
      created_at INTEGER
    );
    CREATE TABLE IF NOT EXISTS log_entries (
      id TEXT PRIMARY KEY,
      experiment_id TEXT NOT NULL REFERENCES experiments(id),
      content TEXT NOT NULL,
      type TEXT DEFAULT 'observation',
      created_at INTEGER
    );
    CREATE TABLE IF NOT EXISTS skill_nodes (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL UNIQUE,
      category TEXT,
      parent_id TEXT,
      created_at INTEGER
    );
    CREATE TABLE IF NOT EXISTS experiment_queue (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      rationale TEXT,
      skill_node_id TEXT,
      priority INTEGER DEFAULT 10,
      created_at INTEGER
    );
  `);

  // Seed skill nodes
  const skills = [
    { name: 'Prompt Engineering', category: 'techniques' },
    { name: 'Custom Instructions', category: 'techniques' },
    { name: 'MCP Servers', category: 'tools' },
    { name: 'Agentic Workflows', category: 'patterns' },
    { name: 'Code Generation', category: 'techniques' },
    { name: 'Debugging with AI', category: 'techniques' },
    { name: 'AI-Assisted Architecture', category: 'patterns' },
    { name: 'Tool Orchestration', category: 'tools' },
  ];

  for (const skill of skills) {
    db.insert(schema.skillNodes).values({
      id: randomUUID(),
      name: skill.name,
      category: skill.category,
      createdAt: now,
    }).run();
  }

  // Seed example experiment
  const expId = randomUUID();
  db.insert(schema.experiments).values({
    id: expId,
    title: 'Claude Code + CLAUDE.md for API scaffolding',
    hypothesis: 'Using a custom CLAUDE.md file with project-specific conventions will significantly improve the quality and consistency of generated API endpoints compared to vanilla prompting.',
    tool: 'Claude Code',
    skill: 'Code Generation',
    status: 'completed',
    tags: JSON.stringify(['claude-code', 'api', 'scaffolding', 'custom-instructions']),
    outcome: 'The CLAUDE.md approach dramatically improved output quality. Generated APIs followed project conventions consistently, error handling was correct on first try, and the code style matched existing codebase. Key insight: the more specific the instructions, the less iteration needed.',
    startedAt: now - 86400 * 7,
    completedAt: now - 86400 * 2,
    createdAt: now - 86400 * 7,
  }).run();

  // Seed evaluations
  const evals = [
    { dimension: 'code_quality', score: 4, notes: 'Clean code, followed conventions well. Minor formatting issues.' },
    { dimension: 'speed', score: 5, notes: 'Full CRUD API in under 10 minutes. Incredible.' },
    { dimension: 'correctness', score: 4, notes: 'Worked on first try for 4/5 endpoints. One needed a small fix.' },
    { dimension: 'autonomy', score: 4, notes: 'Minimal guidance needed once CLAUDE.md was set up.' },
    { dimension: 'architecture', score: 3, notes: 'Good but not great. Some coupling between layers.' },
    { dimension: 'learning_value', score: 5, notes: 'Learned a lot about how to structure AI instructions for consistent output.' },
  ];

  for (const ev of evals) {
    db.insert(schema.evaluations).values({
      id: randomUUID(),
      experimentId: expId,
      dimension: ev.dimension,
      score: ev.score,
      notes: ev.notes,
      createdAt: now - 86400 * 2,
    }).run();
  }

  // Seed log entries
  const logs = [
    { content: 'Started the experiment. Created CLAUDE.md with project conventions including file structure, naming patterns, error handling approach, and API response format.', type: 'observation', offset: 7 },
    { content: 'The generated code actually follows the project patterns from CLAUDE.md! Error handling matches our conventions perfectly. This is a game-changer for consistency.', type: 'insight', offset: 5 },
    { content: 'Realized that the CLAUDE.md approach essentially creates a "project memory" that persists across sessions. This could replace a lot of manual code review for AI-generated code.', type: 'breakthrough', offset: 3 },
  ];

  for (const log of logs) {
    db.insert(schema.logEntries).values({
      id: randomUUID(),
      experimentId: expId,
      content: log.content,
      type: log.type,
      createdAt: now - 86400 * log.offset,
    }).run();
  }

  // Seed queue items
  const queueItems = [
    { title: 'Try Claude Code with MCP database server', rationale: 'MCP servers could allow Claude to directly query and modify databases. Test if this reduces context-switching overhead.', priority: 1 },
    { title: 'Compare Cursor vs Claude Code for React component generation', rationale: 'Need to understand which tool produces better React components for our specific design system.', priority: 3 },
  ];

  for (const item of queueItems) {
    db.insert(schema.experimentQueue).values({
      id: randomUUID(),
      title: item.title,
      rationale: item.rationale,
      priority: item.priority,
      createdAt: now,
    }).run();
  }

  console.log('Database seeded successfully!');
}

// Run directly
seed().catch(console.error);
