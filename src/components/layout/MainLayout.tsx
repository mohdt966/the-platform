import { NavLink, Outlet } from 'react-router-dom';
import { Users, ClipboardList, Search, Plus, Printer, Settings } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useStore } from '../../store/useStore';
import { SettingsModal } from '../modals/SettingsModal';
import { AddPatientModal } from '../modals/AddPatientModal';
import { PrintModal } from '../modals/PrintModal';

export function MainLayout() {
  const { setSettingsOpen, setAddPatientOpen, setPrintOpen } = useStore();

  return (
    <div className="flex min-h-screen bg-white flex-col pl-2 md:pl-4 relative">
      {/* Modals */}
      <SettingsModal />
      <AddPatientModal />
      <PrintModal />

      {/* Decorative Left Strip */}
      <div className="fixed left-0 top-0 bottom-0 w-3 md:w-5 pointer-events-none z-50 overflow-hidden opacity-90">
        <div className="absolute top-[15%] left-0 w-full h-[20%] bg-[#FFCC00]"></div>
        <div className="absolute top-[25%] left-0 w-[80%] h-[35%] bg-[#41840C]"></div>
        <div className="absolute top-[40%] right-0 w-[60%] h-[40%] bg-[#60B9E5]"></div>
        <div className="absolute top-[40%] left-0 w-[80%] h-[50%] bg-[#00407A]"></div>
        <div className="absolute top-[70%] left-0 w-full h-[20%] bg-[#3C4C96]"></div>
        <div className="absolute top-[80%] left-0 w-[80%] h-[15%] bg-[#9861A5]"></div>
      </div>

      {/* Top Navbar */}
      <header className="h-20 flex items-center px-4 md:px-6 border-b bg-white shrink-0 justify-between">
        <div className="flex items-center gap-8">
          <div className="flex items-center">
            <img src="/logo.png" alt="St. Franziskus-Hospital Ahlen" className="h-12" />
          </div>
          
          <nav className="flex items-center space-x-2">
            <NavLink
              to="/active"
              className={({ isActive }) =>
                cn(
                  "flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors",
                  isActive
                    ? "bg-primary/10 text-primary"
                    : "text-gray-600 hover:text-gray-900 hover:bg-gray-100"
                )
              }
            >
              <Users className="h-4 w-4" />
              Patienten
            </NavLink>
            
            <NavLink
              to="/follow-up"
              className={({ isActive }) =>
                cn(
                  "flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors",
                  isActive
                    ? "bg-primary/10 text-primary"
                    : "text-gray-600 hover:text-gray-900 hover:bg-gray-100"
                )
              }
            >
              <ClipboardList className="h-4 w-4" />
              Entlassungen
            </NavLink>
          </nav>
        </div>

        {/* Global Actions */}
        <div className="flex items-center gap-4">
          <button 
            onClick={() => setSettingsOpen(true)}
            className="flex items-center gap-2 px-3 py-1.5 text-sm font-medium text-gray-700 bg-white border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors shadow-sm"
          >
            <Settings className="h-4 w-4" />
            Einstellungen
          </button>

          <div className="relative hidden md:block">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
            <input 
              type="text" 
              placeholder="Patienten suchen..."
              className="pl-9 pr-4 py-1.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary w-64 bg-gray-50"
            />
          </div>
          
          <button
            onClick={() => setPrintOpen(true)}
            className="hidden md:flex items-center gap-2 px-3 py-1.5 text-sm font-medium text-gray-700 bg-white border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors shadow-sm"
          >
            <Printer className="h-4 w-4" />
            Druckansicht
          </button>
          
          <button 
            onClick={() => setAddPatientOpen(true)}
            className="flex items-center gap-2 px-3 py-1.5 text-sm font-medium text-white bg-primary rounded-lg hover:bg-primary/90 transition-colors shadow-sm"
          >
            <Plus className="h-4 w-4" />
            Patient hinzufügen
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-w-0 overflow-hidden pl-2">
        <Outlet />
      </main>
    </div>
  );
}
