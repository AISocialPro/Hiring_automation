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
    const id = searchParams.get('id');
    const jobId = searchParams.get('jobId');
    const stage = searchParams.get('stage');
    const query = searchParams.get('query');

    // GET single candidate details
    if (id) {
      const candidate = await db.candidate.findUnique({
        where: { id },
        include: {
          job: {
            select: { id: true, title: true, department: true }
          },
          callLogs: {
            orderBy: { createdAt: 'desc' }
          },
          messageLogs: {
            orderBy: { sentAt: 'desc' }
          },
          interviews: {
            orderBy: { dateTime: 'desc' }
          }
        }
      });

      if (!candidate || candidate.tenantId !== session.tenantId) {
        return NextResponse.json({ error: 'Candidate not found' }, { status: 404 });
      }

      return NextResponse.json(candidate);
    }

    // Filters for listing
    const where: any = { tenantId: session.tenantId };
    
    if (jobId) where.jobId = jobId;
    if (stage) where.stage = stage;
    
    if (query) {
      where.OR = [
        { firstName: { contains: query } },
        { lastName: { contains: query } },
        { email: { contains: query } },
        { skills: { contains: query } },
        { education: { contains: query } },
      ];
    }

    const candidates = await db.candidate.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      include: {
        job: {
          select: { id: true, title: true }
        }
      }
    });

    return NextResponse.json(candidates);
  } catch (error: any) {
    console.error('Candidates GET Error:', error);
    return NextResponse.json({ error: error.message || 'Internal Server Error' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const session = await getAuthenticatedUser();
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { firstName, lastName, email, phone, linkedinUrl, skills, experienceYears, education, jobId } = await request.json();

    if (!firstName || !lastName || !email || !phone) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    // Calculate embedding for search index matching
    const embeddingArray = await getEmbedding(`${firstName} ${lastName} skills: ${skills} education: ${education}`, session.tenantId);
    const embedding = JSON.stringify(embeddingArray);

    const candidate = await db.candidate.create({
      data: {
        firstName,
        lastName,
        email,
        phone,
        linkedinUrl: linkedinUrl || null,
        skills: skills || '',
        experienceYears: parseInt(experienceYears) || 0,
        education: education || '',
        embedding,
        jobId: jobId || null,
        tenantId: session.tenantId,
      }
    });

    // Log Activity
    await db.activityLog.create({
      data: {
        action: 'CREATE_CANDIDATE',
        details: `${session.name} manually added candidate: ${firstName} ${lastName}`,
        userId: session.userId,
        tenantId: session.tenantId,
      }
    });

    return NextResponse.json({ success: true, candidate });
  } catch (error: any) {
    console.error('Candidate Create POST Error:', error);
    return NextResponse.json({ error: error.message || 'Internal Server Error' }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  try {
    const session = await getAuthenticatedUser();
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id, firstName, lastName, email, phone, stage, skills, experienceYears, education, jobId } = await request.json();

    if (!id) {
      return NextResponse.json({ error: 'Candidate ID is required' }, { status: 400 });
    }

    const candidate = await db.candidate.findUnique({
      where: { id },
    });

    if (!candidate || candidate.tenantId !== session.tenantId) {
      return NextResponse.json({ error: 'Candidate not found' }, { status: 404 });
    }

    // Log if stage changed
    if (stage && stage !== candidate.stage) {
      await db.activityLog.create({
        data: {
          action: 'UPDATE_STAGE',
          details: `${session.name} moved candidate ${candidate.firstName} ${candidate.lastName} to stage ${stage}`,
          userId: session.userId,
          tenantId: session.tenantId,
        }
      });
      
      // Auto-trigger SDR integrations if stage moved to Selected/Rejected
      if (stage === 'REJECTED') {
        // Queue automated rejection email log
        await db.messageLog.create({
          data: {
            candidateId: candidate.id,
            type: 'EMAIL',
            status: 'SENT',
            body: `Dear ${candidate.firstName},\n\nThank you for your interest in the position. We have reviewed your application and, unfortunately, we have decided to move forward with other candidates at this time.\n\nWe wish you all the best in your career search.\n\nWarm regards,\nHireFlow Recruiter Desk`,
          }
        });
      }
    }

    const updatedCandidate = await db.candidate.update({
      where: { id },
      data: {
        firstName: firstName !== undefined ? firstName : candidate.firstName,
        lastName: lastName !== undefined ? lastName : candidate.lastName,
        email: email !== undefined ? email : candidate.email,
        phone: phone !== undefined ? phone : candidate.phone,
        stage: stage !== undefined ? stage : candidate.stage,
        skills: skills !== undefined ? skills : candidate.skills,
        experienceYears: experienceYears !== undefined ? parseInt(experienceYears) : candidate.experienceYears,
        education: education !== undefined ? education : candidate.education,
        jobId: jobId !== undefined ? (jobId ? jobId : null) : candidate.jobId,
      }
    });

    return NextResponse.json({ success: true, candidate: updatedCandidate });
  } catch (error: any) {
    console.error('Candidate Update Error:', error);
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
      return NextResponse.json({ error: 'Candidate ID is required' }, { status: 400 });
    }

    const candidate = await db.candidate.findUnique({
      where: { id },
    });

    if (!candidate || candidate.tenantId !== session.tenantId) {
      return NextResponse.json({ error: 'Candidate not found' }, { status: 404 });
    }

    await db.candidate.delete({
      where: { id },
    });

    // Log Activity
    await db.activityLog.create({
      data: {
        action: 'DELETE_CANDIDATE',
        details: `${session.name} deleted candidate: ${candidate.firstName} ${candidate.lastName}`,
        userId: session.userId,
        tenantId: session.tenantId,
      }
    });

    return NextResponse.json({ success: true, message: 'Candidate deleted successfully' });
  } catch (error: any) {
    console.error('Candidate Delete Error:', error);
    return NextResponse.json({ error: error.message || 'Internal Server Error' }, { status: 500 });
  }
}
