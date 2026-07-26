import { X, Printer } from 'lucide-react';
import { useStore, type Patient, type Section } from '../../store/useStore';

// Black-and-white status indicators (no color) for printed handover sheets.
const STATUS_SYMBOL: Record<string, string> = {
  Stabil: '✓',
  Neu: 'Neu',
  Instabil: '!',
  Wichtig: '!!',
  Entlassung: 'E',
};

function PrintCard({ patient }: { patient: Patient }) {
  const symbol = STATUS_SYMBOL[patient.status] ?? '•';
  return (
    <div className="print-card border border-black rounded-md px-2 py-1.5 break-inside-avoid bg-white">
      <div className="flex items-baseline gap-1.5 border-b border-black/40 pb-1 mb-1">
        <span
          className="inline-flex items-center justify-center rounded border border-black text-black font-bold leading-none flex-shrink-0"
          style={{ minWidth: '12px', height: '12px', padding: '0 2px', fontSize: '7px' }}
          title={patient.status}
        >
          {symbol}
        </span>
        <span className="font-bold text-black text-[10px] leading-tight">{patient.name}</span>
        <span className="text-[9px] text-black leading-tight ml-auto whitespace-nowrap">
          Zi. {patient.room}
        </span>
      </div>
      <div className="text-[8px] text-black/70 mb-1 leading-none">Geb: {patient.dob}</div>
      <div
        className="print-content prose prose-sm max-w-none text-[8.5px] leading-snug text-black"
        dangerouslySetInnerHTML={{ __html: patient.content }}
      />
    </div>
  );
}

export function PrintModal() {
  const { isPrintOpen, setPrintOpen, sections, patients } = useStore();

  if (!isPrintOpen) return null;

  const today = new Date().toLocaleDateString('de-DE', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  // Sections that have patients, plus an "unspecific" bucket.
  const groups: { section: Section | null; items: Patient[] }[] = [
    ...sections.map(section => ({
      section,
      items: patients.filter(p => p.sectionId === section.id),
    })),
    { section: null, items: patients.filter(p => p.sectionId === null) },
  ].filter(g => g.items.length > 0);

  return (
    <div className="fixed inset-0 z-[60] flex flex-col bg-gray-900/70 backdrop-blur-sm">
      {/* Toolbar (hidden when printing) */}
      <div className="no-print flex items-center justify-between px-6 py-3 bg-white border-b border-gray-200 shadow-sm">
        <div>
          <h2 className="text-base font-bold text-gray-900">Druckansicht — Übergabebogen</h2>
          <p className="text-xs text-gray-500">A4 · {patients.length} Patienten</p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={() => window.print()}
            className="flex items-center gap-2 px-4 py-2 bg-primary text-white rounded-lg text-sm font-medium hover:bg-primary/90 transition-colors shadow-sm"
          >
            <Printer className="h-4 w-4" />
            Drucken
          </button>
          <button
            onClick={() => setPrintOpen(false)}
            className="p-2 text-gray-500 hover:text-gray-800 hover:bg-gray-100 rounded-lg transition-colors"
            title="Schließen"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
      </div>

      {/* Scrollable preview area */}
      <div className="flex-1 overflow-auto py-6 flex justify-center">
        {/* A4 sheet */}
        <div id="print-area" className="print-sheet bg-white shadow-xl">
          <div className="print-sheet-inner">
            {/* Sheet header */}
            <div className="flex items-end justify-between border-b-2 border-black pb-1.5 mb-3">
              <div>
                <h1 className="text-sm font-bold text-black leading-tight">
                  St. Franziskus-Hospital Ahlen — Patientenübergabe
                </h1>
                <p className="text-[9px] text-black/70">{today}</p>
              </div>
              <div className="text-right text-[9px] text-black/70">
                <div className="font-semibold text-black">{patients.length} Patienten</div>
                <div>Arzt: ______________</div>
              </div>
            </div>

            {groups.map(({ section, items }) => (
              <div key={section?.id ?? 'unspecific'} className="mb-3 break-inside-avoid-page">
                <div className="text-[10px] font-bold uppercase tracking-wide text-black border-b border-black/50 mb-1.5 pb-0.5">
                  {section ? section.title : 'Ohne Station'}{' '}
                  <span className="font-normal text-black/50">({items.length})</span>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  {items.map(p => (
                    <PrintCard key={p.id} patient={p} />
                  ))}
                </div>
              </div>
            ))}

            {groups.length === 0 && (
              <p className="text-center text-gray-400 text-xs py-10">Keine Patienten vorhanden.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
