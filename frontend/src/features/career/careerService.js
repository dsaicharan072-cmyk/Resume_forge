import { useMutation, useQuery } from '@tanstack/react-query';
import { apiUrl } from '../../services/apiUrl';
import { getCareerProfile, targetSkillsFor } from './careerProfile';

const API_BASE = apiUrl('/api/career');
const LOCAL_APPS_KEY = 'resumeForgeApplications';

const SKILL_META = {
  Docker: { category: 'DevOps & Containers', priority: 'High', whyItMatters: 'Standardizes development and production environments, which nearly all modern engineering teams require for deployment.' },
  Kubernetes: { category: 'Cloud Orchestration', priority: 'Medium', whyItMatters: 'Automates scaling, rollouts, and self-healing for containerized services in production.' },
  AWS: { category: 'Cloud Infrastructure', priority: 'High', whyItMatters: 'Most production backends run on cloud primitives (EC2, S3, RDS, Lambda); cloud fluency separates senior-ready candidates.' },
  TypeScript: { category: 'Language & Type Safety', priority: 'High', whyItMatters: 'Catches bugs at compile time and dramatically improves maintainability in large frontend and Node.js codebases.' },
  'System Design': { category: 'Architecture', priority: 'High', whyItMatters: 'Essential for mid-to-senior interviews: caching, load balancing, database sharding, and async queues.' },
  SQL: { category: 'Databases', priority: 'High', whyItMatters: 'Relational querying, indexing, and schema modeling remain foundational across backend and data roles.' },
  PostgreSQL: { category: 'Databases', priority: 'Medium', whyItMatters: 'Industry-standard relational database with JSONB, transactions, and advanced indexing.' },
  Redis: { category: 'Caching & Queues', priority: 'Medium', whyItMatters: 'Powers low-latency caching, rate limiting, and pub/sub in high-throughput systems.' },
  'CI/CD': { category: 'Automation', priority: 'Medium', whyItMatters: 'Automated testing and deployment pipelines reduce regressions and speed up release velocity.' },
  Jest: { category: 'Testing & Quality', priority: 'Medium', whyItMatters: 'Unit and integration testing demonstrates production-grade engineering discipline.' },
  React: { category: 'Frontend Framework', priority: 'High', whyItMatters: 'Dominant UI library for building component-driven, reactive web applications.' },
  'Next.js': { category: 'Full-Stack React', priority: 'Medium', whyItMatters: 'Brings SSR, routing, and API routes to modern React production apps.' },
  'Node.js': { category: 'Backend Runtime', priority: 'High', whyItMatters: 'Enables scalable event-driven APIs and full-stack TypeScript/JavaScript architectures.' },
  'REST APIs': { category: 'API Design', priority: 'High', whyItMatters: 'Clean resource modeling, status codes, and pagination are core to backend and frontend integration.' },
  Python: { category: 'Core Language', priority: 'High', whyItMatters: 'Universal language for backend services, automation, data engineering, and machine learning.' },
  PyTorch: { category: 'Deep Learning', priority: 'High', whyItMatters: 'Leading framework for training, fine-tuning, and deploying neural networks.' },
  TensorFlow: { category: 'Deep Learning', priority: 'Medium', whyItMatters: 'Widely used in enterprise ML pipelines and production model serving.' },
  Pandas: { category: 'Data Engineering', priority: 'High', whyItMatters: 'Core library for data cleaning, feature engineering, and tabular analysis.' },
  'Power BI': { category: 'BI & Visualization', priority: 'Medium', whyItMatters: 'Turns raw SQL/Python insights into executive-ready interactive dashboards.' },
  Tableau: { category: 'BI & Visualization', priority: 'Medium', whyItMatters: 'Frequently requested in Data Analyst roles for visual storytelling.' },
  Terraform: { category: 'Infrastructure as Code', priority: 'Medium', whyItMatters: 'Reproducible cloud provisioning is a key differentiator for DevOps and platform teams.' },
  Linux: { category: 'Systems & OS', priority: 'Medium', whyItMatters: 'Production servers and containers run on Linux; CLI fluency is indispensable.' },
  Git: { category: 'Version Control', priority: 'High', whyItMatters: 'Clean branching, rebasing, and PR workflows are mandatory in every engineering team.' },
};

