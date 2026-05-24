import { NextResponse } from 'next/server';
import { getAuthenticatedUser } from '@/lib/auth';
import db from '@/lib/db';
import { screenCandidate } from '@/lib/openai';

export async function POST(request: Request) {
  try {
    const session = await getAuthenticatedUser();
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { candidateId, jobId } = await request.json();

    if (!candidateId || !jobId) {
      return NextResponse.json({ error: 'Candidate ID and Job ID are required' }, { status: 400 });
    }

    const candidate = await db.candidate.findUnique({
      where: { id: candidateId },
    });

    if (!candidate || candidate.tenantId !== session.tenantId) {
      return NextResponse.json({ error: 'Candidate not found' }, { status: 404 });
    }

    const job = await db.job.findUnique({
      where: { id: jobId },
    });

    if (!job || job.tenantId !== session.tenantId) {
      return NextResponse.json({ error: 'Job not found' }, { status: 404 });
    }

    // Run screening and scoring
    const screening = await screenCandidate(
      job.title,
      job.description + '\nRequirements:\n' + job.requirements,
      candidate.resumeText || `Name: ${candidate.firstName} ${candidate.lastName}. Skills: ${candidate.skills}. Education: ${candidate.education}`,
      session.tenantId
    );

    // Update candidate
    const updatedCandidate = await db.candidate.update({
      where: { id: candidateId },
      data: {
        matchScore: screening.matchScore,
        aiSummary: screening.aiSummary,
        aiQuestions: JSON.stringify(screening.aiQuestions),
        jobId,
        stage: 'SCREENING',
      },
    });

    // Log Activity
    await db.activityLog.create({
      data: {
        action: 'PARSE_RESUME',
        details: `Manually screened candidate ${candidate.firstName} ${candidate.lastName} for ${job.title} (Match score: ${screening.matchScore}%)`,
        userId: session.userId,
        tenantId: session.tenantId,
      },
    });

    return NextResponse.json({
      success: true,
      candidate: updatedCandidate,
      screening,
    });
  } catch (error: any) {
    console.error('Candidate Screening API Error:', error);
    return NextResponse.json({ error: error.message || 'Internal Server Error' }, { status: 500 });
  }
}
