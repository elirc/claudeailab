import { NextResponse, NextRequest } from 'next/server';
import { db } from '@/db';
import { experiments, evaluations, logEntries } from '@/db/schema';
import { eq, desc } from 'drizzle-orm';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const experiment = db.select().from(experiments).where(eq(experiments.id, id)).get();

  if (!experiment) {
    return NextResponse.json({ error: 'Not found' }, { status: 404 });
  }

  const evals = db.select().from(evaluations).where(eq(evaluations.experimentId, id)).all();
  const logs = db.select().from(logEntries).where(eq(logEntries.experimentId, id)).orderBy(desc(logEntries.createdAt)).all();

  return NextResponse.json({
    ...experiment,
    tags: experiment.tags ? JSON.parse(experiment.tags) : [],
    evaluations: evals,
    logEntries: logs,
  });
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const existing = db.select().from(experiments).where(eq(experiments.id, id)).get();
  if (!existing) {
    return NextResponse.json({ error: 'Not found' }, { status: 404 });
  }
  const body = await request.json();
  const now = Math.floor(Date.now() / 1000);

  const updates: Record<string, unknown> = {};
  if (body.title !== undefined) updates.title = body.title;
  if (body.hypothesis !== undefined) updates.hypothesis = body.hypothesis;
  if (body.tool !== undefined) updates.tool = body.tool;
  if (body.skill !== undefined) updates.skill = body.skill;
  if (body.outcome !== undefined) updates.outcome = body.outcome;
  if (body.tags !== undefined) updates.tags = Array.isArray(body.tags) ? JSON.stringify(body.tags) : body.tags;

  if (body.status !== undefined) {
    updates.status = body.status;
    if (body.status === 'active' && !body.startedAt) updates.startedAt = now;
    if (body.status === 'completed' && !body.completedAt) updates.completedAt = now;
  }

  db.update(experiments).set(updates).where(eq(experiments.id, id)).run();

  const updated = db.select().from(experiments).where(eq(experiments.id, id)).get();
  if (!updated) {
    return NextResponse.json({ error: 'Not found' }, { status: 404 });
  }
  return NextResponse.json({
    ...updated,
    tags: updated?.tags ? JSON.parse(updated.tags) : [],
  });
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const existing = db.select().from(experiments).where(eq(experiments.id, id)).get();
  if (!existing) {
    return NextResponse.json({ error: 'Not found' }, { status: 404 });
  }
  db.update(experiments).set({ status: 'archived' }).where(eq(experiments.id, id)).run();
  return NextResponse.json({ success: true });
}
