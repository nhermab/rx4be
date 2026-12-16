import React, { useState } from 'react';
import { MapPin, Monitor, Terminal } from 'lucide-react';
import { JourneyProvider, useJourney } from './context/JourneyContext';
import { NetworkMap } from './components/NetworkMap';
import { PatientEditModal } from './components/PatientEditModal';
import { ProtocolInspector } from './components/ProtocolInspector';
import { StepWorkspace } from './components/StepWorkspace';
import { TopBar } from './components/TopBar';

const WorkspaceShell: React.FC = () => {
  const { presenterMode, currentStepMessages, lang } = useJourney();
  const [mobilePanel, setMobilePanel] = useState<'map' | 'ui' | 'wire'>('ui');

  return (
    <div
      className={`h-screen w-screen flex flex-col bg-slate-950 text-slate-100 overflow-hidden ${
        presenterMode ? 'presenter-mode' : ''
      }`}
    >
      <TopBar />

      {/* Mobile/Tablet Panel Switcher (< lg) */}
      <div className="lg:hidden shrink-0 grid grid-cols-3 border-b border-slate-800 bg-slate-900 text-xs font-semibold">
        <button
          type="button"
          onClick={() => setMobilePanel('map')}
          className={`py-2 flex items-center justify-center gap-1.5 border-b-2 cursor-pointer ${
            mobilePanel === 'map'
              ? 'border-sky-400 text-sky-300 bg-slate-800/50'
              : 'border-transparent text-slate-400'
          }`}
        >
          <MapPin className="w-3.5 h-3.5" />
          <span>{lang === 'nl' ? 'Kaart' : 'Map'}</span>
        </button>
        <button
          type="button"
          onClick={() => setMobilePanel('ui')}
          className={`py-2 flex items-center justify-center gap-1.5 border-b-2 cursor-pointer ${
            mobilePanel === 'ui'
              ? 'border-sky-400 text-sky-300 bg-slate-800/50'
              : 'border-transparent text-slate-400'
          }`}
        >
          <Monitor className="w-3.5 h-3.5" />
          <span>{lang === 'nl' ? 'Systeem' : 'Mock UI'}</span>
        </button>
        <button
          type="button"
          onClick={() => setMobilePanel('wire')}
          className={`py-2 flex items-center justify-center gap-1.5 border-b-2 cursor-pointer ${
            mobilePanel === 'wire'
              ? 'border-sky-400 text-sky-300 bg-slate-800/50'
              : 'border-transparent text-slate-400'
          }`}
        >
          <Terminal className="w-3.5 h-3.5" />
          <span>Wire ({currentStepMessages.length})</span>
        </button>
      </div>

      {/* 3-Panel Responsive Workspace */}
      <main className="flex-1 min-h-0 p-2.5 grid grid-cols-1 lg:grid-cols-[minmax(300px,0.95fr)_minmax(420px,1.45fr)_minmax(320px,1.05fr)] gap-2.5 overflow-hidden">
        <div className={`min-h-0 ${mobilePanel === 'map' ? 'block' : 'hidden lg:block'}`}>
          <NetworkMap />
        </div>
        <div className={`min-h-0 ${mobilePanel === 'ui' ? 'block' : 'hidden lg:block'}`}>
          <StepWorkspace />
        </div>
        <div className={`min-h-0 ${mobilePanel === 'wire' ? 'block' : 'hidden lg:block'}`}>
          <ProtocolInspector />
        </div>
      </main>

      <PatientEditModal />
    </div>
  );
};

export const App: React.FC = () => (
  <JourneyProvider>
    <WorkspaceShell />
  </JourneyProvider>
);

export default App;
