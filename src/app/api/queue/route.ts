import { NextResponse, NextRequest } from 'next/server';
import { db } from '@/db';
import { experimentQueue } from '@/db/schema';
import { asc } from 'drizzle-orm';
import { randomUUID } from 'crypto';

export async function GET() {
  const results = db.select().from(experimentQueue).orderBy(asc(experimentQueue.priority)).all();
  return NextResponse.json(results);
}

export async function POST(request: NextRequest) {
  const body = await request.json();

  const newItem = {
    id: randomUUID(),
    title: body.title,
    rationale: body.rationale || null,
    skillNodeId: body.skillNodeId || null,
    priority: body.priority || 10,
    createdAt: Math.floor(Date.now() / 1000),
  };

  db.insert(experimentQueue).values(newItem).run();
  return NextResponse.json(newItem, { status: 201 });
}
