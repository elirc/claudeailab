import { NextResponse, NextRequest } from 'next/server';
import { db } from '@/db';
import { experimentQueue } from '@/db/schema';
import { eq } from 'drizzle-orm';

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const body = await request.json();

  const updates: Record<string, unknown> = {};
  if (body.title !== undefined) updates.title = body.title;
  if (body.rationale !== undefined) updates.rationale = body.rationale;
  if (body.skillNodeId !== undefined) updates.skillNodeId = body.skillNodeId;
  if (body.priority !== undefined) updates.priority = body.priority;

  db.update(experimentQueue).set(updates).where(eq(experimentQueue.id, id)).run();
  const updated = db.select().from(experimentQueue).where(eq(experimentQueue.id, id)).get();
  return NextResponse.json(updated);
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  db.delete(experimentQueue).where(eq(experimentQueue.id, id)).run();
  return NextResponse.json({ success: true });
}
