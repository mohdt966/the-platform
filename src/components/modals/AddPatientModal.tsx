import { useState } from 'react';
import { useStore } from '../../store/useStore';
import { X, Clock } from 'lucide-react';
import { RichTextEditor } from '../ui/RichTextEditor';

const STATUS_OPTIONS = [
  { label: 'Stabil', color: 'bg-green-500', text: '' },
  { label: 'Neu', color: 'bg-blue-500', text: 'Neu' },
  { label: 'Instabil', color: 'bg-yellow-500', text: '' },
  { label: 'Wichtig', color: 'bg-red-500', text: '' },
  { label: 'Entlassung', color: 'bg-gray-500', text: 'E' }
];

export function AddPatientModal() {
  const { isAddPatientOpen, setAddPatientOpen, sections, addPatient } = useStore();

  const [name, setName] = useState('');
  const [dob, setDob] = useState('');
  const [room, setRoom] = useState('');
  const [status, setStatus] = useState(STATUS_OPTIONS[0].label);
  const [sectionId, setSectionId] = useState<string>(''); // empty string means Unspecific (null)
  const [content, setContent] = useState('<p></p>');

  if (!isAddPatientOpen) return null;

  const selectedStatus = STATUS_OPTIONS.find(opt => opt.label === status) || STATUS_OPTIONS[0];

  const reset = () => {
    setName('');
    setDob('');
    setRoom('');
    setStatus(STATUS_OPTIONS[0].label);
    setSectionId('');
    setContent('<p></p>');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    addPatient({
      name: name.trim() || 'Unbekannter Patient',
      dob: dob.trim() || 'YYYY-MM-DD',
      room: room.trim() || '---',
      status,
      sectionId: sectionId === '' ? null : sectionId,
      content,
    });
    setAddPatientOpen(false);
    reset();
  };

  const handleClose = () => {
    setAddPatientOpen(false);
  };

  return (
    // Greyed-out backdrop
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-gray-900/60 backdrop-blur-sm p-4"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) handleClose();
      }}
    >
      {/* Card-shaped form (mirrors the patient card layout) */}
      <div className="bg-white rounded-xl border border-gray-200 shadow-2xl w-full max-w-xl overflow-hidden flex flex-col max-h-[92vh]">

        {/* Title bar */}
        <div className="px-4 py-2.5 border-b border-gray-100 flex items-center justify-between bg-white">
          <h2 className="text-sm font-bold text-gray-900">Neue Patientenkarte</h2>
          <button
            onClick={handleClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form id="add-patient-form" onSubmit={handleSubmit} className="overflow-y-auto">
          {/* Card header section */}
          <div className="px-4 py-3 border-b border-gray-100 bg-gray-50/40 space-y-3">
            {/* Status selector */}
            <div>
              <label className="block text-[10px] font-semibold uppercase tracking-wide text-gray-500 mb-1">Status</label>
              <div className="flex items-center gap-1.5">
                {STATUS_OPTIONS.map(opt => (
                  <button
                    key={opt.label}
                    type="button"
                    onClick={() => setStatus(opt.label)}
                    title={opt.label}
                    className={`flex items-center gap-1 rounded-full px-2 h-6 text-[10px] font-medium border transition-colors ${
                      status === opt.label
                        ? 'border-gray-400 bg-white text-gray-900 shadow-sm'
                        : 'border-transparent bg-white/60 text-gray-500 hover:bg-white'
                    }`}
                  >
                    <span className={`flex items-center justify-center rounded-full flex-shrink-0 text-white font-bold text-[8px] leading-none ${opt.text ? 'px-1.5 h-3.5' : 'w-2.5 h-2.5'} ${opt.color}`}>
                      {opt.text}
                    </span>
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              {/* Name */}
              <div className="col-span-2">
                <label className="block text-[10px] font-semibold uppercase tracking-wide text-gray-500 mb-1">Name</label>
                <input
                  value={name}
                  onChange={e => setName(e.target.value)}
                  className="w-full text-sm font-bold text-gray-900 border border-gray-200 rounded-md px-2.5 py-1.5 outline-none focus:border-primary focus:ring-1 focus:ring-primary bg-white"
                  placeholder="John Doe"
                  required
                  autoFocus
                />
              </div>
              {/* Zimmer */}
              <div>
                <label className="block text-[10px] font-semibold uppercase tracking-wide text-gray-500 mb-1">Zimmer</label>
                <input
                  value={room}
                  onChange={e => setRoom(e.target.value)}
                  className="w-full text-sm border border-gray-200 rounded-md px-2.5 py-1.5 outline-none focus:border-primary focus:ring-1 focus:ring-primary bg-white"
                  placeholder="101A"
                />
              </div>
              {/* Geburtsdatum */}
              <div>
                <label className="block text-[10px] font-semibold uppercase tracking-wide text-gray-500 mb-1">Geburtsdatum</label>
                <input
                  value={dob}
                  onChange={e => setDob(e.target.value)}
                  className="w-full text-sm border border-gray-200 rounded-md px-2.5 py-1.5 outline-none focus:border-primary focus:ring-1 focus:ring-primary bg-white"
                  placeholder="1950-01-01"
                />
              </div>
              {/* Section */}
              <div className="col-span-2">
                <label className="block text-[10px] font-semibold uppercase tracking-wide text-gray-500 mb-1">Station</label>
                <select
                  value={sectionId}
                  onChange={e => setSectionId(e.target.value)}
                  className="w-full text-sm border border-gray-200 rounded-md px-2.5 py-1.5 outline-none focus:border-primary focus:ring-1 focus:ring-primary bg-white"
                >
                  <option value="">Ohne Station</option>
                  {sections.map(sec => (
                    <option key={sec.id} value={sec.id}>{sec.title}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="flex items-center gap-1.5 text-[10px] text-gray-400 leading-none">
              <span className="flex items-center gap-1">
                <span className={`flex items-center justify-center rounded-full text-white font-bold text-[8px] leading-none ${selectedStatus.text ? 'px-1.5 h-3.5' : 'w-2.5 h-2.5'} ${selectedStatus.color}`}>
                  {selectedStatus.text}
                </span>
                Vorschau: {name || 'Name'} · Zimmer {room || '---'}
              </span>
              <span className="w-0.5 h-0.5 bg-gray-300 rounded-full" />
              <Clock className="w-2.5 h-2.5" />
              <span>neu</span>
            </div>
          </div>

          {/* Card body: details editor */}
          <div className="px-4 py-3">
            <label className="block text-[10px] font-semibold uppercase tracking-wide text-gray-500 mb-1">Details (Freitext)</label>
            <div className="border border-gray-200 rounded-md p-3 min-h-[150px] bg-white">
              <RichTextEditor
                content={content}
                onChange={setContent}
              />
            </div>
          </div>
        </form>

        {/* Footer */}
        <div className="px-4 py-3 border-t border-gray-100 flex justify-end gap-3 bg-white">
          <button
            type="button"
            onClick={handleClose}
            className="px-4 py-2 text-sm font-medium text-gray-600 hover:text-gray-900 transition-colors"
          >
            Abbrechen
          </button>
          <button
            form="add-patient-form"
            type="submit"
            className="px-4 py-2 bg-primary text-white rounded-md text-sm font-medium hover:bg-primary/90"
          >
            Patient hinzufügen
          </button>
        </div>
      </div>
    </div>
  );
}
