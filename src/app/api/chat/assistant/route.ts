import { NextResponse } from 'next/server';
import { getAuthenticatedUser } from '@/lib/auth';
import db from '@/lib/db';

export async function POST(request: Request) {
  try {
    const session = await getAuthenticatedUser();
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { message } = await request.json();

    if (!message) {
      return NextResponse.json({ error: 'Message is required' }, { status: 400 });
    }

    const lowercase = message.toLowerCase();
    let textResponse = '';
    let candidates: any[] = [];

    // Local Rules NLP engine for instant sandbox responsiveness
    if (lowercase.includes('react') || lowercase.includes('frontend')) {
      candidates = await db.candidate.findMany({
        where: {
          tenantId: session.tenantId,
          skills: { contains: 'React' },
        },
        include: { job: { select: { title: true } } },
      });
      textResponse = `I found ${candidates.length} React developer(s) in your workspace:`;
    } else if (lowercase.includes('experience') || lowercase.includes('year')) {
      // Try to parse years
      const match = lowercase.match(/(\d+)\+?\s*years?/);
      const years = match ? parseInt(match[1]) : 3;

      candidates = await db.candidate.findMany({
        where: {
          tenantId: session.tenantId,
          experienceYears: { gte: years },
        },
        include: { job: { select: { title: true } } },
      });
      textResponse = `Here are the candidates in your workspace with ${years}+ years of experience (${candidates.length} found):`;
    } else if (lowercase.includes('miss') || lowercase.includes('fail') || lowercase.includes('voicemail')) {
      candidates = await db.candidate.findMany({
        where: {
          tenantId: session.tenantId,
          callLogs: {
            some: {
              status: { in: ['FAILED', 'QUEUED'] },
            },
          },
        },
        include: { job: { select: { title: true } } },
      });
      textResponse = `I found ${candidates.length} candidate(s) with missed calls or queued outreach attempts:`;
    } else if (lowercase.includes('job') || lowercase.includes('vacancy')) {
      const jobs = await db.job.findMany({
        where: { tenantId: session.tenantId },
      });
      textResponse = `You currently have ${jobs.length} active jobs listed: ${jobs.map(j => j.title).join(', ')}.`;
    } else {
      // Default conversational response
      textResponse = `Hello ${session.name}! I am your HireFlow AI Assistant. You can ask me search requests like:
      - "Show top React developers"
      - "Find candidates with 5+ years experience"
      - "Who missed interviews or calls?"
      
      How can I help you automate your recruiting pipeline today?`;
    }

    return NextResponse.json({
      reply: textResponse,
      candidates: candidates.map(c => ({
        id: c.id,
        name: `${c.firstName} ${c.lastName}`,
        skills: c.skills,
        experienceYears: c.experienceYears,
        matchScore: c.matchScore,
        stage: c.stage,
        jobTitle: c.job?.title || 'General Pool',
      })),
    });
  } catch (error: any) {
    console.error('Chat Assistant API Error:', error);
    return NextResponse.json({ error: error.message || 'Internal Server Error' }, { status: 500 });
  }
}
