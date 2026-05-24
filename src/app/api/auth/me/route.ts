import { NextResponse } from 'next/server';
import { getAuthenticatedUser } from '@/lib/auth';
import db from '@/lib/db';

export async function GET() {
  try {
    const session = await getAuthenticatedUser();
    
    if (!session) {
      return NextResponse.json({ authenticated: false, error: 'Unauthorized' }, { status: 401 });
    }

    const tenant = await db.tenant.findUnique({
      where: { id: session.tenantId },
    });

    return NextResponse.json({
      authenticated: true,
      user: {
        id: session.userId,
        email: session.email,
        name: session.name,
        role: session.role,
        tenantId: session.tenantId,
        tenantName: session.tenantName,
        tenantSlug: session.tenantSlug,
        whiteLabel: tenant ? {
          customLogoUrl: tenant.customLogoUrl,
          customDomain: tenant.customDomain,
          emailSenderName: tenant.emailSenderName,
          emailBrandingColor: tenant.emailBrandingColor,
        } : null,
      },
    });
  } catch (error) {
    console.error('Session me API Error:', error);
    return NextResponse.json({ authenticated: false, error: 'Internal Server Error' }, { status: 500 });
  }
}
