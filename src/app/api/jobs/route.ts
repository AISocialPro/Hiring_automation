import { NextResponse } from 'next/server';
import { getAuthenticatedUser } from '@/lib/auth';
import db from '@/lib/db';
import { getEmbedding } from '@/lib/openai';

export async function GET(request: Request) {
  try {
    const session = await getAuthenticatedUser();
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const jobId = searchParams.get('id');

    if (jobId) {
      const job = await db.job.findUnique({
        where: { id: jobId },
        include: {
          candidates: {
            select: { id: true, firstName: true, lastName: true, matchScore: true, stage: true }
          },
          campaigns: true,
        }
      });

      if (!job || job.tenantId !== session.tenantId) {
        return NextResponse.json({ error: 'Job not found' }, { status: 404 });
      }

      return NextResponse.json(job);
    }

    // List all jobs with candidate stage counts
    const jobs = await db.job.findMany({
      where: { tenantId: session.tenantId },
      orderBy: { createdAt: 'desc' },
      include: {
        _count: {
          select: { candidates: true }
        },
        candidates: {
          select: { stage: true }
        },
        campaigns: {
          select: { status: true, isSdrMode: true }
        }
      }
    });

    // Map counts dynamically
    const formattedJobs = jobs.map(job => {
      const counts = {
        APPLIED: 0,
        SCREENING: 0,
        INTERVIEW: 0,
        SELECTED: 0,
        REJECTED: 0
      };
      job.candidates.forEach(c => {
        const stage = c.stage as keyof typeof counts;
        if (counts[stage] !== undefined) {
          counts[stage]++;
        }
      });

      return {
        id: job.id,
        title: job.title,
        department: job.department,
        description: job.description,
        requirements: job.requirements,
        skills: job.skills,
        experienceMin: job.experienceMin,
        salaryMin: job.salaryMin,
        salaryMax: job.salaryMax,
        status: job.status,
        aiSummary: job.aiSummary,
        createdAt: job.createdAt,
        candidateCounts: counts,
        totalCandidates: job._count.candidates,
        activeCampaign: job.campaigns.find(c => c.status === 'RUNNING'),
      };
    });

    return NextResponse.json(formattedJobs);
  } catch (error: any) {
    console.error('Jobs GET Error:', error);
    return NextResponse.json({ error: error.message || 'Internal Server Error' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const session = await getAuthenticatedUser();
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { title, department, description, requirements, skills, experienceMin, salaryMin, salaryMax } = await request.json();

    if (!title || !department || !description || !requirements || !skills) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    // Auto-generate AI Summary using mock/real OpenAI
    const promptText = `Job Title: ${title}\nDescription: ${description}\nRequirements: ${requirements}`;
    let aiSummary = `This is a role for ${title} in the ${department} department, requiring skills in ${skills}.`;
    
    try {
      // Fetch OpenAI API Key from tenant or environment to create real summaries if available
      const apiKey = process.env.OPENAI_API_KEY;
      if (apiKey) {
        const response = await fetch('https://api.openai.com/v1/chat/completions', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${apiKey}`,
          },
          body: JSON.stringify({
            model: 'gpt-4o',
            messages: [
              {
                role: 'system',
                content: 'Summarize this job vacancy details into a single professional recruiter-focused summary of 2-3 sentences. Focus on the core qualifications and objective of the role.'
              },
              {
                role: 'user',
                content: promptText
              }
            ],
            temperature: 0.3,
            max_tokens: 150,
          }),
        });
        if (response.ok) {
          const data = await response.json();
          aiSummary = data.choices[0].message.content.trim();
        }
      }
    } catch (e) {
      console.error('Error generating AI job summary:', e);
    }

    // Generate vector embedding for title/description
    const embeddingArray = await getEmbedding(title + ' ' + description, session.tenantId);
    const embedding = JSON.stringify(embeddingArray);

    // Create Job
    const job = await db.job.create({
      data: {
        title,
        department,
        description,
        requirements,
        skills,
        experienceMin: parseInt(experienceMin) || 0,
        salaryMin: salaryMin ? parseInt(salaryMin) : null,
        salaryMax: salaryMax ? parseInt(salaryMax) : null,
        aiSummary,
        embedding,
        tenantId: session.tenantId,
      }
    });

    // Log activity
    await db.activityLog.create({
      data: {
        action: 'CREATE_JOB',
        details: `${session.name} created job: ${title}`,
        userId: session.userId,
        tenantId: session.tenantId,
      }
    });

    return NextResponse.json({ success: true, job });
  } catch (error: any) {
    console.error('Job Create POST Error:', error);
    return NextResponse.json({ error: error.message || 'Internal Server Error' }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  try {
    const session = await getAuthenticatedUser();
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id, title, department, description, requirements, skills, experienceMin, salaryMin, salaryMax, status } = await request.json();

    if (!id) {
      return NextResponse.json({ error: 'Job ID is required' }, { status: 400 });
    }

    const existingJob = await db.job.findUnique({
      where: { id },
    });

    if (!existingJob || existingJob.tenantId !== session.tenantId) {
      return NextResponse.json({ error: 'Job not found' }, { status: 404 });
    }

    // Update Embedding if title or description changed
    let embedding = existingJob.embedding;
    if ((title && title !== existingJob.title) || (description && description !== existingJob.description)) {
      const embeddingArray = await getEmbedding((title || existingJob.title) + ' ' + (description || existingJob.description), session.tenantId);
      embedding = JSON.stringify(embeddingArray);
    }

    const updatedJob = await db.job.update({
      where: { id },
      data: {
        title: title !== undefined ? title : existingJob.title,
        department: department !== undefined ? department : existingJob.department,
        description: description !== undefined ? description : existingJob.description,
        requirements: requirements !== undefined ? requirements : existingJob.requirements,
        skills: skills !== undefined ? skills : existingJob.skills,
        experienceMin: experienceMin !== undefined ? parseInt(experienceMin) : existingJob.experienceMin,
        salaryMin: salaryMin !== undefined ? (salaryMin ? parseInt(salaryMin) : null) : existingJob.salaryMin,
        salaryMax: salaryMax !== undefined ? (salaryMax ? parseInt(salaryMax) : null) : existingJob.salaryMax,
        status: status !== undefined ? status : existingJob.status,
        embedding,
      }
    });

    return NextResponse.json({ success: true, job: updatedJob });
  } catch (error: any) {
    console.error('Job Update Error:', error);
    return NextResponse.json({ error: error.message || 'Internal Server Error' }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  try {
    const session = await getAuthenticatedUser();
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');

    if (!id) {
      return NextResponse.json({ error: 'Job ID is required' }, { status: 400 });
    }

    const job = await db.job.findUnique({
      where: { id },
    });

    if (!job || job.tenantId !== session.tenantId) {
      return NextResponse.json({ error: 'Job not found' }, { status: 404 });
    }

    await db.job.delete({
      where: { id },
    });

    // Log activity
    await db.activityLog.create({
      data: {
        action: 'DELETE_JOB',
        details: `${session.name} deleted job: ${job.title}`,
        userId: session.userId,
        tenantId: session.tenantId,
      }
    });

    return NextResponse.json({ success: true, message: 'Job deleted successfully' });
  } catch (error: any) {
    console.error('Job Delete Error:', error);
    return NextResponse.json({ error: error.message || 'Internal Server Error' }, { status: 500 });
  }
}
