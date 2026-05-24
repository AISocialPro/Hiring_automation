import { NextResponse } from 'next/server';
import { getAuthenticatedUser } from '@/lib/auth';
import db from '@/lib/db';

export async function GET() {
  try {
    const session = await getAuthenticatedUser();
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const logs = await db.callLog.findMany({
      where: {
        candidate: { tenantId: session.tenantId },
      },
      include: {
        candidate: {
          select: { firstName: true, lastName: true, phone: true, stage: true, matchScore: true }
        }
      },
      orderBy: { createdAt: 'desc' }
    });

    const formattedLogs = logs.map(log => ({
      id: log.id,
      candidateId: log.candidateId,
      candidateName: `${log.candidate.firstName} ${log.candidate.lastName}`,
      phone: log.candidate.phone,
      stage: log.candidate.stage,
      matchScore: log.candidate.matchScore,
      vapiCallId: log.vapiCallId,
      status: log.status,
      duration: log.duration,
      recordingUrl: log.recordingUrl,
      analysis: log.analysis,
      createdAt: log.createdAt,
      transcript: log.transcript ? JSON.parse(log.transcript) : [],
    }));

    return NextResponse.json(formattedLogs);
  } catch (error: any) {
    console.error('Voice Logs GET Error:', error);
    return NextResponse.json({ error: error.message || 'Internal Server Error' }, { status: 500 });
  }
}
