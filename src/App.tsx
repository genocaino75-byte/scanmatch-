import { useEffect, useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Navbar } from './components/Navbar';
import { Dashboard } from './pages/Dashboard';
import { Workspace } from './pages/Workspace';
import { Report } from './pages/Report';
import { supabase } from './lib/supabase';

function App() {
  const [initialized, setInitialized] = useState(false);

  useEffect(() => {
    initializeMockData();
  }, []);

  const initializeMockData = async () => {
    const { data: existing } = await supabase
      .from('job_applications')
      .select('id')
      .limit(1);

    if (!existing || existing.length === 0) {
      await supabase.from('job_applications').insert({
        job_title: 'Frontend Developer',
        company_name: 'Tech Corp',
        status: 'to_apply',
        match_score: 45,
        job_description: `We are looking for a talented Frontend Developer to join our growing team. The ideal candidate should have strong experience with React, TypeScript, and modern CSS frameworks. Experience with state management libraries like Redux or Zustand is required. Knowledge of testing frameworks such as Jest and Cypress is a plus. You should be comfortable working in an Agile environment and have excellent communication skills. Experience with CI/CD pipelines and AWS is preferred.`,
        resume_text: `John Doe
Frontend Engineer

EXPERIENCE
Senior Frontend Engineer - StartupXYZ (2021-Present)
- Built responsive web applications using React and TypeScript
- Implemented state management using Redux Toolkit
- Collaborated with design team to create pixel-perfect UIs
- Mentored junior developers

Frontend Developer - WebAgency (2019-2021)
- Developed client websites using Vue.js and JavaScript
- Created reusable component libraries
- Optimized web performance achieving 95+ Lighthouse scores

SKILLS
React, TypeScript, JavaScript, HTML, CSS, Tailwind, Redux, Git, Jest`,
      });
    }

    setInitialized(true);
  };

  if (!initialized) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="w-10 h-10 border-2 border-cyan-400 border-t-transparent rounded-full animate-spin" />
          <p className="text-slate-400">Initializing ScanMatch AI...</p>
        </div>
      </div>
    );
  }

  return (
    <BrowserRouter>
      <div className="min-h-screen bg-slate-950">
        <Navbar />
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/workspace" element={<Workspace />} />
          <Route path="/workspace/:id" element={<Workspace />} />
          <Route path="/report/:id" element={<Report />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </div>
    </BrowserRouter>
  );
}

export default App;
