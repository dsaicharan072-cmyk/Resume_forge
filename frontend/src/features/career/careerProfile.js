const STORAGE_KEY = 'resumeForgeCareerProfile';

export const KNOWN_SKILLS = [
  'JavaScript', 'TypeScript', 'React', 'React Native', 'Next.js', 'Node.js',
  'Express', 'Python', 'Java', 'C++', 'C#', 'Go', 'Rust', 'Swift', 'Kotlin', 'Flutter',
  'SQL', 'MongoDB', 'PostgreSQL', 'MySQL', 'Redis', 'GraphQL', 'REST APIs',
  'HTML', 'CSS', 'Tailwind CSS', 'Figma', 'Angular', 'Vue.js',
  'Docker', 'Kubernetes', 'AWS', 'Azure', 'GCP', 'Terraform', 'Linux', 'CI/CD', 'Git',
  'Machine Learning', 'Deep Learning', 'TensorFlow', 'PyTorch', 'Scikit-learn',
  'Pandas', 'NumPy', 'NLP', 'Data Analysis', 'Power BI', 'Tableau',
  'System Design', 'Microservices', 'Kafka', 'Spring Boot', 'Django', 'Flask', 'FastAPI',
  'Jest', 'Cypress', 'Cybersecurity'
];

const SKILL_ALIASES = {
  'Node.js': ['node.js', 'nodejs', 'node js'],
  'Next.js': ['next.js', 'nextjs'],
  'Vue.js': ['vue.js', 'vuejs'],
  'C++': ['c++', 'cpp'],
  'C#': ['c#', 'csharp', '.net'],
  'REST APIs': ['rest api', 'restful', 'rest apis'],
  'Tailwind CSS': ['tailwind', 'tailwindcss'],
  'CI/CD': ['ci/cd', 'github actions', 'jenkins', 'gitlab ci'],
  'Scikit-learn': ['scikit-learn', 'sklearn'],
  'Machine Learning': ['machine learning', 'ml ', 'ml,'],
  'Deep Learning': ['deep learning', 'neural network'],
  'Data Analysis': ['data analysis', 'data analytics', 'eda'],
  'System Design': ['system design', 'distributed systems'],
};

export function extractSkillsFromText(text = '') {
  const normalized = ` ${String(text).toLowerCase()} `;
  return KNOWN_SKILLS.filter((skill) => {
    const aliases = SKILL_ALIASES[skill] || [skill.toLowerCase()];
    return aliases.some((alias) => {
      if (alias.length <= 3 && !alias.includes('+') && !alias.includes('#')) {
        const escaped = alias.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        return new RegExp(`(^|[^a-z0-9])${escaped}([^a-z0-9]|$)`, 'i').test(normalized);
      }
      return normalized.includes(alias);
    });
  });
}

export const roleFromSkills = (skills = []) => {
  const has = (skill) => skills.some((item) => item.toLowerCase() === skill.toLowerCase());
  if (has('Machine Learning') || has('Deep Learning') || has('TensorFlow') || has('PyTorch') || has('NLP')) {
    return 'AI / ML Engineer';
  }
  if (has('Data Analysis') || has('Power BI') || has('Tableau') || has('Pandas') || has('Scikit-learn')) {
    return 'Data Analyst / Scientist';
  }
  if (has('Docker') || has('Kubernetes') || has('Terraform') || (has('AWS') && has('CI/CD'))) {
    return 'Cloud / DevOps Engineer';
  }
  if (has('React Native') || has('Flutter') || has('Swift') || has('Kotlin')) {
    return 'Mobile Developer';
  }
  if ((has('React') || has('Angular') || has('Vue.js') || has('Next.js')) && (has('Node.js') || has('Python') || has('Java') || has('Go'))) {
    return 'Full Stack Developer';
  }
  if (has('React') || has('Angular') || has('Vue.js') || has('HTML') || has('CSS')) {
    return 'Frontend Developer';
  }
  if (has('Node.js') || has('Java') || has('Python') || has('Spring Boot') || has('Django') || has('FastAPI') || has('Go')) {
    return 'Backend Developer';
  }
  if (has('Cybersecurity')) {
    return 'Cybersecurity Engineer';
  }
  return skills.length ? 'Software Engineer' : 'Target Role';
};

