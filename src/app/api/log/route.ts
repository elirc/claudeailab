import { NextResponse, NextRequest } from 'next/server';
import { db } from '@/db';
import { experiments, logEntries } from '@/db/schema';
import { eq } from 'drizzle-orm';
import { randomUUID } from 'crypto';

export async function POST(request: NextRequest) {
  const body = await request.json();
  const { content, experimentId, type } = body;

  if (!content) {
    return NextResponse.json({ error: 'Content is required' }, { status: 400 });
  }

  let targetExperimentId = experimentId;

  if (!targetExperimentId) {
    // Fuzzy match: find active experiment with most word overlap
    const activeExps = db.select().from(experiments).where(eq(experiments.status, 'active')).all();

    if (activeExps.length === 0) {
      return NextResponse.json({ error: 'No active experiments found. Please provide an experimentId.' }, { status: 400 });
    }

    const contentWords = content.toLowerCase().split(/\s+/).filter((w: string) => w.length > 3);

    let bestMatch = activeExps[0];
    let bestScore = 0;

    for (const exp of activeExps) {
      const titleWords = exp.title.toLowerCase().split(/\s+/);
      const tagWords = exp.tags ? JSON.parse(exp.tags).map((t: string) => t.toLowerCase()) : [];
      const allWords = [...titleWords, ...tagWords];

      let score = 0;
      for (const word of contentWords) {
        if (allWords.some((w: string) => w.includes(word) || word.includes(w))) {
          score++;
        }
      }

      if (score > bestScore) {
        bestScore = score;
        bestMatch = exp;
      }
    }

    if (bestScore === 0) {
      return NextResponse.json({
        error: 'Could not match to any active experiment. Please provide an experimentId.',
        activeExperiments: activeExps.map(e => ({ id: e.id, title: e.title })),
      }, { status: 400 });
    }

    targetExperimentId = bestMatch.id;
  }

  const newLog = {
    id: randomUUID(),
    experimentId: targetExperimentId,
    content,
    type: type || 'observation',
    createdAt: Math.floor(Date.now() / 1000),
  };

  db.insert(logEntries).values(newLog).run();
  return NextResponse.json(newLog, { status: 201 });
}
