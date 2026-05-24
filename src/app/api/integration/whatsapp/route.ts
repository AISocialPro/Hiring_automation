import { NextResponse } from 'next/server';
import { getAuthenticatedUser } from '@/lib/auth';
import db from '@/lib/db';

export async function POST(request: Request) {
  try {
    const session = await getAuthenticatedUser();
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { candidateId, body, type = 'WHATSAPP' } = await request.json();

    if (!candidateId || !body) {
      return NextResponse.json({ error: 'Candidate ID and body message are required' }, { status: 400 });
    }

    const candidate = await db.candidate.findUnique({
      where: { id: candidateId },
    });

    if (!candidate || candidate.tenantId !== session.tenantId) {
      return NextResponse.json({ error: 'Candidate not found' }, { status: 404 });
    }

    let apiSent = false;

    // Check Meta WhatsApp API key in database settings
    if (type === 'WHATSAPP') {
      const integration = await db.integration.findFirst({
        where: { tenantId: session.tenantId, provider: 'WHATSAPP', isActive: true },
      });

      if (integration) {
        try {
          const creds = JSON.parse(integration.credentials);
          if (creds.phoneNumberId && creds.accessToken) {
            // Call WhatsApp Cloud API endpoint
            const response = await fetch(`https://graph.facebook.com/v19.0/${creds.phoneNumberId}/messages`, {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${creds.accessToken}`,
              },
              body: JSON.stringify({
                messaging_product: 'whatsapp',
                recipient_type: 'individual',
                to: candidate.phone,
                type: 'text',
                text: {
                  preview_url: false,
                  body: body,
                },
              }),
            });

            if (response.ok) {
              apiSent = true;
            }
          }
        } catch (e) {
          console.error('Error sending WhatsApp Cloud API payload:', e);
        }
      }
    }

    // Create message log
    const messageLog = await db.messageLog.create({
      data: {
        candidateId,
        type,
        body,
        status: apiSent ? 'DELIVERED' : 'SENT',
      },
    });

    // Log Activity
    await db.activityLog.create({
      data: {
        action: 'SEND_OUTREACH',
        details: `Sent ${type} outreach message to candidate ${candidate.firstName} ${candidate.lastName}`,
        userId: session.userId,
        tenantId: session.tenantId,
      },
    });

    return NextResponse.json({
      success: true,
      apiSent,
      messageLog,
    });
  } catch (error: any) {
    console.error('Outreach API Error:', error);
    return NextResponse.json({ error: error.message || 'Internal Server Error' }, { status: 500 });
  }
}
