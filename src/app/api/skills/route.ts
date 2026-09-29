import { NextResponse, NextRequest } from 'next/server';
import { db } from '@/db';
import { skillNodes, experiments, evaluations } from '@/db/schema';
import { eq, and, avg, count, sql } from 'drizzle-orm';
import { randomUUID } from 'crypto';

export async function GET() {
  const nodes = db.select().from(skillNodes).all();

  const enriched = nodes.map(node => {
    // Compute proficiency: avg score of evaluations for experiments matching this skill
    const result = db.select({
      avgScore: avg(evaluations.score),
      expCount: count(experiments.id),
    })
    .from(experiments)
    .leftJoin(evaluations, eq(evaluations.experimentId, experiments.id))
    .where(and(
      eq(experiments.skill, node.name),
      eq(experiments.status, 'completed')
    ))
    .get();

    return {
      ...node,
      proficiency: result?.avgScore ? Math.round(Number(result.avgScore) * 10) / 10 : 0,
      confidence: result?.expCount || 0,
    };
  });

  return NextResponse.json(enriched);
}

export async function POST(request: NextRequest) {
  const body = await request.json();

  const newNode = {
    id: randomUUID(),
    name: body.name,
    category: body.category || null,
    parentId: body.parentId || null,
    createdAt: Math.floor(Date.now() / 1000),
  };

  db.insert(skillNodes).values(newNode).run();
  return NextResponse.json(newNode, { status: 201 });
}
