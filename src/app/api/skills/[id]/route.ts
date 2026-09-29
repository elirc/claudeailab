import { NextResponse, NextRequest } from 'next/server';
import { db } from '@/db';
import { skillNodes } from '@/db/schema';
import { eq } from 'drizzle-orm';

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const body = await request.json();

  const updates: Record<string, unknown> = {};
  if (body.name !== undefined) updates.name = body.name;
  if (body.category !== undefined) updates.category = body.category;
  if (body.parentId !== undefined) updates.parentId = body.parentId;

  db.update(skillNodes).set(updates).where(eq(skillNodes.id, id)).run();
  const updated = db.select().from(skillNodes).where(eq(skillNodes.id, id)).get();
  return NextResponse.json(updated);
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  db.delete(skillNodes).where(eq(skillNodes.id, id)).run();
  return NextResponse.json({ success: true });
}