export const createCareerProfile = (analysis = {}) => {
  const parsedData = analysis.parsedData || analysis.data?.parsedData || {};
  const explicitSkills = Array.isArray(parsedData.skills) ? parsedData.skills : [];
  const source = Object.values(parsedData).flat().join(' ');
  const detectedFromText = extractSkillsFromText(source);
  const skills = [...new Set([...explicitSkills, ...detectedFromText])];

  const experienceText = (parsedData.experience || []).join(' ');
  const ranges = experienceText.match(/\b(20\d{2})\b/g)?.map(Number) || [];
  const experienceYears = ranges.length >= 2
    ? Math.max(0, Math.min(20, new Date().getFullYear() - Math.min(...ranges)))
    : (parsedData.experience?.length ? Math.min(5, parsedData.experience.length) : 0);

  return {
    skills,
    experienceYears,
    targetRole: roleFromSkills(skills),
    resumeName: analysis.originalName || analysis.resumeName || 'Uploaded resume',
    atsScore: analysis?.atsScore?.total ?? analysis?.overallScore ?? 0,
    experienceBullets: Array.isArray(parsedData.experience) ? parsedData.experience : [],
    education: Array.isArray(parsedData.education) ? parsedData.education : [],
    updatedAt: new Date().toISOString()
  };
};

export const saveCareerProfile = (analysis) => {
  const profile = createCareerProfile(analysis);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(profile));
  window.dispatchEvent(new Event('storage'));
  return profile;
};

export const getCareerProfile = () => {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (saved && Array.isArray(saved.skills) && saved.skills.length > 0) {
      return saved;
    }
  } catch {
    // A malformed browser value should never prevent Career OS from loading.
  }

  return {
    skills: [],
    experienceYears: 0,
    targetRole: 'Software Engineer',
    resumeName: null,
    atsScore: 0,
    experienceBullets: [],
    education: []
  };
};

export const targetSkillsFor = (profile) => {
  if (!profile || !profile.skills || profile.skills.length === 0) {
    return [];
  }

  const roleTargets = {
    'AI / ML Engineer': ['Python', 'Machine Learning', 'Deep Learning', 'PyTorch', 'TensorFlow', 'SQL', 'Docker', 'Git'],
    'Data Analyst / Scientist': ['Python', 'SQL', 'Data Analysis', 'Pandas', 'NumPy', 'Power BI', 'Tableau', 'Git'],
    'Cloud / DevOps Engineer': ['Docker', 'Kubernetes', 'AWS', 'Terraform', 'Linux', 'CI/CD', 'Python', 'Git'],
    'Mobile Developer': ['React Native', 'TypeScript', 'JavaScript', 'REST APIs', 'Git', 'CI/CD'],
    'Frontend Developer': ['JavaScript', 'TypeScript', 'React', 'Next.js', 'HTML', 'CSS', 'Tailwind CSS', 'Jest', 'Git'],
    'Backend Developer': ['Node.js', 'Python', 'SQL', 'PostgreSQL', 'Redis', 'REST APIs', 'Docker', 'System Design', 'Git'],
    'Full Stack Developer': ['JavaScript', 'TypeScript', 'React', 'Node.js', 'SQL', 'REST APIs', 'Docker', 'System Design', 'Git'],
    'Cybersecurity Engineer': ['Cybersecurity', 'Linux', 'Python', 'AWS', 'Docker', 'Git'],
  };

  const base = roleTargets[profile.targetRole] || ['JavaScript', 'TypeScript', 'React', 'Node.js', 'SQL', 'REST APIs', 'Docker', 'Git'];
  return [...new Set([...profile.skills, ...base])];
};
