import { NavLink } from 'react-router-dom';
import { LayoutDashboard, FileSearch, BarChart3, ScanLine } from 'lucide-react';

export function Navbar() {
  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    `flex items-center gap-2 px-4 py-2 rounded-lg transition-all duration-200 ${
      isActive
        ? 'bg-slate-800 text-white shadow-lg'
        : 'text-slate-300 hover:bg-slate-700/50 hover:text-white'
    }`;

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-slate-900/95 backdrop-blur-sm border-b border-slate-700">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center gap-2">
            <ScanLine className="w-8 h-8 text-cyan-400" />
            <span className="text-xl font-bold bg-gradient-to-r from-cyan-400 to-blue-500 bg-clip-text text-transparent">
              ScanMatch AI
            </span>
          </div>

          <div className="flex items-center gap-1 sm:gap-2">
            <NavLink to="/" className={navLinkClass}>
              <LayoutDashboard className="w-5 h-5" />
              <span className="hidden sm:inline">Dashboard</span>
            </NavLink>

            <NavLink to="/workspace" className={navLinkClass}>
              <FileSearch className="w-5 h-5" />
              <span className="hidden sm:inline">Scanner</span>
            </NavLink>

            <NavLink to="/report" className={navLinkClass}>
              <BarChart3 className="w-5 h-5" />
              <span className="hidden sm:inline">Report</span>
            </NavLink>
          </div>
        </div>
      </div>
    </nav>
  );
}
