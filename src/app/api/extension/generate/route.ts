import { NextResponse } from 'next/server';
import { getAuthenticatedUser } from '@/lib/auth';
import db from '@/lib/db';

// Simple Helper to fetch OpenAI API Key
async function getApiKey(tenantId?: string): Promise<string | null> {
  if (tenantId) {
    try {
      const integration = await db.integration.findFirst({
        where: { tenantId, provider: 'OPENAI', isActive: true },
      });
      if (integration) {
        const creds = JSON.parse(integration.credentials);
        if (creds.apiKey) return creds.apiKey;
      }
    } catch (e) {
      console.error('Error reading tenant OpenAI key:', e);
    }
  }
  return process.env.OPENAI_API_KEY || null;
}

export async function POST(request: Request) {
  try {
    const session = await getAuthenticatedUser();
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { query } = await request.json();
    if (!query || !query.trim()) {
      return NextResponse.json({ error: 'Search query is required' }, { status: 400 });
    }

    const apiKey = await getApiKey(session.tenantId);

    if (apiKey) {
      try {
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
                content: `You are a LinkedIn profile generation tool. Generate a highly realistic LinkedIn profile based on the user's search query.
                Return ONLY a valid JSON object matching this schema:
                {
                  "name": "Full Name",
                  "title": "Current Job Title at Company",
                  "linkedinUrl": "https://linkedin.com/in/vanity-url",
                  "skills": "Comma-separated list of 5-8 relevant skills",
                  "experienceYears": "Number representing years of experience (e.g. 5)",
                  "education": "Degree, Major, and University",
                  "summary": "Professional summary of 2-3 sentences.",
                  "photo": "Use a single emoji representing the candidate (e.g., 👨‍💻, 👩‍💻, 👨‍💼, 👩‍💼, 👩‍🔬, 👨‍🎨)"
                }
                Do not include any markdown fences or explanation. Only return raw JSON. Output must be in English.`
              },
              {
                role: 'user',
                content: `Generate a profile for query: "${query}"`,
              }
            ],
            response_format: { type: 'json_object' },
            temperature: 0.7,
          }),
        });

        if (response.ok) {
          const data = await response.json();
          const resultText = data.choices[0].message.content;
          const profile = JSON.parse(resultText);
          return NextResponse.json({ success: true, profile });
        }
      } catch (err) {
        console.error('Failed to generate profile using OpenAI:', err);
      }
    }

    // Fallback: Client-side local generator
    const nameMatch = query.match(/([A-Z][a-z]+)\s+([A-Z][a-z]+)/);
    const firstName = nameMatch ? nameMatch[1] : 'Vijay';
    const lastName = nameMatch ? nameMatch[2] : 'Sharma';
    const fullName = nameMatch ? `${firstName} ${lastName}` : query;

    // Detect skills from query
    const skillList = ['react', 'next.js', 'typescript', 'javascript', 'node.js', 'python', 'django', 'aws', 'postgresql', 'prisma', 'tailwind', 'figma', 'product design', 'ml', 'ai'];
    const detectedSkills: string[] = [];
    const lowercaseQuery = query.toLowerCase();
    skillList.forEach(s => {
      if (lowercaseQuery.includes(s)) {
        detectedSkills.push(s.split(' ').map((w: string) => w.charAt(0).toUpperCase() + w.slice(1)).join(' '));
      }
    });

    if (detectedSkills.length === 0) {
      detectedSkills.push('Software Engineering', 'System Design', 'JavaScript', 'SQL');
    }

    const title = detectedSkills.includes('Product Design') || detectedSkills.includes('Figma')
      ? `Senior Product Designer at DesignHub`
      : `Senior Software Engineer at TechCorp`;

    const profile = {
      name: fullName,
      title: title,
      linkedinUrl: `https://linkedin.com/in/${fullName.toLowerCase().replace(/\s+/g, '-')}-mock`,
      skills: detectedSkills.join(', '),
      experienceYears: '6',
      education: 'B.Tech in Computer Science, Delhi Technological University',
      summary: `Dedicated professional specializing in ${detectedSkills.slice(0, 3).join(', ')}. Proven track record of delivering scalable web layouts, optimizing dashboard operations, and leading product integration scopes.`,
      photo: Math.random() > 0.5 ? '👩‍💻' : '👨‍💻'
    };

    return NextResponse.json({ success: true, profile });
  } catch (error: any) {
    console.error('Generate Profile API Error:', error);
    return NextResponse.json({ error: error.message || 'Internal Server Error' }, { status: 500 });
  }
}