const SKILL_QUESTIONS = {
  React: { topic: 'React Architecture', question: 'Explain how React Reconciliation and the Fiber scheduler prioritize UI updates.', hint: 'Discuss virtual DOM diffing, keys, Fiber linked-list work units, and interruptible rendering / concurrent features.' },
  TypeScript: { topic: 'TypeScript Type System', question: 'How do discriminated unions and generics help model API responses safely?', hint: 'Show a Result<T, E> or { status: "ok", data: T } | { status: "error", message: string } pattern with exhaustive narrowing.' },
  'Node.js': { topic: 'Node.js Runtime', question: 'Walk through the Node.js event loop phases and how to avoid blocking it under heavy load.', hint: 'Cover timers, poll, check phases, offloading CPU-bound tasks to Worker Threads, and streaming large payloads.' },
  Python: { topic: 'Python Internals', question: 'What is the GIL in Python, and when should you use asyncio vs multiprocessing?', hint: 'Use asyncio for I/O-bound concurrency and multiprocessing (or C-extensions) for CPU-bound parallelism.' },
  SQL: { topic: 'Database Indexing', question: 'How does a B-Tree index speed up queries, and when can an index hurt write performance?', hint: 'Explain O(log N) lookups, composite index leftmost-prefix rule, and write amplification on INSERT/UPDATE.' },
  Docker: { topic: 'Containers', question: 'How do multi-stage Dockerfiles reduce image size and improve security?', hint: 'Separate build dependencies from minimal runtime base images (e.g. alpine/distroless) and run as non-root.' },
  Kubernetes: { topic: 'Orchestration', question: 'Compare Deployments, StatefulSets, and how Readiness vs Liveness probes behave.', hint: 'Readiness controls Service traffic routing; Liveness triggers container restarts.' },
  'Machine Learning': { topic: 'ML Fundamentals', question: 'How do you diagnose and fix high variance (overfitting) vs high bias (underfitting)?', hint: 'Compare train/val curves; use regularization, dropout, more data for variance, and richer features/capacity for bias.' },
  PyTorch: { topic: 'Deep Learning', question: 'Walk through a PyTorch training loop: why do we call optimizer.zero_grad() and model.eval()?', hint: 'zero_grad clears accumulated gradients; eval() disables dropout and freezes BatchNorm running stats.' },
  AWS: { topic: 'Cloud Architecture', question: 'How would you design a fault-tolerant, auto-scaling web service on AWS?', hint: 'Route 53 -> CloudFront -> ALB -> ECS/EKS across Multi-AZs with RDS Multi-AZ and S3.' },
  'REST APIs': { topic: 'API Design', question: 'How do you design idempotent endpoints, rate limiting, and cursor-based pagination?', hint: 'Use Idempotency-Key headers for POST, token bucket in Redis for rate limits, and opaque cursors for stable pagination.' },
  JavaScript: { topic: 'JS Core', question: 'Explain closures, lexical scoping, and microtask vs macrotask execution order.', hint: 'Promise callbacks (.then) run in the microtask queue before the next macrotask (setTimeout).' },
};

function getMissingSkillDetail(skill) {
  return SKILL_META[skill] || {
    category: 'Core Engineering',
    priority: 'Medium',
    whyItMatters: `Adding ${skill} strengthens your alignment with current production job descriptions for this role.`
  };
}

