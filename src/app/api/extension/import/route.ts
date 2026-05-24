import { NextResponse } from 'next/server';
import { getAuthenticatedUser } from '@/lib/auth';
import db from '@/lib/db';
import { screenCandidate, getEmbedding } from '@/lib/openai';

export async function POST(request: Request) {
  try {
    const session = await getAuthenticatedUser();
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { linkedinUrl, name, skills, experienceYears, education, summary, jobId } = await request.json();

    if (!name || !linkedinUrl) {
      return NextResponse.json({ error: 'Name and LinkedIn URL are required' }, { status: 400 });
    }

    // Split Name into First and Last Name
    const nameParts = name.trim().split(/\s+/);
    const firstName = nameParts[0] || 'Unknown';
    const lastName = nameParts.slice(1).join(' ') || 'Candidate';

    let matchScore = 0;
    let aiSummary = summary || `${name} is a candidate imported from LinkedIn.`;
    let aiQuestions: string[] = [];

    // Screen candidate if jobId is set
    if (jobId) {
      const job = await db.job.findUnique({
        where: { id: jobId },
      });

      if (job && job.tenantId === session.tenantId) {
        const resumeText = `Name: ${name}\nLinkedIn: ${linkedinUrl}\nSkills: ${skills}\nExperience: ${experienceYears} years\nEducation: ${education}\nSummary: ${summary}`;
        const screening = await screenCandidate(job.title, job.description + '\nRequirements:\n' + job.requirements, resumeText, session.tenantId);
        matchScore = screening.matchScore;
        aiSummary = screening.aiSummary;
        aiQuestions = screening.aiQuestions;
      }
    }

    // Generate vector embedding
    const searchString = `${name} LinkedIn: ${linkedinUrl} skills: ${skills} education: ${education} summary: ${summary}`;
    const embeddingArray = await getEmbedding(searchString, session.tenantId);
    const embedding = JSON.stringify(embeddingArray);

    // Save Candidate
    const candidate = await db.candidate.create({
      data: {
        firstName,
        lastName,
        email: `${firstName.toLowerCase()}.${lastName.toLowerCase()}@linkedin-import.com`, // mock email
        phone: '+91 99999 99999', // fallback mock phone
        linkedinUrl,
        skills: Array.isArray(skills) ? skills.join(', ') : skills || '',
        experienceYears: parseInt(experienceYears) || 0,
        education: education || '',
        aiSummary,
        aiQuestions: JSON.stringify(aiQuestions),
        embedding,
        jobId: jobId || null,
        tenantId: session.tenantId,
        stage: 'SCREENING',
      },
    });

    // Log Activity
    await db.activityLog.create({
      data: {
        action: 'PARSE_RESUME',
        details: `Sourced candidate ${name} from LinkedIn for job (Match Score: ${matchScore}%)`,
        userId: session.userId,
        tenantId: session.tenantId,
      },
    });

    // Return successfully imported payload
    return NextResponse.json({
      success: true,
      message: 'Candidate successfully imported from LinkedIn!',
      candidate,
    });
  } catch (error: any) {
    console.error('LinkedIn Import API Error:', error);
    return NextResponse.json({ error: error.message || 'Internal Server Error' }, { status: 500 });
  }
}
