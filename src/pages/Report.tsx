import { useState, useEffect } from 'react';
import { useNavigate, useParams, useLocation } from 'react-router-dom';
import { CheckCircle, XCircle, AlertTriangle, Lightbulb, FileText, ArrowLeft, Mail } from 'lucide-react';
import { supabase, JobApplication, ScanKeyword } from '../lib/supabase';

type AnalysisResult = {
  score: number;
  hardSkills: { matched: number; total: number };
  softSkills: { matched: number; total: number };
  formattingFlag: boolean;
};

function CircularProgress({ score }: { score: number }) {
  const radius = 70;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (score / 100) * circumference;

  const getGradient = () => {
    if (score >= 80) return { start: '#10b981', end: '#34d399' };
    if (score >= 60) return { start: '#f59e0b', end: '#fbbf24' };
    return { start: '#ef4444', end: '#f87171' };
  };

  const colors = getGradient();

  return (
    <div className="relative inline-flex items-center justify-center">
      <svg className="transform -rotate-90 w-44 h-44">
        <defs>
          <linearGradient id="scoreGradient" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor={colors.start} />
            <stop offset="100%" stopColor={colors.end} />
          </linearGradient>
        </defs>
        <circle
          cx="88"
          cy="88"
          r={radius}
          stroke="#1e293b"
          strokeWidth="12"
          fill="none"
        />
        <circle
          cx="88"
          cy="88"
          r={radius}
          stroke="url(#scoreGradient)"
          strokeWidth="12"
          fill="none"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          className="transition-all duration-1000 ease-out"
        />
      </svg>
      <div className="absolute flex flex-col items-center">
        <span className="text-4xl font-bold text-white">{score}%</span>
        <span className="text-sm text-slate-400 mt-1">Match Score</span>
      </div>
    </div>
  );
}

function MetricWidget({
  title,
  icon: Icon,
  matched,
  total,
  status,
}: {
  title: string;
  icon: React.ElementType;
  matched: number;
  total: number;
  status: 'success' | 'warning' | 'error';
}) {
  const statusColors = {
    success: 'from-emerald-400 to-emerald-600',
    warning: 'from-amber-400 to-amber-600',
    error: 'from-rose-400 to-rose-600',
  };

  const bgColor = {
    success: 'bg-emerald-500/10',
    warning: 'bg-amber-500/10',
    error: 'bg-rose-500/10',
  };

  return (
    <div className={`${bgColor[status]} rounded-xl p-4 border border-slate-700/50`}>
      <div className="flex items-center gap-3 mb-3">
        <div className={`w-10 h-10 rounded-lg bg-gradient-to-br ${statusColors[status]} flex items-center justify-center`}>
          <Icon className="w-5 h-5 text-white" />
        </div>
        <div>
          <h3 className="font-semibold text-white text-sm">{title}</h3>
          <p className="text-slate-400 text-xs">
            {matched} of {total} keywords
          </p>
        </div>
      </div>
      <div className="w-full bg-slate-700 rounded-full h-2 overflow-hidden">
        <div
          className={`h-full rounded-full bg-gradient-to-r ${statusColors[status]} transition-all duration-500`}
          style={{ width: total > 0 ? `${(matched / total) * 100}%` : '0%' }}
        />
      </div>
    </div>
  );
}

function FormattingWidget({ isValid }: { isValid: boolean }) {
  return (
    <div
      className={`rounded-xl p-4 border ${
        isValid
          ? 'bg-emerald-500/10 border-emerald-500/20'
          : 'bg-rose-500/10 border-rose-500/20'
      }`}
    >
      <div className="flex items-center gap-3">
        <div
          className={`w-10 h-10 rounded-lg flex items-center justify-center ${
            isValid
              ? 'bg-gradient-to-br from-emerald-400 to-emerald-600'
              : 'bg-gradient-to-br from-rose-400 to-rose-600'
          }`}
        >
          {isValid ? (
            <CheckCircle className="w-5 h-5 text-white" />
          ) : (
            <AlertTriangle className="w-5 h-5 text-white" />
          )}
        </div>
        <div>
          <h3 className="font-semibold text-white text-sm">ATS Formatting</h3>
          <p className={`text-xs ${isValid ? 'text-emerald-400' : 'text-rose-400'}`}>
            {isValid ? 'No tables/images detected' : 'Tables or images may break ATS'}
          </p>
        </div>
      </div>
    </div>
  );
}

