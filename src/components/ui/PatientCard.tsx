import { useState, useRef, useEffect } from 'react';
import { Clock, GripVertical, Trash2, LogOut, X } from 'lucide-react';
import { RichTextEditor } from './RichTextEditor';
import { useStore, type Patient } from '../../store/useStore';

interface PatientCardProps {
  patient: Patient;
  dragHandleProps?: any; // To allow attaching a drag handle
}

const STATUS_OPTIONS = [
  { label: 'Stabil', color: 'bg-green-500', text: '' },
  { label: 'Neu', color: 'bg-blue-500', text: 'Neu' },
  { label: 'Instabil', color: 'bg-yellow-500', text: '' },
  { label: 'Wichtig', color: 'bg-red-500', text: '' },
  { label: 'Entlassung', color: 'bg-gray-500', text: 'E' }
];

export function PatientCard({ patient, dragHandleProps }: PatientCardProps) {
  const { updatePatient, removePatient, dischargeToEntlassungen } = useStore();

  const initialStatus = STATUS_OPTIONS.find(opt => opt.label === patient.status) || STATUS_OPTIONS[0];
  const [isStatusOpen, setIsStatusOpen] = useState(false);
  const [isDischargeOpen, setIsDischargeOpen] = useState(false);
  const [isDischargeFormOpen, setIsDischargeFormOpen] = useState(false);
  const [dischargeTasks, setDischargeTasks] = useState('');
  const [dischargeDoctor, setDischargeDoctor] = useState('');
  const dropdownRef = useRef<HTMLDivElement>(null);
  const dischargeRef = useRef<HTMLDivElement>(null);

  const handleConfirmDischarge = (e: React.FormEvent) => {
    e.preventDefault();
    dischargeToEntlassungen(patient.id, dischargeTasks.trim(), dischargeDoctor.trim());
    setIsDischargeFormOpen(false);
    setDischargeTasks('');
    setDischargeDoctor('');
  };

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsStatusOpen(false);
      }
      if (dischargeRef.current && !dischargeRef.current.contains(event.target as Node)) {
        setIsDischargeOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <div className="bg-white rounded-xl border border-gray-200 shadow-sm hover:shadow-md transition-shadow flex flex-col overflow-hidden group relative h-full">
      {/* Drag Handle (visible on hover) */}
      <div 
        {...dragHandleProps}
        className="absolute top-2 left-0.5 opacity-0 group-hover:opacity-100 transition-opacity cursor-grab text-gray-400 hover:text-gray-600"
      >
        <GripVertical className="w-4 h-4" />
      </div>

      {/* Card Header */}
      <div className="px-2.5 py-1.5 pl-5 border-b border-gray-100 flex items-start justify-between bg-gray-50/30">
        <div className="flex flex-col flex-1 min-w-0 pr-2">
          <div className="flex items-center gap-2 relative" ref={dropdownRef}>
            <button 
              onClick={() => setIsStatusOpen(!isStatusOpen)}
              className={`flex items-center justify-center rounded-full flex-shrink-0 cursor-pointer text-white font-bold text-[8px] leading-none ${initialStatus.text ? 'px-1.5 h-3.5' : 'w-2.5 h-2.5'} ${initialStatus.color}`}
              title={initialStatus.label}
            >
              {initialStatus.text}
            </button>
            
            {/* Dropdown Menu */}
            {isStatusOpen && (
              <div className="absolute top-full left-0 mt-1 w-32 bg-white border border-gray-100 shadow-lg rounded-md overflow-hidden z-20 py-1">
                {STATUS_OPTIONS.map((opt) => (
                  <button
                    key={opt.label}
                    onClick={() => {
                      updatePatient(patient.id, { status: opt.label });
                      setIsStatusOpen(false);
                    }}
                    className={`w-full text-left px-3 py-1.5 text-[10px] font-medium flex items-center gap-2 hover:bg-gray-50 ${opt.label === patient.status ? 'bg-gray-50 text-gray-900' : 'text-gray-600'}`}
                  >
                    <span className={`flex items-center justify-center rounded-full flex-shrink-0 text-white font-bold text-[8px] leading-none ${opt.text ? 'px-1.5 h-3.5' : 'w-2.5 h-2.5'} ${opt.color}`}>
                      {opt.text}
                    </span>
                    {opt.label}
                  </button>
                ))}
              </div>
            )}
            
            <div className="flex items-baseline gap-1.5 flex-1 min-w-0 overflow-hidden">
              <span 
                contentEditable 
                suppressContentEditableWarning 
                onBlur={(e) => updatePatient(patient.id, { name: e.currentTarget.textContent || patient.name })}
                className="font-bold text-gray-900 text-sm leading-none bg-transparent border-none outline-none focus:ring-0 whitespace-nowrap truncate min-w-[50px] cursor-text"
              >
                {patient.name}
              </span>
              <span className="font-medium text-gray-600 text-[10px] leading-none whitespace-nowrap flex-shrink-0">
                Zimmer <span 
                  contentEditable 
                  suppressContentEditableWarning 
                  onBlur={(e) => updatePatient(patient.id, { room: e.currentTarget.textContent || patient.room })}
                  className="outline-none focus:ring-0 cursor-text min-w-[20px] inline-block"
                >
                  {patient.room}
                </span>
              </span>
            </div>
          </div>
          <div className="text-[10px] text-gray-400 mt-1 flex items-center gap-1.5 leading-none w-full min-w-0 overflow-hidden">
            <span className="truncate whitespace-nowrap">
              Geb: <span 
                contentEditable 
                suppressContentEditableWarning 
                onBlur={(e) => updatePatient(patient.id, { dob: e.currentTarget.textContent || patient.dob })}
                className="outline-none focus:ring-0 cursor-text min-w-[50px] inline-block"
              >
                {patient.dob}
              </span>
            </span>
            <span className="w-0.5 h-0.5 bg-gray-300 rounded-full flex-shrink-0"></span>
            <div className="flex items-center min-w-0 truncate whitespace-nowrap">
              <Clock className="w-2.5 h-2.5 mr-0.5 flex-shrink-0" />
              <span className="truncate">Bearb.: gerade eben</span>
            </div>
          </div>
        </div>
        {/* Entlassen action with two options */}
        <div
          ref={dischargeRef}
          className={`relative flex items-center transition-opacity ${isDischargeOpen ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'}`}
        >
          <button
            onClick={() => setIsDischargeOpen(!isDischargeOpen)}
            className="text-[10px] font-semibold text-primary bg-primary/5 px-2 py-1 rounded hover:bg-primary/10 transition-colors"
          >
            Entlassen
          </button>

          {isDischargeOpen && (
            <div className="absolute top-full right-0 mt-1 w-48 bg-white border border-gray-100 shadow-lg rounded-md overflow-hidden z-30 py-1">
              <button
                onClick={() => {
                  setIsDischargeFormOpen(true);
                  setIsDischargeOpen(false);
                }}
                className="w-full text-left px-3 py-2 text-[11px] font-medium text-gray-700 flex items-center gap-2 hover:bg-gray-50"
              >
                <LogOut className="w-3.5 h-3.5 text-primary" />
                Nach Entlassungen
              </button>
              <button
                onClick={() => {
                  if (window.confirm(`${patient.name} endgültig löschen?`)) {
                    removePatient(patient.id);
                  }
                  setIsDischargeOpen(false);
                }}
                className="w-full text-left px-3 py-2 text-[11px] font-medium text-red-600 flex items-center gap-2 hover:bg-red-50"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Löschen
              </button>
            </div>
          )}
        </div>
      </div>
      
      {/* Card Body - Inline Editor */}
      <div className="px-2.5 py-1.5 flex-1 cursor-text bg-white">
        <RichTextEditor
          content={patient.content}
          onChange={(content) => updatePatient(patient.id, { content })}
        />
      </div>

      {/* Discharge task-entry modal */}
      {isDischargeFormOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-gray-900/60 backdrop-blur-sm p-4"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) setIsDischargeFormOpen(false);
          }}
        >
          <div className="bg-white rounded-xl border border-gray-200 shadow-2xl w-full max-w-md overflow-hidden flex flex-col">
            <div className="px-4 py-2.5 border-b border-gray-100 flex items-center justify-between">
              <h2 className="text-sm font-bold text-gray-900">Nach Entlassungen verschieben</h2>
              <button
                type="button"
                onClick={() => setIsDischargeFormOpen(false)}
                className="text-gray-400 hover:text-gray-600 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form id={`discharge-form-${patient.id}`} onSubmit={handleConfirmDischarge} className="px-4 py-3 space-y-3">
              <p className="text-[11px] text-gray-500 leading-snug">
                {patient.name} · Zimmer {patient.room} wird in die Entlassungen-Tabelle verschoben.
              </p>
              <div>
                <label className="block text-[10px] font-semibold uppercase tracking-wide text-gray-500 mb-1">
                  Aufgaben
                </label>
                <textarea
                  value={dischargeTasks}
                  onChange={(e) => setDischargeTasks(e.target.value)}
                  rows={3}
                  autoFocus
                  placeholder="z. B. Arztbrief schreiben, Histologie nachfordern"
                  className="w-full text-sm border border-gray-200 rounded-md px-2.5 py-1.5 outline-none focus:border-primary focus:ring-1 focus:ring-primary bg-white resize-none"
                />
              </div>
              <div>
                <label className="block text-[10px] font-semibold uppercase tracking-wide text-gray-500 mb-1">
                  Zuständiger Arzt
                </label>
                <input
                  value={dischargeDoctor}
                  onChange={(e) => setDischargeDoctor(e.target.value)}
                  placeholder="z. B. Dr. Müller"
                  className="w-full text-sm border border-gray-200 rounded-md px-2.5 py-1.5 outline-none focus:border-primary focus:ring-1 focus:ring-primary bg-white"
                />
              </div>
            </form>

            <div className="px-4 py-3 border-t border-gray-100 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setIsDischargeFormOpen(false)}
                className="px-4 py-2 text-sm font-medium text-gray-600 hover:text-gray-900 transition-colors"
              >
                Abbrechen
              </button>
              <button
                form={`discharge-form-${patient.id}`}
                type="submit"
                className="px-4 py-2 bg-primary text-white rounded-md text-sm font-medium hover:bg-primary/90"
              >
                Verschieben
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
