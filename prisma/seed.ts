import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

// Pseudo-random deterministic embedding generator (1536 dim) matching lib/openai.ts
function generateMockEmbedding(text: string): string {
  const embedding: number[] = [];
  const lowercase = text.toLowerCase();
  for (let i = 0; i < 1536; i++) {
    let hash = 0;
    const str = lowercase + i;
    for (let j = 0; j < str.length; j++) {
      hash = str.charCodeAt(j) + ((hash << 5) - hash);
    }
    embedding.push(Math.sin(hash));
  }
  const magnitude = Math.sqrt(embedding.reduce((sum, val) => sum + val * val, 0));
  const normVec = embedding.map(val => val / magnitude);
  return JSON.stringify(normVec);
}

async function main() {
  console.log('Cleaning up existing database records...');
  
  // Clean up database tables in referential integrity order (dependents first)
  await prisma.activityLog.deleteMany();
  await prisma.callLog.deleteMany();
  await prisma.messageLog.deleteMany();
  await prisma.interview.deleteMany();
  await prisma.candidate.deleteMany();
  await prisma.outboundCampaign.deleteMany();
  await prisma.job.deleteMany();
  await prisma.integration.deleteMany();
  await prisma.user.deleteMany();
  await prisma.tenant.deleteMany();

  console.log('Database cleared. Seeding database...');

  // Hash password
  const passwordHash = await bcrypt.hash('password123', 10);

  // 1. Create Tenant (Agency Workspace)
  const tenant = await prisma.tenant.upsert({
    where: { slug: 'hireflow-agency' },
    update: {},
    create: {
      name: 'HireFlow Agency Solutions',
      slug: 'hireflow-agency',
      plan: 'PRO',
      subscriptionStatus: 'ACTIVE',
      emailSenderName: 'HireFlow HR Autopilot',
      emailBrandingColor: '#4f46e5', // indigo-600
    },
  });

  console.log(`Created Tenant: ${tenant.name} (${tenant.id})`);

  // 2. Create Users (Recruiters)
  const admin = await prisma.user.upsert({
    where: { email: 'admin@hireflow.com' },
    update: {},
    create: {
      email: 'admin@hireflow.com',
      passwordHash,
      name: 'Alex Rivera',
      role: 'ADMIN',
      tenantId: tenant.id,
    },
  });

  const recruiter = await prisma.user.upsert({
    where: { email: 'recruiter@hireflow.com' },
    update: {},
    create: {
      email: 'recruiter@hireflow.com',
      passwordHash,
      name: 'Sarah Chen',
      role: 'RECRUITER',
      tenantId: tenant.id,
    },
  });

  const viewer = await prisma.user.upsert({
    where: { email: 'viewer@hireflow.com' },
    update: {},
    create: {
      email: 'viewer@hireflow.com',
      passwordHash,
      name: 'James Carter',
      role: 'VIEWER',
      tenantId: tenant.id,
    },
  });

  console.log('Created Users: Alex, Sarah, James');

  // 3. Create Jobs
  const reactJob = await prisma.job.create({
    data: {
      title: 'Senior Frontend Engineer (React/Next.js)',
      department: 'Engineering',
      description: 'We are looking for a Senior Frontend Engineer to lead our next-gen product development. You will build highly responsive interfaces using React, Next.js, TailwindCSS, and Framer Motion, and design complex frontend application architectures.',
      requirements: '- 5+ years of software engineering experience\n- Advanced knowledge of React, TypeScript, and state management\n- Strong experience with TailwindCSS and responsive UI design\n- Experience building Server-Side Rendered (SSR) applications with Next.js',
      skills: 'React, Next.js, TypeScript, Tailwind CSS, Javascript, State Management',
      experienceMin: 5,
      salaryMin: 90000,
      salaryMax: 130000,
      status: 'ACTIVE',
      aiSummary: 'A senior frontend engineering role focused on modern React/Next.js architectures, complex UI animations, and design system scaling. Ideal for a 5+ year expert in TypeScript and Tailwind.',
      embedding: generateMockEmbedding('Senior Frontend Engineer (React/Next.js) engineering typescript next.js tailwindcss react'),
      tenantId: tenant.id,
    },
  });

  const aiJob = await prisma.job.create({
    data: {
      title: 'AI Research & Integration Engineer',
      department: 'AI & Core Research',
      description: 'Join our AI team to build, fine-tune, and deploy agentic AI pipelines. You will lead OpenAI GPT integrations, vector similarity database systems (pinecone/pgvector), and develop LLM orchestration tools like LangChain or LlamaIndex.',
      requirements: '- 3+ years of experience with Python and ML models\n- Strong hands-on experience integrating LLM API endpoints (OpenAI, Anthropic)\n- Knowledge of Vector search, embeddings, and similarity ranking\n- Experience deploying scalable Node/Python background processors',
      skills: 'Python, OpenAI API, LangChain, Embeddings, Vector Search, Machine Learning',
      experienceMin: 3,
      salaryMin: 110000,
      salaryMax: 160000,
      status: 'ACTIVE',
      aiSummary: 'An AI engineering role focusing on Large Language Model integrations, agent orchestration frameworks, and embedding searches. Requires Python expertise and vector similarity DB knowledge.',
      embedding: generateMockEmbedding('AI Research & Integration Engineer python ml openai vector embeddings langhain'),
      tenantId: tenant.id,
    },
  });

  const designJob = await prisma.job.create({
    data: {
      title: 'Senior Product Designer',
      department: 'Design',
      description: 'Looking for a Senior Product Designer to establish our SaaS application design language. You will create Figma mockups, interactive prototypes, and collaborate directly with engineers to build beautiful glassmorphic and minimal interfaces.',
      requirements: '- 4+ years of product design experience in SaaS\n- Master-level command of Figma, auto-layouts, and component libraries\n- Deep understanding of visual aesthetics, dark modes, and micro-interactions\n- Ability to write basic CSS is a plus',
      skills: 'Figma, UI/UX Design, Visual Design, Prototyping, Wireframing',
      experienceMin: 4,
      salaryMin: 80000,
      salaryMax: 110000,
      status: 'ACTIVE',
      aiSummary: 'A senior design position to lead Figma libraries and SaaS aesthetics. Strong focus on micro-interactions, dark modes, and developer handoffs.',
      embedding: generateMockEmbedding('Senior Product Designer figma ui/ux design visual prototyping wireframes'),
      tenantId: tenant.id,
    },
  });

  console.log('Created Jobs: React, AI, Product Design');

  // 4. Create Candidates
  const candidatesData = [
    {
      firstName: 'Rohan',
      lastName: 'Sharma',
      email: 'rohan.sharma@example.com',
      phone: '+91 98213 45678',
      linkedinUrl: 'https://linkedin.com/in/rohansharme-dev',
      skills: 'React, TypeScript, Next.js, Redux, Tailwind CSS, Webpack',
      experienceYears: 6,
      education: 'B.Tech in Computer Science from IIT Delhi',
      matchScore: 95,
      stage: 'INTERVIEW',
      aiSummary: 'Rohan is a seasoned React engineer with 6 years of experience building high-performance SPAs. Outstanding UI/UX skills and solid knowledge of SSR.',
      aiQuestions: JSON.stringify([
        'How do you manage complex asynchronous states in Next.js Server Components vs Client Components?',
        'Describe how you optimized a slow React dashboard app to achieve a 95+ Lighthouse score.',
        'What is your approach to structuring shared Tailwind styles inside a large enterprise repo?'
      ]),
      resumeText: 'Rohan Sharma. Senior Frontend Developer. 6 years experience. Expert in React, TypeScript, Next.js, Tailwind CSS. Education: B.Tech IIT Delhi. Worked at TechScale (built next-gen dashboards, optimized render times by 40%) and DevLogic (led React migration).',
      jobId: reactJob.id,
    },
    {
      firstName: 'Priya',
      lastName: 'Patel',
      email: 'priya.patel@example.com',
      phone: '+91 99123 48765',
      linkedinUrl: 'https://linkedin.com/in/priyapatel-ui',
      skills: 'React, Javascript, Tailwind CSS, HTML5, CSS3, Figma',
      experienceYears: 4,
      education: 'B.E in Information Technology from Mumbai University',
      matchScore: 82,
      stage: 'SCREENING',
      aiSummary: 'Priya has 4 years of frontend experience. Strong in CSS/Tailwind and React components, but lacks deep SSR/Next.js experience.',
      aiQuestions: JSON.stringify([
        'Can you build complex responsive grids using TailwindCSS grid utilities?',
        'How do you handle state propagation in React across deeply nested component structures?',
        'What are the performance differences between CSS transitions and Framer Motion?'
      ]),
      resumeText: 'Priya Patel. UI Developer with 4 years experience. Skills: React, CSS, HTML, Tailwind CSS, Javascript, Figma. Education: Mumbai University. Build beautiful landing pages and dashboard widgets with responsive grids.',
      jobId: reactJob.id,
    },
    {
      firstName: 'Kabir',
      lastName: 'Mehta',
      email: 'kabir.mehta@example.com',
      phone: '+91 91723 99887',
      linkedinUrl: 'https://linkedin.com/in/kabir-mehta-ai',
      skills: 'Python, OpenAI, PyTorch, LangChain, PostgreSQL, FastAPI',
      experienceYears: 4,
      education: 'M.S. in Artificial Intelligence from IIIT Hyderabad',
      matchScore: 92,
      stage: 'INTERVIEW',
      aiSummary: 'Kabir is an excellent AI engineer specializing in LLM integrations. Deep familiarity with LangChain agents and vector databases.',
      aiQuestions: JSON.stringify([
        'How do you handle rate-limits and token failures when running real-time OpenAI agent loops?',
        'What is the mathematical difference between Cosine similarity and Dot Product in embedding matches?',
        'Can you describe your experience implementing a RAG pipeline from scratch?'
      ]),
      resumeText: 'Kabir Mehta. AI Engineer with 4 years experience. Specialized in LLM APIs (OpenAI), PyTorch, LangChain, FastAPI, vector indexes. IIIT Hyderabad Masters. Created multi-agent automation pipelines.',
      jobId: aiJob.id,
    },
    {
      firstName: 'Emily',
      lastName: 'Watson',
      email: 'emily.watson@example.com',
      phone: '+1 415 555 2671',
      linkedinUrl: 'https://linkedin.com/in/emilywatson-design',
      skills: 'Figma, UI/UX Design, Typography, Interaction Design, Figma Systems',
      experienceYears: 5,
      education: 'BFA in Graphic Design from RISD',
      matchScore: 96,
      stage: 'SELECTED',
      aiSummary: 'Emily is a stellar SaaS product designer. Extensive Figma component library experience with high-fidelity prototyping skills.',
      aiQuestions: JSON.stringify([
        'How do you design a cohesive token system for Dark and Light modes inside Figma?',
        'Explain your design handoff process to frontend engineers to ensure animation accuracy.',
        'How do you conduct usability tests on complex data-heavy dashboard modules?'
      ]),
      resumeText: 'Emily Watson. Senior Product Designer. 5 years experience in SaaS. Figma expert. RISD Grad. Designed Stripe-like checkout interfaces, premium analytics layouts, and dark systems.',
      jobId: designJob.id,
    },
    {
      firstName: 'Amit',
      lastName: 'Kumar',
      email: 'amit.kumar@example.com',
      phone: '+91 90011 22334',
      skills: 'Python, SQL, C++, Data Structures',
      experienceYears: 2,
      education: 'B.Tech from NIT Nagpur',
      matchScore: 54,
      stage: 'REJECTED',
      aiSummary: 'Amit is a junior coder with limited AI or frontend experience. Mostly backend C++ and basic Python scripts.',
      aiQuestions: JSON.stringify([
        'What is your experience with vector indexes?',
        'How would you connect a Python script to a REST API?'
      ]),
      resumeText: 'Amit Kumar. NIT Nagpur graduate. 2 years experience. Back-end developer in C++ and basic Python. Worked on database scripts and legacy system maintenance.',
      jobId: aiJob.id,
    },
  ];

  for (const c of candidatesData) {
    const textToEmbed = `${c.firstName} ${c.lastName} skills: ${c.skills} education: ${c.education} resume: ${c.resumeText}`;
    await prisma.candidate.create({
      data: {
        firstName: c.firstName,
        lastName: c.lastName,
        email: c.email,
        phone: c.phone,
        linkedinUrl: c.linkedinUrl || null,
        skills: c.skills,
        experienceYears: c.experienceYears,
        education: c.education,
        matchScore: c.matchScore,
        stage: c.stage,
        aiSummary: c.aiSummary,
        aiQuestions: c.aiQuestions,
        resumeText: c.resumeText,
        embedding: generateMockEmbedding(textToEmbed),
        tenantId: tenant.id,
        jobId: c.jobId,
      },
    });
  }

  // Fetch candidates to link call logs and message logs
  const dbCandidates = await prisma.candidate.findMany({
    where: { tenantId: tenant.id },
  });

  const rohan = dbCandidates.find(c => c.firstName === 'Rohan')!;
  const kabir = dbCandidates.find(c => c.firstName === 'Kabir')!;
  const priya = dbCandidates.find(c => c.firstName === 'Priya')!;

  // 5. Create Call Logs (AI Voice Agents Conversations)
  await prisma.callLog.create({
    data: {
      candidateId: rohan.id,
      vapiCallId: 'vapi-call-12345',
      status: 'COMPLETED',
      duration: 142,
      recordingUrl: 'https://actions.google.com/sounds/v1/alarms/digital_watch_alarm_long.ogg', // mock audio path
      transcript: JSON.stringify([
        { speaker: 'AI Agent', text: 'Hello, am I speaking with Rohan?' },
        { speaker: 'Candidate', text: 'Yes, this is Rohan. Who is this?' },
        { speaker: 'AI Agent', text: "Hi Rohan, I'm the AI recruiter from HireFlow. I saw your impressive Next.js and TypeScript background. Are you open to new Senior Frontend opportunities?" },
        { speaker: 'Candidate', text: "Oh, hi! Yes, actually, I am. I've been working with React and Next.js for about 6 years now." },
        { speaker: 'AI Agent', text: 'That sounds perfect. The role is with a scaling SaaS agency, focusing on high-end glassmorphic UI, animations, and Tailwind. Have you worked with Framer Motion?' },
        { speaker: 'Candidate', text: 'Yes, extensively. I love adding micro-animations to enhance user experience.' },
        { speaker: 'AI Agent', text: 'Outstanding. I am scheduling interviews for this week. Would Wednesday afternoon at 3:00 PM work for you?' },
        { speaker: 'Candidate', text: 'Yes, Wednesday at 3:00 PM is great. Please send me the details.' },
        { speaker: 'AI Agent', text: 'Perfect. I am sending an email and WhatsApp confirmation right now. Thanks, Rohan!' }
      ]),
      analysis: 'Candidate was extremely cooperative and professional. Confirmed 6 years experience in React/Next.js and strong familiarity with Framer Motion. Successfully booked for Wednesday, May 27th at 3:00 PM.',
    },
  });

  await prisma.callLog.create({
    data: {
      candidateId: kabir.id,
      vapiCallId: 'vapi-call-54321',
      status: 'COMPLETED',
      duration: 185,
      recordingUrl: 'https://actions.google.com/sounds/v1/alarms/digital_watch_alarm_long.ogg',
      transcript: JSON.stringify([
        { speaker: 'AI Agent', text: 'Hello Kabir, I hope you are doing well. This is the HireFlow AI sourcing desk.' },
        { speaker: 'Candidate', text: 'Hey there. Yeah, what is this about?' },
        { speaker: 'AI Agent', text: 'I am calling about our AI Integration Engineer vacancy. I saw your M.S. from IIIT Hyderabad and your work with LLMs.' },
        { speaker: 'Candidate', text: 'Ah, yes. I built RAG pipelines using FastAPI and LangChain recently.' },
        { speaker: 'AI Agent', text: 'Excellent. What is your experience managing token rate-limits and OpenAI streaming connections?' },
        { speaker: 'Candidate', text: 'We implemented background queue systems using Celery and Redis to handle rate-limiting. For streaming, we piped responses chunk by chunk to FastAPI EventSourceResponse.' },
        { speaker: 'AI Agent', text: 'Impressive answer. I would love to get you on a technical call with our lead architect. Are you available tomorrow morning?' },
        { speaker: 'Candidate', text: 'Yes, 11:00 AM works.' }
      ]),
      analysis: 'Outstanding technical answers. Explained FastAPI SSE streaming and task queues. Highly recommended for final round. Booked tomorrow 11:00 AM.',
    },
  });

  await prisma.callLog.create({
    data: {
      candidateId: priya.id,
      vapiCallId: 'vapi-call-9999',
      status: 'FAILED',
      duration: 0,
      analysis: 'Call reached voicemail. No response received.',
    },
  });

  console.log('Created Call Logs');

  // 6. Create Message Logs (WhatsApp & Email Outreach)
  const messages = [
    {
      candidateId: rohan.id,
      type: 'WHATSAPP',
      status: 'DELIVERED',
      body: 'Hi Rohan! Congratulations, your profile was shortlisted for the Senior Frontend Engineer role. The AI recruiter will call you in 5 minutes to discuss. Let us know if you need to reschedule.',
    },
    {
      candidateId: rohan.id,
      type: 'EMAIL',
      status: 'SENT',
      body: 'Subject: Interview Scheduled - Senior Frontend Engineer\n\nDear Rohan,\n\nWe have scheduled your interview for Wednesday, May 27th at 3:00 PM. Here is your Google Meet link: meet.google.com/abc-defg-hij.\n\nBest regards,\nHireFlow Team',
    },
    {
      candidateId: kabir.id,
      type: 'WHATSAPP',
      status: 'DELIVERED',
      body: 'Hi Kabir, this is Sarah from HireFlow. Your AI call was completed successfully. We have scheduled your technical round for tomorrow at 11:00 AM. Click to confirm: hireflow.ai/c/confirm',
    },
    {
      candidateId: priya.id,
      type: 'WHATSAPP',
      status: 'SENT',
      body: 'Hi Priya, we tried calling you for the UI Developer role. Please let us know when you are free for a quick 5-minute pre-screening chat. Reply with "FREE" to trigger an automated AI call!',
    },
  ];

  for (const m of messages) {
    await prisma.messageLog.create({
      data: m,
    });
  }

  console.log('Created Outreach Message Logs');

  // 7. Create Outbound Campaigns (AI SDR Mode)
  await prisma.outboundCampaign.create({
    data: {
      name: 'React/NextJS Autopilot SDR Sourcing',
      jobId: reactJob.id,
      autoScreen: true,
      autoEmail: true,
      autoCall: true,
      isSdrMode: true,
      status: 'RUNNING',
      tenantId: tenant.id,
    },
  });

  await prisma.outboundCampaign.create({
    data: {
      name: 'AI Engineers Outreach Drive',
      jobId: aiJob.id,
      autoScreen: true,
      autoEmail: true,
      autoCall: false,
      isSdrMode: false,
      status: 'INACTIVE',
      tenantId: tenant.id,
    },
  });

  console.log('Created Outbound Campaigns');

  // 8. Create Integrations
  await prisma.integration.create({
    data: {
      provider: 'OPENAI',
      credentials: JSON.stringify({ apiKey: '' }), // blank -> falls back to env, but indicates configured
      isActive: true,
      tenantId: tenant.id,
    },
  });

  await prisma.integration.create({
    data: {
      provider: 'WHATSAPP',
      credentials: JSON.stringify({ phoneNumberId: '1029384756', accessToken: 'sandbox_whatsapp_token' }),
      isActive: true,
      tenantId: tenant.id,
    },
  });

  await prisma.integration.create({
    data: {
      provider: 'VAPI',
      credentials: JSON.stringify({ apiKey: 'sandbox_vapi_api_key', assistantId: 'sandbox_assistant_id' }),
      isActive: true,
      tenantId: tenant.id,
    },
  });

  console.log('Created Integrations configurations');

  // 9. Create Activity Logs
  const activities = [
    { action: 'CREATE_JOB', details: 'Sarah Chen created job listing: Senior Frontend Engineer (React/Next.js)', userId: recruiter.id },
    { action: 'CREATE_JOB', details: 'Sarah Chen created job listing: AI Research & Integration Engineer', userId: recruiter.id },
    { action: 'PARSE_RESUME', details: 'AI parsed resume for Rohan Sharma (Match score: 95%)', userId: recruiter.id },
    { action: 'PARSE_RESUME', details: 'AI parsed resume for Priya Patel (Match score: 82%)', userId: recruiter.id },
    { action: 'PARSE_RESUME', details: 'AI parsed resume for Kabir Mehta (Match score: 92%)', userId: recruiter.id },
    { action: 'TRIGGER_CALL', details: 'AI outbound call completed for Rohan Sharma (Duration: 2m 22s)', userId: recruiter.id },
    { action: 'TRIGGER_CALL', details: 'AI outbound call completed for Kabir Mehta (Duration: 3m 5s)', userId: recruiter.id },
    { action: 'HIRE_CLOSED', details: 'Alex Rivera closed hiring for Senior Product Designer: Emily Watson selected', userId: admin.id },
  ];

  for (const act of activities) {
    await prisma.activityLog.create({
      data: {
        action: act.action,
        details: act.details,
        userId: act.userId,
        tenantId: tenant.id,
      },
    });
  }

  console.log('Created Team Activity Logs');

  // 10. Create Interviews
  await prisma.interview.create({
    data: {
      candidateId: rohan.id,
      jobId: reactJob.id,
      dateTime: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000), // 2 days from now
      status: 'SCHEDULED',
      zoomLink: 'https://zoom.us/j/9876543210',
      feedback: 'Excellent resume, candidate qualified via automated AI voice screening.',
    },
  });

  await prisma.interview.create({
    data: {
      candidateId: kabir.id,
      jobId: aiJob.id,
      dateTime: new Date(Date.now() + 1 * 24 * 60 * 60 * 1000), // 1 day from now
      status: 'SCHEDULED',
      zoomLink: 'https://zoom.us/j/1234567890',
      feedback: 'Highly technical. Answered complex LLM queuing questions successfully.',
    },
  });

  console.log('Database seeded successfully!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
