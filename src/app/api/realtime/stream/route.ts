import { NextResponse } from 'next/server';
import { decryptJWT } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const token = searchParams.get('token');

  if (!token) {
    return new Response('Unauthorized', { status: 401 });
  }

  const session = await decryptJWT(token);
  if (!session) {
    return new Response('Unauthorized', { status: 401 });
  }

  const encoder = new TextEncoder();

  // Create response stream
  const customStream = new ReadableStream({
    async start(controller) {
      // Send initial connection event
      controller.enqueue(
        encoder.encode(`event: connected\ndata: ${JSON.stringify({ message: 'Connected to HireFlow Realtime Stream' })}\n\n`)
      );

      // Periodically push heartbeat and mock events for demonstration
      let iteration = 0;
      const interval = setInterval(() => {
        iteration++;

        // Send periodic heartbeat to keep connection alive
        controller.enqueue(encoder.encode(`event: heartbeat\ndata: ${JSON.stringify({ time: new Date().toISOString() })}\n\n`));

        // Simulate real-time alerts for investor-wow factor (every 3rd iteration)
        if (iteration === 2) {
          controller.enqueue(
            encoder.encode(
              `event: notification\ndata: ${JSON.stringify({
                id: 'notif-1',
                title: 'AI SDR Autopilot Active',
                message: 'Outbound WhatsApp reminder successfully delivered to Rohan Sharma.',
                type: 'info',
              })}\n\n`
            )
          );
        } else if (iteration === 4) {
          controller.enqueue(
            encoder.encode(
              `event: notification\ndata: ${JSON.stringify({
                id: 'notif-2',
                title: 'AI Screening Complete',
                message: 'LinkedIn Candidate imported. Fit score computed: 91%.',
                type: 'success',
              })}\n\n`
            )
          );
        } else if (iteration === 6) {
          controller.enqueue(
            encoder.encode(
              `event: notification\ndata: ${JSON.stringify({
                id: 'notif-3',
                title: 'AI Call Completed',
                message: 'Pre-screening voice call with Kabir Mehta finished. Recommendation: Shortlist.',
                type: 'success',
              })}\n\n`
            )
          );
        }
      }, 15000); // every 15s

      // Handle close
      request.signal.addEventListener('abort', () => {
        clearInterval(interval);
        controller.close();
      });
    },
  });

  return new Response(customStream, {
    headers: {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache',
      'Connection': 'keep-alive',
    },
  });
}
