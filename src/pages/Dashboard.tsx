import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Briefcase, Building2, ArrowRight, Trash2 } from 'lucide-react';
import { supabase, JobApplication } from '../lib/supabase';

const statusColumns = [
  { key: 'to_apply', label: 'To Apply', color: 'from-slate-500 to-slate-600' },
  { key: 'applied', label: 'Applied', color: 'from-blue-500 to-blue-600' },
  { key: 'interview', label: 'Interview', color: 'from-emerald-500 to-emerald-600' },
];

function ScoreBadge({ score }: { score: number }) {
  const getColor = () => {
    if (score >= 80) return 'from-emerald-400 to-emerald-600';
    if (score >= 60) return 'from-amber-400 to-amber-600';
    return 'from-rose-400 to-rose-600';
  };

  return (
    <div
      className={`w-14 h-14 rounded-full bg-gradient-to-br ${getColor()} flex items-center justify-center shadow-lg`}
    >
      <span className="text-white font-bold text-sm">{score}%</span>
    </div>
  );
}

export function Dashboard() {
  const navigate = useNavigate();
  const [applications, setApplications] = useState<JobApplication[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [newJob, setNewJob] = useState({ job_title: '', company_name: '' });

  useEffect(() => {
    fetchApplications();
  }, []);

  const fetchApplications = async () => {
    const { data } = await supabase
      .from('job_applications')
      .select('*')
      .order('created_at', { ascending: false });
    setApplications(data || []);
    setLoading(false);
  };

  const createApplication = async () => {
    if (!newJob.job_title || !newJob.company_name) return;

    const { data } = await supabase
      .from('job_applications')
      .insert({
        job_title: newJob.job_title,
        company_name: newJob.company_name,
        status: 'to_apply',
        match_score: 0,
      })
      .select()
      .single();

    if (data) {
      setApplications([data, ...applications]);
      setShowModal(false);
      setNewJob({ job_title: '', company_name: '' });
    }
  };

  const updateStatus = async (id: string, newStatus: JobApplication['status']) => {
    await supabase.from('job_applications').update({ status: newStatus }).eq('id', id);
    setApplications(
      applications.map((app) => (app.id === id ? { ...app, status: newStatus } : app))
    );
  };

  const deleteApplication = async (id: string) => {
    await supabase.from('job_applications').delete().eq('id', id);
    setApplications(applications.filter((app) => app.id !== id));
  };

  const getAppsByStatus = (status: string) =>
    applications.filter((app) => app.status === status);

  return (
    <div className="pt-20 pb-8 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-white">My Tracked Applications</h1>
          <p className="text-slate-400 mt-1">Track and optimize your job applications</p>
        </div>
        <button
          onClick={() => setShowModal(true)}
          className="flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-cyan-500 to-blue-600 text-white rounded-xl font-medium shadow-lg hover:shadow-cyan-500/25 transition-all duration-200 hover:scale-105"
        >
          <Plus className="w-5 h-5" />
          New Scan Setup
        </button>
      </div>

      {loading ? (
        <div className="flex items-center justify-center h-64">
          <div className="w-8 h-8 border-2 border-cyan-400 border-t-transparent rounded-full animate-spin" />
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {statusColumns.map((column) => (
            <div key={column.key} className="bg-slate-800/50 rounded-2xl p-4 border border-slate-700">
              <div className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-gradient-to-r ${column.color} mb-4`}>
                <span className="font-medium text-white text-sm">{column.label}</span>
                <span className="bg-white/20 text-white text-xs px-2 py-0.5 rounded-full">
                  {getAppsByStatus(column.key).length}
                </span>
              </div>

              <div className="space-y-3">
                {getAppsByStatus(column.key).map((app) => (
                  <div
                    key={app.id}
                    className="bg-slate-900/80 rounded-xl p-4 border border-slate-700 hover:border-cyan-500/50 transition-all duration-200 group cursor-pointer"
                    onClick={() => navigate(`/workspace/${app.id}`)}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <Briefcase className="w-4 h-4 text-cyan-400 flex-shrink-0" />
                          <h3 className="font-semibold text-white truncate">{app.job_title}</h3>
                        </div>
                        <div className="flex items-center gap-2 text-slate-400 text-sm">
                          <Building2 className="w-3.5 h-3.5 flex-shrink-0" />
                          <span className="truncate">{app.company_name}</span>
                        </div>
                      </div>
                      <ScoreBadge score={app.match_score} />
                    </div>

                    <div className="flex items-center gap-2 mt-3 pt-3 border-t border-slate-700">
                      {column.key !== 'interview' && (
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            const nextStatus = column.key === 'to_apply' ? 'applied' : 'interview';
                            updateStatus(app.id, nextStatus);
                          }}
                          className="flex items-center gap-1 px-2 py-1 text-xs text-cyan-400 hover:bg-cyan-400/10 rounded transition-colors"
                        >
                          <ArrowRight className="w-3 h-3" />
                          Move
                        </button>
                      )}
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          deleteApplication(app.id);
                        }}
                        className="flex items-center gap-1 px-2 py-1 text-xs text-rose-400 hover:bg-rose-400/10 rounded transition-colors ml-auto"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                ))}

                {getAppsByStatus(column.key).length === 0 && (
                  <div className="text-center py-8 text-slate-500 text-sm">
                    No applications
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
          <div className="bg-slate-800 rounded-2xl p-6 w-full max-w-md mx-4 border border-slate-700 shadow-2xl">
            <h2 className="text-xl font-bold text-white mb-4">New Job Application</h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1">Job Title</label>
                <input
                  type="text"
                  value={newJob.job_title}
                  onChange={(e) => setNewJob({ ...newJob, job_title: e.target.value })}
                  className="w-full px-4 py-2.5 bg-slate-900 border border-slate-600 rounded-lg text-white focus:ring-2 focus:ring-cyan-500 focus:border-transparent outline-none transition-all"
                  placeholder="e.g. Frontend Developer"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1">Company Name</label>
                <input
                  type="text"
                  value={newJob.company_name}
                  onChange={(e) => setNewJob({ ...newJob, company_name: e.target.value })}
                  className="w-full px-4 py-2.5 bg-slate-900 border border-slate-600 rounded-lg text-white focus:ring-2 focus:ring-cyan-500 focus:border-transparent outline-none transition-all"
                  placeholder="e.g. Tech Corp"
                />
              </div>
            </div>
            <div className="flex gap-3 mt-6">
              <button
                onClick={() => setShowModal(false)}
                className="flex-1 px-4 py-2.5 bg-slate-700 text-white rounded-lg hover:bg-slate-600 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={createApplication}
                disabled={!newJob.job_title || !newJob.company_name}
                className="flex-1 px-4 py-2.5 bg-gradient-to-r from-cyan-500 to-blue-600 text-white rounded-lg font-medium hover:opacity-90 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Create
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
