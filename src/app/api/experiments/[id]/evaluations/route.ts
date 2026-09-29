import { NextResponse, NextRequest } from 'next/server';
import { db } from '@/db';
import { evaluations } from '@/db/schema';
import { eq, and } from 'drizzle-orm';
import { randomUUID } from 'crypto';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const results = db.select().from(evaluations).where(eq(evaluations.experimentId, id)).all();
  return NextResponse.json(results);
}

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const body = await request.json();

  const newEval = {
    id: randomUUID(),
    experimentId: id,
    dimension: body.dimension,
    score: body.score,
    notes: body.notes || null,
    createdAt: Math.floor(Date.now() / 1000),
  };

  db.insert(evaluations).values(newEval).run();
  return NextResponse.json(newEval, { status: 201 });
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const body = await request.json();

  const existing = db.select().from(evaluations)
    .where(and(eq(evaluations.experimentId, id), eq(evaluations.dimension, body.dimension)))
    .get();

  if (existing) {
    db.update(evaluations)
      .set({ score: body.score, notes: body.notes || null })
      .where(eq(evaluations.id, existing.id))
      .run();
    return NextResponse.json({ ...existing, score: body.score, notes: body.notes || null });
  }

  const newEval = {
    id: randomUUID(),
    experimentId: id,
    dimension: body.dimension,
    score: body.score,
    notes: body.notes || null,
    createdAt: Math.floor(Date.now() / 1000),
  };

  db.insert(evaluations).values(newEval).run();
  return NextResponse.json(newEval, { status: 201 });
}
