import { NextResponse } from 'next/server';
import db from '@/lib/db';

export async function POST(request: Request) {
  try {
    const payload = await request.json();
    console.log('Voice webhook received payload:', JSON.stringify(payload));

    const { message, call } = payload;

    // Check if the event is a call completion event
    if (message && message.type === 'call.ended' || (call && call.status === 'ended')) {
      const vapiCallId = call.id;
      const duration = call.duration ? Math.round(call.duration) : 0;
      const recordingUrl = call.recordingUrl || null;
      const analysis = call.summary || call.analysis || 'Call completed successfully.';
      
      // Parse transcript from Vapi payload
      let transcriptArray: any[] = [];
      if (call.transcript) {
        // Vapi transcripts can be plain text or structured
        transcriptArray = [{ speaker: 'AI & Candidate', text: call.transcript }];
      } else if (payload.transcript) {
        transcriptArray = [{ speaker: 'AI & Candidate', text: payload.transcript }];
      }

      // Find the CallLog
      const callLog = await db.callLog.findFirst({
        where: { vapiCallId },
        include: { candidate: true },
      });

      if (callLog) {
        // Update Call Log
        await db.callLog.update({
          where: { id: callLog.id },
          data: {
            status: 'COMPLETED',
            duration,
            recordingUrl,
            transcript: transcriptArray.length > 0 ? JSON.stringify(transcriptArray) : null,
            analysis,
          },
        });

        // Parse AI response in analysis to see if they passed/failed
        let nextStage = 'INTERVIEW'; // default to scheduling interview
        if (analysis.toLowerCase().includes('reject') || analysis.toLowerCase().includes('not a fit')) {
          nextStage = 'REJECTED';
        }

        // Update Candidate stage
        await db.candidate.update({
          where: { id: callLog.candidateId },
          data: { stage: nextStage },
        });

        // Log Activity
        await db.activityLog.create({
          data: {
            action: 'TRIGGER_CALL',
            details: `AI Voice call completed for ${callLog.candidate.firstName} ${callLog.candidate.lastName} (Duration: ${duration}s, Next Stage: ${nextStage})`,
            tenantId: callLog.candidate.tenantId,
          },
        });
      }
    }

    return NextResponse.json({ success: true, received: true });
  } catch (error: any) {
    console.error('Voice Webhook API Error:', error);
    // Return 200 to webhook provider even if database fails so they don't retry endlessly, but log it
    return NextResponse.json({ error: error.message || 'Webhook processed with errors' }, { status: 200 });
  }
}
