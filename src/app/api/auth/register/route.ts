import { NextResponse } from 'next/server';
import db from '@/lib/db';
import { hashPassword, encryptJWT } from '@/lib/auth';

export async function POST(request: Request) {
  try {
    const { name, email, password, agencyName } = await request.json();

    if (!name || !email || !password || !agencyName) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    // Check if user already exists
    const existingUser = await db.user.findUnique({
      where: { email },
    });

    if (existingUser) {
      return NextResponse.json({ error: 'User with this email already exists' }, { status: 400 });
    }

    // Generate slug from agency name
    const slug = agencyName.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '') + '-' + Math.floor(1000 + Math.random() * 9000);

    // Create Tenant and User inside transaction
    const result = await db.$transaction(async (tx) => {
      const tenant = await tx.tenant.create({
        data: {
          name: agencyName,
          slug,
          emailSenderName: `${agencyName} Recruiting`,
        },
      });

      const passwordHash = await hashPassword(password);
      
      const user = await tx.user.create({
        data: {
          email,
          passwordHash,
          name,
          role: 'ADMIN',
          tenantId: tenant.id,
        },
      });

      // Log initial activity
      await tx.activityLog.create({
        data: {
          action: 'REGISTER_TENANT',
          details: `Agency workspace '${agencyName}' created by ${name}`,
          userId: user.id,
          tenantId: tenant.id,
        },
      });

      return { user, tenant };
    });

    // Encrypt JWT
    const token = await encryptJWT({
      userId: result.user.id,
      email: result.user.email,
      name: result.user.name,
      role: result.user.role,
      tenantId: result.tenant.id,
      tenantName: result.tenant.name,
      tenantSlug: result.tenant.slug,
    });

    // Set cookie
    const response = NextResponse.json({
      success: true,
      user: {
        id: result.user.id,
        email: result.user.email,
        name: result.user.name,
        role: result.user.role,
        tenantId: result.tenant.id,
        tenantName: result.tenant.name,
      },
    });

    response.cookies.set('auth_token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 60 * 60 * 24 * 7, // 7 days
      path: '/',
    });

    return response;
  } catch (error: any) {
    console.error('Registration API Error:', error);
    return NextResponse.json({ error: error.message || 'Internal Server Error' }, { status: 500 });
  }
}
