import { NextResponse, NextRequest } from 'next/server';
import { db } from '@/db';
import { logEntries } from '@/db/schema';
import { eq, desc } from 'drizzle-orm';
import { randomUUID } from 'crypto';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const results = db.select().from(logEntries)
    .where(eq(logEntries.experimentId, id))
    .orderBy(desc(logEntries.createdAt))
    .all();
  return NextResponse.json(results);
}

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const body = await request.json();

  const newLog = {
    id: randomUUID(),
    experimentId: id,
    content: body.content,
    type: body.type || 'observation',
    createdAt: Math.floor(Date.now() / 1000),
  };

  db.insert(logEntries).values(newLog).run();
  return NextResponse.json(newLog, { status: 201 });
}
