import db from './db';

export interface ParsedResume {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  skills: string[]; // array of skills
  experienceYears: number;
  education: string;
  aiSummary: string;
}

export interface ScreeningResult {
  matchScore: number; // 0 to 100
  aiSummary: string; // analysis of candidate fit
  aiQuestions: string[]; // custom interview questions
}

// Simple Helper to fetch OpenAI API Key for a tenant or environment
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

// 1. Parse Resume Text using GPT-4o
export async function parseResume(resumeText: string, tenantId?: string): Promise<ParsedResume> {
  const apiKey = await getApiKey(tenantId);

  if (!apiKey) {
    console.warn('OPENAI_API_KEY is not configured. Falling back to structured mock-parser logic.');
    return simulateResumeParsing(resumeText);
  }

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
            content: `You are an expert AI recruiter. Parse the provided resume text and extract the candidate details in JSON format.
            Return ONLY a valid JSON object matching this schema:
            {
              "firstName": "string",
              "lastName": "string",
              "email": "string",
              "phone": "string",
              "skills": ["string", "string"],
              "experienceYears": number,
              "education": "string",
              "aiSummary": "string (1-2 sentences summarizing their career and profile)"
            }
            Do not include any markdown fences or explanation. Only return raw JSON.`
          },
          {
            role: 'user',
            content: resumeText,
          }
        ],
        response_format: { type: 'json_object' },
        temperature: 0.2,
      }),
    });

    if (!response.ok) {
      throw new Error(`OpenAI API responded with status ${response.status}`);
    }

    const data = await response.json();
    const resultText = data.choices[0].message.content;
    return JSON.parse(resultText) as ParsedResume;
  } catch (error) {
    console.error('Error calling OpenAI for resume parsing:', error);
    return simulateResumeParsing(resumeText);
  }
}

// 2. Screen Candidate against Job Description using GPT-4o
export async function screenCandidate(
  jobTitle: string,
  jobDescription: string,
  resumeText: string,
  tenantId?: string
): Promise<ScreeningResult> {
  const apiKey = await getApiKey(tenantId);

  if (!apiKey) {
    console.warn('OPENAI_API_KEY is not configured. Falling back to local screening scoring logic.');
    return simulateScreening(jobTitle, jobDescription, resumeText);
  }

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
            content: `You are an elite talent acquisition partner. Evaluate the candidate's resume against the Job details.
            Score the match from 0 to 100 based on skill relevance, experience level, and education.
            Provide a short evaluation summary and generate 3 custom technical interview questions designed specifically for this candidate.
            Return ONLY a valid JSON object matching this schema:
            {
              "matchScore": number,
              "aiSummary": "string",
              "aiQuestions": ["string", "string", "string"]
            }
            Do not include markdown wrappers or code blocks. Only output raw JSON.`
          },
          {
            role: 'user',
            content: `Job Title: ${jobTitle}\nJob Description: ${jobDescription}\n\nCandidate Resume:\n${resumeText}`,
          }
        ],
        response_format: { type: 'json_object' },
        temperature: 0.3,
      }),
    });

    if (!response.ok) {
      throw new Error(`OpenAI API responded with status ${response.status}`);
    }

    const data = await response.json();
    const resultText = data.choices[0].message.content;
    return JSON.parse(resultText) as ScreeningResult;
  } catch (error) {
    console.error('Error calling OpenAI for screening:', error);
    return simulateScreening(jobTitle, jobDescription, resumeText);
  }
}

// 3. Generate Embedding using text-embedding-3-small (1536 dimensions)
export async function getEmbedding(text: string, tenantId?: string): Promise<number[]> {
  const apiKey = await getApiKey(tenantId);

  if (!apiKey) {
    // Generate a pseudo-embedding based on string hashes for local similarity comparisons if API keys are missing
    return generateMockEmbedding(text);
  }

  try {
    const response = await fetch('https://api.openai.com/v1/embeddings', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        input: text.replace(/\n/g, ' '),
        model: 'text-embedding-3-small',
      }),
    });

    if (!response.ok) {
      throw new Error(`OpenAI Embeddings responded with status ${response.status}`);
    }

    const data = await response.json();
    return data.data[0].embedding;
  } catch (error) {
    console.error('Error creating OpenAI embedding:', error);
    return generateMockEmbedding(text);
  }
}

// Cosine Similarity between two numeric vectors
export function cosineSimilarity(vecA: number[], vecB: number[]): number {
  if (vecA.length !== vecB.length) return 0;
  let dotProduct = 0;
  let normA = 0;
  let normB = 0;
  for (let i = 0; i < vecA.length; i++) {
    dotProduct += vecA[i] * vecB[i];
    normA += vecA[i] * vecA[i];
    normB += vecB[i] * vecB[i];
  }
  if (normA === 0 || normB === 0) return 0;
  return dotProduct / (Math.sqrt(normA) * Math.sqrt(normB));
}

