import { NextResponse } from 'next/server';
import { getAuthenticatedUser } from '@/lib/auth';
import db from '@/lib/db';
import { getEmbedding, cosineSimilarity } from '@/lib/openai';

export async function POST(request: Request) {
  try {
    const session = await getAuthenticatedUser();
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { query, jobId, threshold = 0.5, limit = 10 } = await request.json();

    if (!query && !jobId) {
      return NextResponse.json({ error: 'Query search text or Job ID is required' }, { status: 400 });
    }

    let targetEmbedding: number[] = [];

    // Case 1: Search by Job Match (semantic match candidate resumes to a job description)
    if (jobId) {
      const job = await db.job.findUnique({
        where: { id: jobId },
      });

      if (!job || job.tenantId !== session.tenantId) {
        return NextResponse.json({ error: 'Job not found' }, { status: 404 });
      }

      if (job.embedding) {
        targetEmbedding = JSON.parse(job.embedding);
      } else {
        // Generate embedding if missing
        targetEmbedding = await getEmbedding(job.title + ' ' + job.description, session.tenantId);
        // Save back to DB
        await db.job.update({
          where: { id: jobId },
          data: { embedding: JSON.stringify(targetEmbedding) },
        });
      }
    } else {
      // Case 2: Natural Language search query (e.g. "React developers with 3 years experience")
      targetEmbedding = await getEmbedding(query, session.tenantId);
    }

    if (targetEmbedding.length === 0) {
      return NextResponse.json({ error: 'Failed to generate target search vector' }, { status: 500 });
    }

    // Fetch all candidates for the tenant
    const candidates = await db.candidate.findMany({
      where: {
        tenantId: session.tenantId,
        embedding: { not: null },
      },
      include: {
        job: {
          select: { id: true, title: true }
        }
      }
    });

    // Compute similarity in TypeScript
    const scoredCandidates = candidates
      .map((c) => {
        let candidateVector: number[] = [];
        try {
          candidateVector = JSON.parse(c.embedding!);
        } catch (e) {
          return null;
        }

        const similarity = cosineSimilarity(targetEmbedding, candidateVector);
        
        // Map similarity (-1 to 1) to percentage (0 to 100)
        const matchPercentage = Math.round(((similarity + 1) / 2) * 100);

        return {
          ...c,
          embedding: undefined, // remove vector from output payload
          semanticScore: matchPercentage,
        };
      })
      .filter((c): c is NonNullable<typeof c> => c !== null && c.semanticScore >= threshold * 100)
      .sort((a, b) => b.semanticScore - a.semanticScore)
      .slice(0, limit);

    return NextResponse.json(scoredCandidates);
  } catch (error: any) {
    console.error('Semantic Vector Search Error:', error);
    return NextResponse.json({ error: error.message || 'Internal Server Error' }, { status: 500 });
  }
}
