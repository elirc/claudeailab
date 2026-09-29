import { NextResponse, NextRequest } from 'next/server';
import { db } from '@/db';
import { experiments } from '@/db/schema';
import { eq, and, like, desc, sql } from 'drizzle-orm';
import { randomUUID } from 'crypto';

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const status = searchParams.get('status');
  const tool = searchParams.get('tool');
  const skill = searchParams.get('skill');
  const search = searchParams.get('search');

  const conditions = [];
  if (status) conditions.push(eq(experiments.status, status));
  if (tool) conditions.push(eq(experiments.tool, tool));
  if (skill) conditions.push(eq(experiments.skill, skill));
  if (search) conditions.push(like(experiments.title, `%${search}%`));

  const where = conditions.length > 0 ? and(...conditions) : undefined;

  const results = db.select().from(experiments).where(where).orderBy(desc(experiments.createdAt)).all();

  const parsed = results.map(r => ({
    ...r,
    tags: r.tags ? JSON.parse(r.tags) : [],
  }));

  return NextResponse.json(parsed);
}

export async function POST(request: NextRequest) {
  const body = await request.json();
  const now = Math.floor(Date.now() / 1000);

  const newExp = {
    id: randomUUID(),
    title: body.title,
    hypothesis: body.hypothesis || null,
    tool: body.tool || null,
    skill: body.skill || null,
    status: body.status || 'planned',
    tags: body.tags ? (Array.isArray(body.tags) ? JSON.stringify(body.tags) : body.tags) : null,
    outcome: null,
    startedAt: body.status === 'active' ? now : null,
    completedAt: null,
    createdAt: now,
  };

  db.insert(experiments).values(newExp).run();

  return NextResponse.json({ ...newExp, tags: newExp.tags ? JSON.parse(newExp.tags) : [] }, { status: 201 });
}
