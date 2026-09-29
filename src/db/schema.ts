import { sqliteTable, text, integer } from 'drizzle-orm/sqlite-core';
import { relations } from 'drizzle-orm';

export const experiments = sqliteTable('experiments', {
  id: text('id').primaryKey(),
  title: text('title').notNull(),
  hypothesis: text('hypothesis'),
  tool: text('tool'),
  skill: text('skill'),
  status: text('status').default('planned'),
  tags: text('tags'),
  outcome: text('outcome'),
  startedAt: integer('started_at'),
  completedAt: integer('completed_at'),
  createdAt: integer('created_at').$defaultFn(() => Math.floor(Date.now() / 1000)),
});

export const evaluations = sqliteTable('evaluations', {
  id: text('id').primaryKey(),
  experimentId: text('experiment_id').notNull().references(() => experiments.id),
  dimension: text('dimension').notNull(),
  score: integer('score').notNull(),
  notes: text('notes'),
  createdAt: integer('created_at').$defaultFn(() => Math.floor(Date.now() / 1000)),
});

export const logEntries = sqliteTable('log_entries', {
  id: text('id').primaryKey(),
  experimentId: text('experiment_id').notNull().references(() => experiments.id),
  content: text('content').notNull(),
  type: text('type').default('observation'),
  createdAt: integer('created_at').$defaultFn(() => Math.floor(Date.now() / 1000)),
});

export const skillNodes = sqliteTable('skill_nodes', {
  id: text('id').primaryKey(),
  name: text('name').notNull().unique(),
  category: text('category'),
  parentId: text('parent_id'),
  createdAt: integer('created_at').$defaultFn(() => Math.floor(Date.now() / 1000)),
});

export const experimentQueue = sqliteTable('experiment_queue', {
  id: text('id').primaryKey(),
  title: text('title').notNull(),
  rationale: text('rationale'),
  skillNodeId: text('skill_node_id'),
  priority: integer('priority').default(10),
  createdAt: integer('created_at').$defaultFn(() => Math.floor(Date.now() / 1000)),
});

export const experimentsRelations = relations(experiments, ({ many }) => ({
  evaluations: many(evaluations),
  logEntries: many(logEntries),
}));

export const evaluationsRelations = relations(evaluations, ({ one }) => ({
  experiment: one(experiments, {
    fields: [evaluations.experimentId],
    references: [experiments.id],
  }),
}));

export const logEntriesRelations = relations(logEntries, ({ one }) => ({
  experiment: one(experiments, {
    fields: [logEntries.experimentId],
    references: [experiments.id],
  }),
}));