export function Report() {
  const { id } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const [application, setApplication] = useState<JobApplication | null>(null);
  const [keywords, setKeywords] = useState<ScanKeyword[]>([]);
  const [analysisResult] = useState<AnalysisResult | null>(
    location.state?.analysisResult || null
  );
  const [expandedKeyword, setExpandedKeyword] = useState<string | null>(null);
  const [showCoverLetter, setShowCoverLetter] = useState(false);
  const [coverLetter, setCoverLetter] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);

  useEffect(() => {
    if (id) {
      loadData(id);
    }
  }, [id]);

  const loadData = async (appId: string) => {
    const { data: appData } = await supabase
      .from('job_applications')
      .select('*')
      .eq('id', appId)
      .maybeSingle();

    const { data: keywordData } = await supabase
      .from('scan_keywords')
      .select('*')
      .eq('application_id', appId);

    if (appData) {
      setApplication(appData);
    }
    if (keywordData) {
      setKeywords(keywordData);
    }
  };

  const getScore = (): number => {
    if (analysisResult) return analysisResult.score;
    if (application) return application.match_score;
    return 0;
  };

  const getMissingKeywords = (): ScanKeyword[] => {
    return keywords.filter((k) => !k.is_matched);
  };

  const generateCoverLetter = async () => {
    if (!application) return;

    setIsGenerating(true);

    await new Promise((resolve) => setTimeout(resolve, 2000));

    const jobTitle = application.job_title;
    const company = application.company_name;
    const keySkills = keywords
      .slice(0, 5)
      .map((k) => k.keyword)
      .join(', ');

    const generatedLetter = `Dear Hiring Manager,

I am writing to express my strong interest in the ${jobTitle} position at ${company}. With extensive experience in ${keySkills}, I am confident in my ability to contribute meaningfully to your team and drive impactful results.

In my previous roles, I have demonstrated expertise in ${keywords[0]?.keyword || 'software development'}, delivering high-quality solutions while collaborating effectively with cross-functional teams. My technical skills combined with my problem-solving abilities and attention to detail align well with the requirements outlined in your job description.

I would welcome the opportunity to discuss how my background, skills, and enthusiasm for innovation can benefit ${company}. I am excited about the possibility of joining your team and contributing to your continued success. Thank you for your time and consideration.

Best regards,
[Your Name]`;

    setCoverLetter(generatedLetter);
    setShowCoverLetter(true);
    setIsGenerating(false);
  };

  const score = getScore();

  return (
    <div className="pt-20 pb-8 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <button
            onClick={() => navigate(-1)}
            className="flex items-center gap-1 text-slate-400 hover:text-white mb-2 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span className="text-sm">Back</span>
          </button>
          <h1 className="text-3xl font-bold text-white">Analysis Report</h1>
          {application && (
            <p className="text-slate-400 mt-1">
              {application.job_title} at {application.company_name}
            </p>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        <div className="lg:col-span-1 flex flex-col items-center justify-center bg-slate-800/50 rounded-2xl border border-slate-700 p-8">
          <CircularProgress score={score} />
          <p
            className={`mt-4 text-sm font-medium ${
              score >= 80
                ? 'text-emerald-400'
                : score >= 60
                ? 'text-amber-400'
                : 'text-rose-400'
            }`}
          >
            {score >= 80
              ? 'Excellent Match'
              : score >= 60
              ? 'Good Match'
              : 'Needs Improvement'}
          </p>
        </div>

        <div className="lg:col-span-2 grid grid-cols-1 sm:grid-cols-3 gap-4">
          <MetricWidget
            title="Hard Skills"
            icon={CheckCircle}
            matched={analysisResult?.hardSkills.matched || 0}
            total={analysisResult?.hardSkills.total || 0}
            status={
              (analysisResult?.hardSkills.matched || 0) >=
              (analysisResult?.hardSkills.total || 0) * 0.8
                ? 'success'
                : (analysisResult?.hardSkills.matched || 0) >=
                  (analysisResult?.hardSkills.total || 0) * 0.5
                ? 'warning'
                : 'error'
            }
          />
          <MetricWidget
            title="Soft Skills"
            icon={CheckCircle}
            matched={analysisResult?.softSkills.matched || 0}
            total={analysisResult?.softSkills.total || 0}
            status={
              (analysisResult?.softSkills.matched || 0) >=
              (analysisResult?.softSkills.total || 0) * 0.8
                ? 'success'
                : (analysisResult?.softSkills.matched || 0) >=
                  (analysisResult?.softSkills.total || 0) * 0.5
                ? 'warning'
                : 'error'
            }
          />
          <FormattingWidget isValid={analysisResult?.formattingFlag ?? true} />
        </div>
      </div>

      <div className="bg-slate-800/50 rounded-2xl border border-slate-700 p-6 mb-6">
        <h2 className="text-xl font-semibold text-white mb-4 flex items-center gap-2">
          <Lightbulb className="w-5 h-5 text-amber-400" />
          Missing Target Keywords
        </h2>

        {getMissingKeywords().length === 0 ? (
          <div className="text-center py-8 text-slate-400">
            <CheckCircle className="w-12 h-12 mx-auto mb-3 text-emerald-400" />
            <p>All target keywords are present in your resume!</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {getMissingKeywords().map((keyword) => (
              <div
                key={keyword.id}
                className="bg-slate-900/80 rounded-xl border border-slate-700 overflow-hidden"
              >
                <button
                  onClick={() =>
                    setExpandedKeyword(expandedKeyword === keyword.id ? null : keyword.id)
                  }
                  className="w-full px-4 py-3 flex items-center justify-between text-left hover:bg-slate-800 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <XCircle className="w-5 h-5 text-rose-400 flex-shrink-0" />
                    <span className="font-medium text-white">{keyword.keyword}</span>
                  </div>
                  <span
                    className={`text-xs px-2 py-1 rounded ${
                      keyword.keyword_type === 'soft'
                        ? 'bg-blue-500/20 text-blue-400'
                        : 'bg-cyan-500/20 text-cyan-400'
                    }`}
                  >
                    {keyword.keyword_type}
                  </span>
                </button>

                {expandedKeyword === keyword.id && keyword.suggestion && (
                  <div className="px-4 pb-4 pt-0">
                    <div className="bg-cyan-500/10 rounded-lg p-3 border border-cyan-500/20">
                      <p className="text-cyan-400 text-sm mb-1 font-medium">AI Suggestion:</p>
                      <p className="text-slate-300 text-sm leading-relaxed">
                        {keyword.suggestion}
                      </p>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="bg-slate-800/50 rounded-2xl border border-slate-700 p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-semibold text-white flex items-center gap-2">
            <FileText className="w-5 h-5 text-cyan-400" />
            AI Cover Letter Assistant
          </h2>
          <button
            onClick={generateCoverLetter}
            disabled={isGenerating || !application}
            className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-cyan-500 to-blue-600 text-white rounded-lg font-medium hover:opacity-90 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isGenerating ? (
              <>
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                <span>Generating...</span>
              </>
            ) : (
              <>
                <Mail className="w-4 h-4" />
                <span>Generate Cover Letter</span>
              </>
            )}
          </button>
        </div>

        {showCoverLetter && (
          <div className="mt-4 bg-slate-900/80 rounded-xl p-6 border border-slate-700">
            <pre className="text-slate-300 whitespace-pre-wrap font-sans text-sm leading-relaxed">
              {coverLetter}
            </pre>
          </div>
        )}

        {!showCoverLetter && (
          <p className="text-slate-400 text-sm">
            Generate a tailored cover letter based on your job description and resume analysis.
          </p>
        )}
      </div>
    </div>
  );
}
