import { NextResponse, NextRequest } from 'next/server';
import { db } from '@/db';
import { experimentQueue, experiments, skillNodes } from '@/db/schema';
import { eq } from 'drizzle-orm';
import { randomUUID } from 'crypto';

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const queueItem = db.select().from(experimentQueue).where(eq(experimentQueue.id, id)).get();

  if (!queueItem) {
    return NextResponse.json({ error: 'Queue item not found' }, { status: 404 });
  }

  let skillName: string | null = null;
  if (queueItem.skillNodeId) {
    const skill = db.select().from(skillNodes).where(eq(skillNodes.id, queueItem.skillNodeId)).get();
    skillName = skill?.name || null;
  }

  const now = Math.floor(Date.now() / 1000);
  const newExp = {
    id: randomUUID(),
    title: queueItem.title,
    hypothesis: queueItem.rationale,
    tool: null,
    skill: skillName,
    status: 'active',
    tags: null,
    outcome: null,
    startedAt: now,
    completedAt: null,
    createdAt: now,
  };

  db.insert(experiments).values(newExp).run();
  db.delete(experimentQueue).where(eq(experimentQueue.id, id)).run();

  return NextResponse.json(newExp, { status: 201 });
}
