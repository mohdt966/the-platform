import { useState } from 'react';
import { useStore } from '../../store/useStore';
import { X, Plus, Trash2 } from 'lucide-react';

export function SettingsModal() {
  const { isSettingsOpen, setSettingsOpen, sections, addSection, removeSection, updateSection } = useStore();
  const [newSectionTitle, setNewSectionTitle] = useState('');

  if (!isSettingsOpen) return null;

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (newSectionTitle.trim()) {
      addSection(newSectionTitle.trim());
      setNewSectionTitle('');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="bg-white rounded-xl shadow-xl w-full max-w-md overflow-hidden flex flex-col">
        {/* Header */}
        <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
          <h2 className="text-lg font-bold text-gray-900">Einstellungen</h2>
          <button 
            onClick={() => setSettingsOpen(false)}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 flex flex-col gap-6">
          <div>
            <h3 className="text-sm font-semibold text-gray-900 mb-3">Stationen</h3>
            <div className="space-y-3">
              {sections.map(section => (
                <div key={section.id} className="flex items-center gap-2">
                  <input
                    value={section.title}
                    onChange={(e) => updateSection(section.id, e.target.value)}
                    className="flex-1 text-sm border border-gray-200 rounded-md px-3 py-2 outline-none focus:border-primary focus:ring-1 focus:ring-primary"
                  />
                  <button
                    onClick={() => removeSection(section.id)}
                    className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-md transition-colors"
                    title="Station entfernen"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
            
            <form onSubmit={handleAdd} className="mt-4 flex gap-2">
              <input
                value={newSectionTitle}
                onChange={(e) => setNewSectionTitle(e.target.value)}
                placeholder="Name der neuen Station..."
                className="flex-1 text-sm border border-gray-200 rounded-md px-3 py-2 outline-none focus:border-primary focus:ring-1 focus:ring-primary"
              />
              <button 
                type="submit"
                disabled={!newSectionTitle.trim()}
                className="px-3 py-2 bg-primary text-white rounded-md text-sm font-medium hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-1"
              >
                <Plus className="w-4 h-4" /> Hinzufügen
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