// Offline Mock evaluation generator for AI Recruiter Simulator
function getMockRecruiterEvaluation(payload = {}) {
  const profile = getCareerProfile();
  const company = payload.companyName || 'Google';
  const skills = (payload.resumeAnalysis?.skills?.length ? payload.resumeAnalysis.skills : profile.skills) || [];
  const role = profile.targetRole || 'Software Engineer';

  if (skills.length === 0) {
    return {
      success: true,
      data: {
        atsDecision: 'REVIEW',
        atsScore: 0,
        recruiterPerspective: `No resume uploaded yet. Upload your resume first so our AI Recruiter can evaluate your actual skills against ${company}'s bar.`,
        topStrengths: ['Upload a resume to unlock personalized strengths'],
        criticalGaps: ['No parsed resume found in session']
      }
    };
  }

  const baseScore = Math.min(96, 68 + skills.length * 3);
  return {
    success: true,
    data: {
      atsDecision: baseScore >= 78 ? 'PASS' : 'REVIEW',
      atsScore: baseScore,
      recruiterPerspective: `Evaluated "${profile.resumeName}" for ${role} at ${company}. Strongest signals in ${skills.slice(0, 4).join(', ')}. To stand out in ${company} loops, quantify latency/throughput impact and highlight end-to-end ownership.`,
      topStrengths: [
        `Verified proficiency in ${skills.slice(0, 4).join(', ')}`,
        `Clear alignment with ${role} responsibilities`,
        profile.experienceBullets?.[0]
          ? `Resume highlight: "${profile.experienceBullets[0].slice(0, 90)}${profile.experienceBullets[0].length > 90 ? '...' : ''}"`
          : 'Structured technical project background'
      ],
      criticalGaps: [
        'Add concrete scale metrics (requests/sec, % latency reduction, or user reach)',
        `Consider adding ${targetSkillsFor(profile).filter((s) => !skills.includes(s)).slice(0, 3).join(', ') || 'System Design'} to boost match score`
      ],
      evaluatedAt: new Date().toISOString()
    }
  };
}

