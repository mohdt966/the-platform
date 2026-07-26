import React, { useState, useMemo } from 'react';
import { Plus, Trash2, Search, Filter, X, ChevronDown, ChevronRight } from 'lucide-react';
import { useStore } from '../store/useStore';

export function Entlassungen() {
  const { dischargeEntries, addDischargeEntry, updateDischargeEntry, removeDischargeEntry } = useStore();

  const [newPatientData, setNewPatientData] = useState('');
  const [newTasks, setNewTasks] = useState('');
  const [newDoctor, setNewDoctor] = useState('');

  const [searchPatient, setSearchPatient] = useState('');
  const [filterDoctor, setFilterDoctor] = useState('');
  const [showAddForm, setShowAddForm] = useState(false);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const handleAddEntry = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPatientData.trim()) return;

    addDischargeEntry({
      patientData: newPatientData,
      tasks: newTasks,
      doctor: newDoctor,
      content: '',
    });
    setNewPatientData('');
    setNewTasks('');
    setNewDoctor('');
    setShowAddForm(false);
  };

  const uniqueDoctors = useMemo(() => {
    const docs = new Set(dischargeEntries.map(e => e.doctor).filter(Boolean));
    return Array.from(docs);
  }, [dischargeEntries]);

  const filteredEntries = useMemo(() => {
    return dischargeEntries.filter(entry => {
      const matchesPatient = entry.patientData.toLowerCase().includes(searchPatient.toLowerCase());
      const matchesDoctor = filterDoctor ? entry.doctor === filterDoctor : true;
      return matchesPatient && matchesDoctor;
    });
  }, [dischargeEntries, searchPatient, filterDoctor]);

  return (
    <div className="p-6 h-full flex flex-col bg-gray-50/50 relative">

      <div className="flex items-center justify-between mb-4">
        <span className="text-sm font-semibold text-gray-600 bg-white border border-gray-200 px-3 py-1.5 rounded-lg shadow-sm">
          {dischargeEntries.length} Entlassung{dischargeEntries.length === 1 ? '' : 'en'}
        </span>
        <button
          onClick={() => setShowAddForm(true)}
          className="flex items-center gap-2 px-4 py-2 bg-primary text-white font-medium rounded-lg hover:bg-primary/90 transition-colors text-sm shadow-sm"
        >
          <Plus className="h-4 w-4" />
          Aufgabe hinzufügen
        </button>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden flex-1 flex flex-col">
        {/* Table */}
        <div className="flex-1 overflow-auto">
          <table className="w-full text-left border-collapse">
            <thead className="bg-white sticky top-0 z-10 shadow-sm">
              <tr>
                <th className="px-6 py-4 border-b border-gray-200">
                  <div className="flex flex-col gap-2">
                    <span className="text-sm font-semibold text-gray-600">Patientendaten</span>
                    <div className="relative">
                      <Search className="absolute left-2 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-gray-400" />
                      <input
                        type="text"
                        placeholder="Patient suchen..."
                        value={searchPatient}
                        onChange={(e) => setSearchPatient(e.target.value)}
                        className="pl-7 pr-2 py-1.5 text-xs border border-gray-200 rounded focus:outline-none focus:ring-1 focus:ring-primary/20 focus:border-primary w-full font-normal"
                      />
                    </div>
                  </div>
                </th>
                <th className="px-6 py-4 border-b border-gray-200 align-top">
                  <div className="flex flex-col gap-2">
                    <span className="text-sm font-semibold text-gray-600">Aufgaben</span>
                  </div>
                </th>
                <th className="px-6 py-4 border-b border-gray-200">
                  <div className="flex flex-col gap-2">
                    <span className="text-sm font-semibold text-gray-600">Zuständiger Arzt</span>
                    <div className="relative">
                      <Filter className="absolute left-2 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-gray-400" />
                      <select
                        value={filterDoctor}
                        onChange={(e) => setFilterDoctor(e.target.value)}
                        className="pl-7 pr-2 py-1.5 text-xs border border-gray-200 rounded focus:outline-none focus:ring-1 focus:ring-primary/20 focus:border-primary w-full font-normal appearance-none bg-white cursor-pointer"
                      >
                        <option value="">Alle Ärzte</option>
                        {uniqueDoctors.map(doc => (
                          <option key={doc} value={doc}>{doc}</option>
                        ))}
                      </select>
                    </div>
                  </div>
                </th>
                <th className="px-6 py-4 border-b border-gray-200 w-24 align-top">
                  <div className="flex flex-col gap-2">
                    <span className="text-sm font-semibold text-gray-600">Aktionen</span>
                  </div>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filteredEntries.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-6 py-8 text-center text-gray-500">
                    Keine passenden Einträge gefunden.
                  </td>
                </tr>
              ) : (
                filteredEntries.map((entry) => (
                  <React.Fragment key={entry.id}>
                    <tr className="hover:bg-gray-50 transition-colors group">
                      <td className="px-6 py-4 text-sm text-gray-900 align-top">
                        <div className="flex items-start gap-2">
                          {entry.content ? (
                            <button
                              onClick={() => setExpandedId(expandedId === entry.id ? null : entry.id)}
                              className="mt-0.5 text-gray-400 hover:text-gray-700 transition-colors"
                              title="Originale Patientenkarte anzeigen"
                            >
                              {expandedId === entry.id ? (
                                <ChevronDown className="h-4 w-4" />
                              ) : (
                                <ChevronRight className="h-4 w-4" />
                              )}
                            </button>
                          ) : (
                            <span className="w-4 inline-block" />
                          )}
                          <span>{entry.patientData}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-600 align-top">
                        <div
                          contentEditable
                          suppressContentEditableWarning
                          onBlur={(e) => updateDischargeEntry(entry.id, { tasks: e.currentTarget.textContent || '' })}
                          className="outline-none focus:ring-1 focus:ring-primary/30 rounded px-1 -mx-1 min-h-[1.25rem] cursor-text empty:before:content-['Aufgabe_hinzufügen…'] empty:before:text-gray-300"
                        >
                          {entry.tasks}
                        </div>
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-600 align-top">
                        <div
                          contentEditable
                          suppressContentEditableWarning
                          onBlur={(e) => updateDischargeEntry(entry.id, { doctor: e.currentTarget.textContent || '' })}
                          className="outline-none focus:ring-1 focus:ring-primary/30 rounded px-1 -mx-1 min-h-[1.25rem] cursor-text empty:before:content-['Arzt…'] empty:before:text-gray-300"
                        >
                          {entry.doctor}
                        </div>
                      </td>
                      <td className="px-6 py-4 text-sm align-top">
                        <button
                          onClick={() => removeDischargeEntry(entry.id)}
                          className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-md transition-colors opacity-0 group-hover:opacity-100"
                          title="Eintrag entfernen"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </td>
                    </tr>
                    {expandedId === entry.id && entry.content && (
                      <tr className="bg-gray-50/70">
                        <td colSpan={4} className="px-6 py-4">
                          <div className="text-[11px] font-semibold text-gray-500 uppercase tracking-wide mb-1">
                            Originale Patientenkarte
                          </div>
                          <div
                            className="prose prose-sm max-w-none text-xs text-gray-700 bg-white border border-gray-200 rounded-lg p-3"
                            dangerouslySetInnerHTML={{ __html: entry.content }}
                          />
                        </td>
                      </tr>
                    )}
                  </React.Fragment>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add New Entry Modal */}
      {showAddForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-lg overflow-hidden flex flex-col max-h-[90vh]">
            <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
              <h2 className="text-lg font-bold text-gray-900">Aufgabe hinzufügen</h2>
              <button
                onClick={() => setShowAddForm(false)}
                className="text-gray-400 hover:text-gray-600 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 overflow-y-auto">
              <form id="add-task-form" onSubmit={handleAddEntry} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Patientendaten</label>
                  <input
                    type="text"
                    value={newPatientData}
                    onChange={(e) => setNewPatientData(e.target.value)}
                    placeholder="z. B. John Doe, 72M, Zimmer 101A"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary text-sm"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Aufgaben</label>
                  <input
                    type="text"
                    value={newTasks}
                    onChange={(e) => setNewTasks(e.target.value)}
                    placeholder="z. B. Arztbrief fertigstellen"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary text-sm"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Zuständiger Arzt</label>
                  <input
                    type="text"
                    value={newDoctor}
                    onChange={(e) => setNewDoctor(e.target.value)}
                    placeholder="e.g. Dr. Müller"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary text-sm"
                  />
                </div>
              </form>
            </div>

            <div className="px-6 py-4 border-t border-gray-100 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setShowAddForm(false)}
                className="px-4 py-2 text-sm font-medium text-gray-600 hover:text-gray-900 transition-colors"
              >
                Abbrechen
              </button>
              <button
                form="add-task-form"
                type="submit"
                className="px-4 py-2 bg-primary text-white rounded-md text-sm font-medium hover:bg-primary/90"
              >
                Speichern
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