// --- Simulators for Out-of-the-Box Operation without API keys ---

function simulateResumeParsing(text: string): ParsedResume {
  const lowercase = text.toLowerCase();
  
  // Extract Name
  let firstName = 'John';
  let lastName = 'Doe';
  const nameMatch = text.match(/([A-Z][a-z]+)\s+([A-Z][a-z]+)/);
  if (nameMatch) {
    firstName = nameMatch[1];
    lastName = nameMatch[2];
  }

  // Extract Email
  let email = 'candidate@gmail.com';
  const emailMatch = text.match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/);
  if (emailMatch) email = emailMatch[0];

  // Extract Phone
  let phone = '+91 98765 43210';
  const phoneMatch = text.match(/[\+]?[0-9\s-]{10,15}/);
  if (phoneMatch) phone = phoneMatch[0].trim();

  // Parse Skills
  const skillKeywords = [
    'react', 'next.js', 'typescript', 'javascript', 'node.js', 'express', 
    'python', 'django', 'postgresql', 'mongodb', 'docker', 'aws', 'kubernetes',
    'figma', 'product design', 'tailwind', 'graphql', 'prisma', 'vue', 'angular'
  ];
  const skills: string[] = [];
  skillKeywords.forEach(skill => {
    if (lowercase.includes(skill)) {
      skills.push(skill.split(' ').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' '));
    }
  });

  if (skills.length === 0) {
    skills.push('Software Engineering', 'Problem Solving');
  }

  // Experience
  let experienceYears = 3;
  const expMatch = text.match(/(\d+)\+?\s*years?/i);
  if (expMatch) experienceYears = parseInt(expMatch[1]);

  // Education
  let education = 'B.Tech in Computer Science';
  if (lowercase.includes('master') || lowercase.includes('m.tech') || lowercase.includes('ms')) {
    education = 'M.Tech / Master of Science in Computer Science';
  } else if (lowercase.includes('bsc') || lowercase.includes('bachelor')) {
    education = 'B.Sc in Software Engineering';
  }

  return {
    firstName,
    lastName,
    email,
    phone,
    skills,
    experienceYears,
    education,
    aiSummary: `${firstName} ${lastName} is a skilled professional with ${experienceYears} years of experience specializing in ${skills.slice(0, 3).join(', ')}.`,
  };
}

function simulateScreening(jobTitle: string, jobDescription: string, resumeText: string): ScreeningResult {
  const resume = resumeText.toLowerCase();
  const desc = jobDescription.toLowerCase();
  
  // Quick matching count
  const keywords = ['react', 'nextjs', 'next.js', 'typescript', 'node', 'javascript', 'python', 'aws', 'postgresql', 'prisma', 'designer', 'product'];
  let matched = 0;
  let total = 0;
  
  keywords.forEach(word => {
    if (desc.includes(word)) {
      total++;
      if (resume.includes(word)) {
        matched++;
      }
    }
  });

  let matchScore = 60; // baseline
  if (total > 0) {
    matchScore = Math.round((matched / total) * 40) + 50; // scales from 50 to 90
  }
  
  // Custom bonus for experience match
  if (desc.includes('senior') && (resume.includes('senior') || resume.includes('lead') || resume.includes('5+ years'))) {
    matchScore = Math.min(matchScore + 10, 98);
  }

  return {
    matchScore,
    aiSummary: `Candidate matches key job parameters with a score of ${matchScore}%. They show solid capabilities in technologies related to the role, though further inquiry is recommended on complex architecture designs.`,
    aiQuestions: [
      `Can you explain your experience building scalable applications using tools mentioned in your profile?`,
      `How do you handle performance optimization and bundle sizing in modern frontend applications?`,
      `Describe a time you solved a challenging production bug and how you mitigated it.`,
    ]
  };
}

// Generate pseudo-random, deterministically hash-based embeddings (1536 dim)
function generateMockEmbedding(text: string): number[] {
  const embedding: number[] = [];
  const lowercase = text.toLowerCase();
  
  // Generate 1536 values
  for (let i = 0; i < 1536; i++) {
    // Generate deterministic values between -1 and 1 based on text hash
    let hash = 0;
    const str = lowercase + i;
    for (let j = 0; j < str.length; j++) {
      hash = str.charCodeAt(j) + ((hash << 5) - hash);
    }
    embedding.push(Math.sin(hash));
  }
  
  // Normalize vector to length 1
  const magnitude = Math.sqrt(embedding.reduce((sum, val) => sum + val * val, 0));
  return embedding.map(val => val / magnitude);
}