async function fetchCompanyMatch(payload) {
  try {
    const response = await fetch(`${API_BASE}/match`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    if (response.ok) {
      const json = await response.json();
      if (json?.data?.matches || json?.matches) return json;
    }
  } catch {}

  const profile = getCareerProfile();
  const userSkills = payload?.profile?.skills?.length ? payload.profile.skills : profile.skills;
  const userSet = new Set(userSkills.map((s) => s.toLowerCase()));

  if (userSkills.length === 0) {
    return { success: true, data: { matches: [] } };
  }

  const companies = [
    {
      companyId: 'google',
      companyName: 'Google',
      domain: 'Search, Cloud & AI Infrastructure',
      required: ['Python', 'TypeScript', 'React', 'System Design', 'Docker', 'Kubernetes', 'SQL'],
    },
    {
      companyId: 'stripe',
      companyName: 'Stripe',
      domain: 'Global Financial & Payments APIs',
      required: ['TypeScript', 'React', 'Node.js', 'REST APIs', 'PostgreSQL', 'System Design', 'CI/CD'],
    },
    {
      companyId: 'amazon',
      companyName: 'Amazon',
      domain: 'AWS Cloud & Distributed Commerce',
      required: ['Java', 'Python', 'Node.js', 'AWS', 'Docker', 'SQL', 'System Design'],
    },
    {
      companyId: 'microsoft',
      companyName: 'Microsoft',
      domain: 'Enterprise Cloud, Developer Tools & AI',
      required: ['TypeScript', 'React', 'C#', 'Python', 'Azure', 'SQL', 'Git'],
    },
    {
      companyId: 'databricks',
      companyName: 'Databricks',
      domain: 'Data Intelligence & ML Platforms',
      required: ['Python', 'SQL', 'Machine Learning', 'PyTorch', 'Docker', 'AWS', 'System Design'],
    },
  ];

  const matches = companies.map((comp) => {
    const matchedSkills = comp.required.filter((s) => userSet.has(s.toLowerCase()));
    const missingSkills = comp.required.filter((s) => !userSet.has(s.toLowerCase()));
    const ratio = matchedSkills.length / comp.required.length;
    const score = Math.min(97, Math.max(52, Math.round(50 + ratio * 46)));

    return {
      companyId: comp.companyId,
      companyName: comp.companyName,
      domain: comp.domain,
      score,
      matchedSkills: matchedSkills.length ? matchedSkills : userSkills.slice(0, 3),
      missingSkills,
      reasons: {
        summary: `Based on "${profile.resumeName}", you match ${matchedSkills.length} of ${comp.required.length} core ${comp.companyName} stack requirements for a ${profile.targetRole} track.`,
        strongFit: matchedSkills.length
          ? [`Strong overlap in ${matchedSkills.join(', ')}`, `Relevant ${profile.targetRole} trajectory`]
          : [`Transferable engineering skills (${userSkills.slice(0, 3).join(', ')})`],
        gaps: missingSkills.length
          ? [`Building hands-on depth in ${missingSkills.slice(0, 3).join(', ')} will raise your interview readiness`]
          : ['All core technical stack boxes checked — focus on system design scale']
      }
    };
  }).sort((a, b) => b.score - a.score);

  return { success: true, data: { matches } };
}

async function fetchSkillGap(payload = {}) {
  try {
    const response = await fetch(`${API_BASE}/skill-gap`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    if (response.ok) {
      const json = await response.json();
      if (json?.data?.presentSkills || json?.presentSkills) return json;
    }
  } catch {}

  const profile = getCareerProfile();
  const candidateSkills = payload.candidateSkills?.length ? payload.candidateSkills : profile.skills;
  const targetSkills = payload.targetRoleSkills?.length ? payload.targetRoleSkills : targetSkillsFor(profile);

  const candidateSet = new Set(candidateSkills.map((s) => s.toLowerCase()));
  const presentSkills = candidateSkills;
  const missingList = targetSkills.filter((s) => !candidateSet.has(s.toLowerCase()));

  const missingSkills = missingList.map((skill) => {
    const meta = getMissingSkillDetail(skill);
    return {
      skill,
      category: meta.category,
      priority: meta.priority,
      whyItMatters: meta.whyItMatters
    };
  });

  return {
    success: true,
    data: {
      presentSkills,
      missingSkills
    }
  };
}

async function fetchLearningRoadmap(missingSkills = '') {
  try {
    const queryParam = missingSkills ? `?missingSkills=${encodeURIComponent(missingSkills)}` : '';
    const response = await fetch(`${API_BASE}/roadmap${queryParam}`);
    if (response.ok) {
      const json = await response.json();
      if (json?.data?.roadmap || json?.roadmap) return json;
    }
  } catch {}

  const profile = getCareerProfile();
  const parsedList = missingSkills
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);

  const skillsToLearn = parsedList.length
    ? parsedList
    : targetSkillsFor(profile).filter((s) => !profile.skills.includes(s));

  const roadmap = skillsToLearn.map((skill, idx) => {
    const meta = getMissingSkillDetail(skill);
    const hours = meta.priority === 'High' ? 14 : 10;
    const encoded = encodeURIComponent(skill);
    return {
      skill,
      difficulty: idx === 0 ? 'Intermediate' : 'Intermediate → Advanced',
      estimatedTime: `${hours} Hours`,
      priority: meta.priority,
      aiExplanation: `${meta.whyItMatters} Tailored for your ${profile.targetRole} transition from "${profile.resumeName || 'your resume'}".`,
      resources: {
        officialDocs: {
          title: `${skill} Official Documentation & Guides`,
          url: `https://www.google.com/search?q=${encoded}+official+documentation`
        },
        youtubeTutorial: {
          title: `${skill} Complete Crash Course & Hands-on Lab`,
          url: `https://www.youtube.com/results?search_query=${encoded}+full+course`
        },
        practiceProject: {
          title: `Build a Production ${skill} Mini-Project for ${profile.targetRole}`,
          estimatedHours: Math.max(6, hours - 4),
          resumeValue: 'High'
        }
      }
    };
  });

  const totalEstimatedHours = roadmap.reduce((sum, step) => {
    const hrs = parseInt(step.estimatedTime, 10) || 10;
    return sum + hrs;
  }, 0);

  return {
    success: true,
    data: {
      totalEstimatedHours,
      roadmap
    }
  };
}

async function fetchInterviewPrep(payload = {}) {
  try {
    const response = await fetch(`${API_BASE}/interview`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    if (response.ok) {
      const json = await response.json();
      if (json?.data?.technicalQuestions || json?.technicalQuestions) return json;
    }
  } catch {}

  const profile = getCareerProfile();
  const skills = profile.skills || [];
  const targetRole = payload.targetRole || profile.targetRole || 'Software Engineer';

  const technicalQuestions = [];
  for (const skill of skills) {
    if (SKILL_QUESTIONS[skill]) {
      technicalQuestions.push(SKILL_QUESTIONS[skill]);
    }
  }
  if (technicalQuestions.length < 3) {
    const fallbacks = [
      SKILL_QUESTIONS.JavaScript,
      SKILL_QUESTIONS.SQL,
      SKILL_QUESTIONS['REST APIs'],
      SKILL_QUESTIONS['System Design'] || SKILL_QUESTIONS.Docker
    ].filter(Boolean);
    for (const q of fallbacks) {
      if (!technicalQuestions.some((existing) => existing.topic === q.topic)) {
        technicalQuestions.push(q);
      }
    }
  }

  const behavioralQuestions = [
    {
      topic: 'Ownership & Impact',
      question: `Tell me about the most challenging ${skills[0] || 'engineering'} project on your resume (${profile.resumeName || 'your work'}) and how you resolved a critical bottleneck.`,
      hint: 'Use STAR: Situation, Task, Action (focus on YOUR technical decisions), and measurable Result (latency, reliability, or delivery speed).'
    },
    {
      topic: 'Cross-Team Collaboration',
      question: 'Describe a time you disagreed with a teammate or stakeholder on a technical architecture choice. How did you reach alignment?',
      hint: 'Show data-driven trade-off analysis, prototype benchmarking, and willingness to commit once aligned.'
    },
    {
      topic: 'Debugging Under Pressure',
      question: 'Walk through a production bug or outage you helped investigate. How did you isolate root cause and prevent recurrence?',
      hint: 'Highlight logs/metrics triage, rollback vs hotfix decision, and post-mortem action items (tests, alerts).'
    }
  ];

  const codingTopics = targetRole.includes('Data') || targetRole.includes('AI')
    ? ['Arrays, Hashing & Sliding Window', 'Trees, Graphs & Topological Sort', 'Dynamic Programming & Memoization', 'SQL Window Functions & Aggregations', 'Matrix & Vectorized Operations']
    : ['Two Pointers & Sliding Window', 'Hash Maps & Sets', 'BFS / DFS & Graph Traversal', 'Binary Search on Answer', 'Dynamic Programming & Recursion'];

  const systemDesignTopics = targetRole.includes('Frontend')
    ? ['State Management & Client Caching (React Query / SWR)', 'Virtualization & Core Web Vitals Optimization', 'Micro-Frontends & Asset Bundling', 'Real-Time WebSockets & Optimistic UI']
    : ['Rate Limiter & API Gateway Design', 'Distributed Caching (Redis) & Cache Invalidation', 'Event-Driven Queues (Kafka) & Idempotency', 'Database Sharding, Replication & Read Replicas'];

  return {
    success: true,
    data: {
      targetRole,
      technicalQuestions: technicalQuestions.slice(0, 6),
      behavioralQuestions,
      codingTopics,
      systemDesignTopics
    }
  };
}

async function fetchLiveJobs(minMatchScore = 70, skills = []) {
  try {
    const query = new URLSearchParams({ minMatchScore: String(minMatchScore) });
    if (skills.length) query.set('skills', skills.join(','));
    const response = await fetch(`${API_BASE}/jobs?${query.toString()}`);
    if (response.ok) {
      const json = await response.json();
      if (json?.data?.jobs || json?.jobs) return json;
    }
  } catch {}

  const profile = getCareerProfile();
  const activeSkills = skills.length ? skills : profile.skills;
  if (activeSkills.length === 0) {
    return { success: true, data: { totalJobsFound: 0, jobs: [] } };
  }

  const userSet = new Set(activeSkills.map((s) => s.toLowerCase()));
  const catalog = [
    {
      id: 'job-1',
      role: 'Full Stack Software Engineer',
      company: 'Stripe',
      location: 'San Francisco / Remote',
      salary: '$155k - $205k',
      requiredSkills: ['TypeScript', 'React', 'Node.js', 'REST APIs', 'SQL'],
      applyLink: 'https://stripe.com/jobs'
    },
    {
      id: 'job-2',
      role: 'Software Engineer (Web & Cloud)',
      company: 'Google',
      location: 'Mountain View / Hybrid',
      salary: '$160k - $210k',
      requiredSkills: ['JavaScript', 'TypeScript', 'React', 'Python', 'Docker'],
      applyLink: 'https://careers.google.com'
    },
    {
      id: 'job-3',
      role: 'AI / Machine Learning Engineer',
      company: 'Databricks',
      location: 'Remote / Hybrid',
      salary: '$165k - $220k',
      requiredSkills: ['Python', 'Machine Learning', 'PyTorch', 'SQL', 'Docker'],
      applyLink: 'https://www.databricks.com/company/careers'
    },
    {
      id: 'job-4',
      role: 'Cloud & DevOps Engineer',
      company: 'Amazon AWS',
      location: 'Seattle / Hybrid',
      salary: '$145k - $190k',
      requiredSkills: ['AWS', 'Docker', 'Kubernetes', 'Python', 'CI/CD'],
      applyLink: 'https://www.amazon.jobs'
    },
    {
      id: 'job-5',
      role: 'Frontend Systems Engineer',
      company: 'Vercel',
      location: 'Remote',
      salary: '$150k - $195k',
      requiredSkills: ['JavaScript', 'TypeScript', 'React', 'Next.js', 'Tailwind CSS'],
      applyLink: 'https://vercel.com/careers'
    }
  ];

  const scored = catalog.map((job) => {
    const matchedSkills = job.requiredSkills.filter((s) => userSet.has(s.toLowerCase()));
    const ratio = matchedSkills.length / job.requiredSkills.length;
    const matchScore = Math.min(98, Math.round(50 + ratio * 48));
    return { ...job, matchedSkills, matchScore };
  });

  const filtered = scored
    .filter((j) => j.matchScore >= minMatchScore)
    .sort((a, b) => b.matchScore - a.matchScore);

  return {
    success: true,
    data: {
      totalJobsFound: catalog.length,
      jobs: filtered
    }
  };
}

function getLocalApplications() {
  try {
    const raw = localStorage.getItem(LOCAL_APPS_KEY);
    if (raw) return JSON.parse(raw);
  } catch {}
  return [
    { id: 'app-1', company: 'Google', role: 'Software Engineer', status: 'Interviewing', dateApplied: new Date(Date.now() - 86400000 * 3).toLocaleDateString() },
    { id: 'app-2', company: 'Amazon', role: 'SDE I', status: 'Applied', dateApplied: new Date(Date.now() - 86400000 * 6).toLocaleDateString() }
  ];
}

async function fetchApplications() {
  try {
    const response = await fetch(`${API_BASE}/application`);
    if (response.ok) {
      const json = await response.json();
      if (json?.data?.applications || json?.applications) return json;
    }
  } catch {}

  return {
    success: true,
    data: {
      applications: getLocalApplications()
    }
  };
}

async function createApplication(payload) {
  try {
    const response = await fetch(`${API_BASE}/application`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    if (response.ok) return await response.json();
  } catch {}

  const created = {
    id: `app-${Date.now()}`,
    ...payload,
    status: payload.status || 'Applied',
    dateApplied: new Date().toLocaleDateString()
  };
  const current = getLocalApplications();
  current.unshift(created);
  localStorage.setItem(LOCAL_APPS_KEY, JSON.stringify(current));

  return {
    success: true,
    data: created
  };
}

async function fetchRecruiterEvaluation(payload) {
  try {
    const response = await fetch(`${API_BASE}/recruiter`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });

    if (response.ok) {
      return await response.json();
    }
  } catch (err) {
    console.warn('[careerService] Network request failed, using client-side recruiter fallback:', err);
  }

  return getMockRecruiterEvaluation(payload);
}

export function useCompanyMatch() {
  return useMutation({
    mutationFn: fetchCompanyMatch
  });
}

export function useSkillGap() {
  return useMutation({
    mutationFn: fetchSkillGap
  });
}

export function useLearningRoadmap(missingSkills) {
  return useQuery({
    queryKey: ['learningRoadmap', missingSkills],
    queryFn: () => fetchLearningRoadmap(missingSkills)
  });
}

export function useInterviewPrep() {
  return useMutation({
    mutationFn: fetchInterviewPrep
  });
}

export function useLiveJobs(minMatchScore, skills = []) {
  return useQuery({
    queryKey: ['liveJobs', minMatchScore, skills],
    queryFn: () => fetchLiveJobs(minMatchScore, skills)
  });
}

export function useApplications() {
  return useQuery({
    queryKey: ['applications'],
    queryFn: fetchApplications
  });
}

export function useCreateApplication() {
  return useMutation({
    mutationFn: createApplication
  });
}

export function useRecruiter() {
  return useMutation({
    mutationFn: fetchRecruiterEvaluation
  });
}

export const careerService = {
  fetchCompanyMatch,
  fetchSkillGap,
  fetchLearningRoadmap,
  fetchInterviewPrep,
  fetchLiveJobs,
  fetchApplications,
  createApplication,
  fetchRecruiterEvaluation
};
