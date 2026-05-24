import { NextResponse } from 'next/server';
import { getAuthenticatedUser } from '@/lib/auth';
import db from '@/lib/db';
import { parseResume, screenCandidate, getEmbedding } from '@/lib/openai';

export async function POST(request: Request) {
  try {
    const session = await getAuthenticatedUser();
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { resumeText, jobId } = await request.json();

    if (!resumeText) {
      return NextResponse.json({ error: 'Resume text is required' }, { status: 400 });
    }

    // 1. AI Parse Resume Text
    const parsedData = await parseResume(resumeText, session.tenantId);

    // 2. Fetch Job Details for screening if jobId is provided
    let matchScore = 0;
    let aiSummary = parsedData.aiSummary;
    let aiQuestions: string[] = [];

    let jobTitle = '';
    if (jobId) {
      const job = await db.job.findUnique({
        where: { id: jobId },
      });

      if (job && job.tenantId === session.tenantId) {
        jobTitle = job.title;
        // Run AI Screening and scoring
        const screening = await screenCandidate(job.title, job.description + '\nRequirements: ' + job.requirements, resumeText, session.tenantId);
        matchScore = screening.matchScore;
        aiSummary = screening.aiSummary;
        aiQuestions = screening.aiQuestions;
      }
    }

    // 3. Generate Vector Embedding for search similarity indexing
    const embeddingArray = await getEmbedding(
      `${parsedData.firstName} ${parsedData.lastName} skills: ${parsedData.skills.join(', ')} education: ${parsedData.education} resume: ${resumeText}`,
      session.tenantId
    );
    const embedding = JSON.stringify(embeddingArray);

    // 4. Save Candidate to Database
    const candidate = await db.candidate.create({
      data: {
        firstName: parsedData.firstName,
        lastName: parsedData.lastName,
        email: parsedData.email,
        phone: parsedData.phone,
        skills: parsedData.skills.join(', '),
        experienceYears: parsedData.experienceYears,
        education: parsedData.education,
        resumeText,
        matchScore,
        aiSummary,
        aiQuestions: JSON.stringify(aiQuestions),
        embedding,
        jobId: jobId || null,
        tenantId: session.tenantId,
        stage: jobId ? 'SCREENING' : 'APPLIED',
      },
    });

    // Log Activity
    await db.activityLog.create({
      data: {
        action: 'PARSE_RESUME',
        details: `AI parsed resume for ${parsedData.firstName} ${parsedData.lastName} (Match Score: ${matchScore}%)`,
        userId: session.userId,
        tenantId: session.tenantId,
      },
    });

    // 5. Check if Job has Autopilot AI SDR Mode Enabled
    let sdrTriggered = false;
    if (jobId && matchScore >= 80) {
      const activeCampaign = await db.outboundCampaign.findFirst({
        where: {
          jobId,
          status: 'RUNNING',
          isSdrMode: true,
        },
      });

      if (activeCampaign) {
        sdrTriggered = true;
        // A. Trigger Automated WhatsApp Outreach Log
        await db.messageLog.create({
          data: {
            candidateId: candidate.id,
            type: 'WHATSAPP',
            status: 'DELIVERED',
            body: `Hi ${candidate.firstName}! I am the AI SDR assistant for HireFlow. We received your resume for the '${jobTitle}' role. Your profile looks like a great match! Would you be open to a quick pre-screening voice call? Reply "START" to call you now.`,
          },
        });

        // B. Queue Outbound Call Log
        await db.callLog.create({
          data: {
            candidateId: candidate.id,
            status: 'QUEUED',
            analysis: 'Autopilot queued outbound voice screening call due to high candidate fit.',
          },
        });

        // Update Candidate Stage to Interviewing/Screening
        await db.candidate.update({
          where: { id: candidate.id },
          data: { stage: 'INTERVIEW' },
        });

        // Log Autopilot Activity
        await db.activityLog.create({
          data: {
            action: 'TRIGGER_CALL',
            details: `AI SDR Autopilot triggered outreach WhatsApp and queued pre-screening call for ${candidate.firstName} ${candidate.lastName}`,
            tenantId: session.tenantId,
          },
        });
      }
    }

    return NextResponse.json({
      success: true,
      candidate,
      sdrTriggered,
      parsedData,
    });
  } catch (error: any) {
    console.error('Resume Parse API Error:', error);
    return NextResponse.json({ error: error.message || 'Internal Server Error' }, { status: 500 });
  }
}
