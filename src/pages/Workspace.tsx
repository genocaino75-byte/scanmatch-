import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { FileText, Upload, Sparkles, Search, ChevronLeft, ChevronRight, AlertCircle } from 'lucide-react';
import { supabase, JobApplication } from '../lib/supabase';

type AnalysisResult = {
  score: number;
  hardSkills: { matched: number; total: number };
  softSkills: { matched: number; total: number };
  formattingFlag: boolean;
};

export function Workspace() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [jobDescription, setJobDescription] = useState('');
  const [resumeText, setResumeText] = useState('');
  const [activeTab, setActiveTab] = useState<'job' | 'resume'>('job');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [currentApp, setCurrentApp] = useState<JobApplication | null>(null);
  const [extractedKeywords, setExtractedKeywords] = useState<string[]>([]);
  const [showKeywords, setShowKeywords] = useState(false);

  useEffect(() => {
    if (id) {
      loadApplication(id);
    } else {
      const savedJob = sessionStorage.getItem('scanmatch_job');
      const savedResume = sessionStorage.getItem('scanmatch_resume');
      if (savedJob) setJobDescription(savedJob);
      if (savedResume) setResumeText(savedResume);
    }
  }, [id]);

  useEffect(() => {
    if (!id) {
      sessionStorage.setItem('scanmatch_job', jobDescription);
      sessionStorage.setItem('scanmatch_resume', resumeText);
    }
  }, [jobDescription, resumeText, id]);

  const loadApplication = async (appId: string) => {
    const { data } = await supabase
      .from('job_applications')
      .select('*')
      .eq('id', appId)
      .maybeSingle();
    if (data) {
      setCurrentApp(data);
      setJobDescription(data.job_description || '');
      setResumeText(data.resume_text || '');
    }
  };

  const extractKeywords = () => {
    const keywords = extractKeywordsFromText(jobDescription);
    setExtractedKeywords(keywords);
    setShowKeywords(true);
  };

  const extractKeywordsFromText = (text: string): string[] => {
    const commonKeywords = [
      'javascript', 'typescript', 'react', 'vue', 'angular', 'node', 'python', 'java', 'sql',
      'aws', 'docker', 'kubernetes', 'git', 'agile', 'scrum', 'typescript', 'html', 'css',
      'rest', 'api', 'graphql', 'mongodb', 'postgresql', 'redis', 'linux', 'ci/cd',
      'testing', 'jest', 'cypress', 'webpack', 'vite', 'tailwind', 'sass', 'figma',
      'leadership', 'communication', 'teamwork', 'problem-solving', 'analytical',
      'collaboration', 'deadline', 'project management', 'mentoring', 'presentation',
      'responsive', 'accessibility', 'seo', 'performance', 'security', 'microservices',
      'frontend', 'backend', 'full-stack', 'mobile', 'web', 'design', 'ux', 'ui',
    ];

    const found: string[] = [];
    const lowerText = text.toLowerCase();
    commonKeywords.forEach((kw) => {
      if (lowerText.includes(kw) && !found.includes(kw)) {
        found.push(kw);
      }
    });
    return found.slice(0, 15);
  };

  const handleAnalyze = async () => {
    if (!jobDescription.trim() || !resumeText.trim()) return;

    setIsAnalyzing(true);

    await new Promise((resolve) => setTimeout(resolve, 1500));

    const result = calculateMatchScore(jobDescription, resumeText);

    if (currentApp) {
      await supabase
        .from('job_applications')
        .update({
          job_description: jobDescription,
          resume_text: resumeText,
          match_score: result.score,
        })
        .eq('id', currentApp.id);

      const keywords = extractKeywordsFromText(jobDescription);
      const resumeLower = resumeText.toLowerCase();

      await supabase.from('scan_keywords').delete().eq('application_id', currentApp.id);

      const keywordRecords = keywords.map((kw) => ({
        application_id: currentApp.id,
        keyword: kw,
        keyword_type: isSoftSkill(kw) ? 'soft' : 'hard',
        is_matched: resumeLower.includes(kw.toLowerCase()),
        suggestion: generateSuggestion(kw),
      }));

      await supabase.from('scan_keywords').insert(keywordRecords);

      navigate(`/report/${currentApp.id}`, {
        state: { analysisResult: result },
      });
    } else {
      const { data } = await supabase
        .from('job_applications')
        .insert({
          job_title: 'New Position',
          company_name: 'Company',
          status: 'to_apply',
          job_description: jobDescription,
          resume_text: resumeText,
          match_score: result.score,
        })
        .select()
        .single();

      if (data) {
        const keywords = extractKeywordsFromText(jobDescription);
        const resumeLower = resumeText.toLowerCase();

        const keywordRecords = keywords.map((kw) => ({
          application_id: data.id,
          keyword: kw,
          keyword_type: isSoftSkill(kw) ? 'soft' : 'hard',
          is_matched: resumeLower.includes(kw.toLowerCase()),
          suggestion: generateSuggestion(kw),
        }));

        await supabase.from('scan_keywords').insert(keywordRecords);

        navigate(`/report/${data.id}`, {
          state: { analysisResult: result },
        });
      }
    }

    setIsAnalyzing(false);
  };

  const isSoftSkill = (keyword: string): boolean => {
    const softSkills = [
      'leadership', 'communication', 'teamwork', 'problem-solving', 'analytical',
      'collaboration', 'deadline', 'project management', 'mentoring', 'presentation',
    ];
    return softSkills.some((s) => keyword.toLowerCase().includes(s));
  };

  const generateSuggestion = (keyword: string): string => {
    const suggestions: Record<string, string> = {
      react: 'Developed responsive single-page applications using React with hooks and context API for state management.',
      typescript: 'Implemented strict TypeScript typing across the codebase, reducing runtime errors by 40%.',
      node: 'Built scalable REST APIs using Node.js and Express, handling 10k+ daily requests.',
      python: 'Automated data processing pipelines using Python, reducing manual effort by 60%.',
      aws: 'Deployed and managed cloud infrastructure on AWS using EC2, S3, and Lambda functions.',
      docker: 'Containerized microservices using Docker, improving deployment consistency across environments.',
      kubernetes: 'Orchestrated container deployments using Kubernetes, achieving 99.9% uptime.',
      git: 'Managed version control workflows using Git branches, pull requests, and code reviews.',
      agile: 'Collaborated in Agile sprints, participating in daily standups and sprint planning sessions.',
      testing:
        'Implemented comprehensive test suites using Jest and Cypress, achieving 85% code coverage.',
      leadership: 'Led a team of 5 developers, mentoring junior engineers and conducting code reviews.',
      communication:
        'Presented technical findings to stakeholders and collaborated cross-functionally with product teams.',
    };
    return (
      suggestions[keyword.toLowerCase()] ||
      `Demonstrated expertise in ${keyword} through project implementations and continuous learning.`
    );
  };

  const calculateMatchScore = (job: string, resume: string): AnalysisResult => {
    const jobKeywords = extractKeywordsFromText(job);
    const resumeLower = resume.toLowerCase();

    let matchedCount = 0;
    jobKeywords.forEach((kw) => {
      if (resumeLower.includes(kw.toLowerCase())) {
        matchedCount++;
      }
    });

    const hardKeywords = jobKeywords.filter((k) => !isSoftSkill(k));
    const softKeywords = jobKeywords.filter((k) => isSoftSkill(k));

    const hardMatched = hardKeywords.filter((k) =>
      resumeLower.includes(k.toLowerCase())
    ).length;
    const softMatched = softKeywords.filter((k) =>
      resumeLower.includes(k.toLowerCase())
    ).length;

    const hasTables = resume.includes('|') || resume.includes('---');
    const hasImages = resume.includes('image') || resume.includes('.png') || resume.includes('.jpg');
    const formattingFlag = !hasTables && !hasImages;

    const baseScore = jobKeywords.length > 0 ? (matchedCount / jobKeywords.length) * 100 : 0;
    const bonusScore = formattingFlag ? 5 : 0;
    const finalScore = Math.min(100, Math.round(baseScore + bonusScore));

    return {
      score: finalScore,
      hardSkills: { matched: hardMatched, total: hardKeywords.length },
      softSkills: { matched: softMatched, total: softKeywords.length },
      formattingFlag,
    };
  };

  return (
    <div className="pt-20 pb-24 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-white">Resume Scanner</h1>
        <p className="text-slate-400 mt-1">
          {currentApp
            ? `Optimizing for ${currentApp.job_title} at ${currentApp.company_name}`
            : 'Paste your job description and resume to analyze compatibility'}
        </p>
      </div>

      <div className="hidden lg:grid lg:grid-cols-2 gap-6">
        <div className="bg-slate-800/50 rounded-2xl border border-slate-700 overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-700 flex items-center gap-3">
            <FileText className="w-5 h-5 text-cyan-400" />
            <h2 className="font-semibold text-white">Job Description</h2>
          </div>
          <textarea
            value={jobDescription}
            onChange={(e) => setJobDescription(e.target.value)}
            placeholder="Paste the job description here..."
            className="w-full h-80 bg-transparent p-6 text-slate-300 resize-none focus:outline-none placeholder:text-slate-500"
          />
        </div>

        <div className="bg-slate-800/50 rounded-2xl border border-slate-700 overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-700 flex items-center gap-3">
            <Upload className="w-5 h-5 text-cyan-400" />
            <h2 className="font-semibold text-white">Your Resume</h2>
          </div>
          <textarea
            value={resumeText}
            onChange={(e) => setResumeText(e.target.value)}
            placeholder="Paste your resume text here..."
            className="w-full h-80 bg-transparent p-6 text-slate-300 resize-none focus:outline-none placeholder:text-slate-500"
          />
        </div>
      </div>

      <div className="lg:hidden">
        <div className="flex border-b border-slate-700 mb-4">
          <button
            onClick={() => setActiveTab('job')}
            className={`flex-1 py-3 text-sm font-medium transition-colors ${
              activeTab === 'job'
                ? 'text-cyan-400 border-b-2 border-cyan-400'
                : 'text-slate-400'
            }`}
          >
            Job Description
          </button>
          <button
            onClick={() => setActiveTab('resume')}
            className={`flex-1 py-3 text-sm font-medium transition-colors ${
              activeTab === 'resume'
                ? 'text-cyan-400 border-b-2 border-cyan-400'
                : 'text-slate-400'
            }`}
          >
            Resume
          </button>
        </div>

        {activeTab === 'job' ? (
          <div className="bg-slate-800/50 rounded-2xl border border-slate-700 overflow-hidden">
            <div className="px-4 py-3 border-b border-slate-700 flex items-center gap-2">
              <FileText className="w-4 h-4 text-cyan-400" />
              <h2 className="font-medium text-white text-sm">Job Description</h2>
            </div>
            <textarea
              value={jobDescription}
              onChange={(e) => setJobDescription(e.target.value)}
              placeholder="Paste the job description here..."
              className="w-full h-64 bg-transparent p-4 text-slate-300 resize-none focus:outline-none placeholder:text-slate-500 text-sm"
            />
            <div className="px-4 pb-4">
              <button
                onClick={() => setActiveTab('resume')}
                className="flex items-center gap-2 text-cyan-400 text-sm hover:underline"
              >
                Next: Add Resume
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        ) : (
          <div className="bg-slate-800/50 rounded-2xl border border-slate-700 overflow-hidden">
            <div className="px-4 py-3 border-b border-slate-700 flex items-center gap-2">
              <Upload className="w-4 h-4 text-cyan-400" />
              <h2 className="font-medium text-white text-sm">Your Resume</h2>
            </div>
            <textarea
              value={resumeText}
              onChange={(e) => setResumeText(e.target.value)}
              placeholder="Paste your resume text here..."
              className="w-full h-64 bg-transparent p-4 text-slate-300 resize-none focus:outline-none placeholder:text-slate-500 text-sm"
            />
            <div className="px-4 pb-4">
              <button
                onClick={() => setActiveTab('job')}
                className="flex items-center gap-2 text-slate-400 text-sm hover:underline"
              >
                <ChevronLeft className="w-4 h-4" />
                Back to Job Description
              </button>
            </div>
          </div>
        )}
      </div>

      {showKeywords && extractedKeywords.length > 0 && (
        <div className="mt-6 bg-slate-800/50 rounded-xl p-4 border border-slate-700">
          <div className="flex items-center gap-2 mb-3">
            <Search className="w-4 h-4 text-cyan-400" />
            <h3 className="font-medium text-white text-sm">Extracted Keywords</h3>
          </div>
          <div className="flex flex-wrap gap-2">
            {extractedKeywords.map((kw, i) => (
              <span
                key={i}
                className="px-3 py-1 bg-cyan-500/10 text-cyan-400 rounded-full text-sm border border-cyan-500/20"
              >
                {kw}
              </span>
            ))}
          </div>
        </div>
      )}

      <div className="fixed bottom-0 left-0 right-0 bg-slate-900/95 backdrop-blur-sm border-t border-slate-700 p-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-sm text-slate-400">
            {!jobDescription.trim() && !resumeText.trim() && (
              <>
                <AlertCircle className="w-4 h-4 text-amber-400" />
                <span>Paste both inputs to analyze</span>
              </>
            )}
            {jobDescription.trim() && !resumeText.trim() && (
              <>
                <AlertCircle className="w-4 h-4 text-amber-400" />
                <span>Add your resume to proceed</span>
              </>
            )}
            {!jobDescription.trim() && resumeText.trim() && (
              <>
                <AlertCircle className="w-4 h-4 text-amber-400" />
                <span>Add job description to proceed</span>
              </>
            )}
            {jobDescription.trim() && resumeText.trim() && (
              <span className="text-emerald-400">Ready to analyze</span>
            )}
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={extractKeywords}
              disabled={!jobDescription.trim()}
              className="flex items-center gap-2 px-4 py-2 bg-slate-700 text-white rounded-lg hover:bg-slate-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Search className="w-4 h-4" />
              <span className="hidden sm:inline">Extract Keywords</span>
            </button>
            <button
              onClick={handleAnalyze}
              disabled={!jobDescription.trim() || !resumeText.trim() || isAnalyzing}
              className="flex items-center gap-2 px-5 py-2 bg-gradient-to-r from-cyan-500 to-blue-600 text-white rounded-lg font-medium hover:opacity-90 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isAnalyzing ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  <span>Analyzing...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" />
                  <span>Analyze and Optimize</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
