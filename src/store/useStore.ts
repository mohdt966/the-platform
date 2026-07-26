import { create } from 'zustand';

export type Section = {
  id: string;
  title: string;
};

export type Patient = {
  id: string;
  name: string;
  room: string;
  dob: string;
  status: string; // The badge label
  sectionId: string | null; // null means 'unspecific'
  content: string; // The rich text editor content
};

export type DischargeEntry = {
  id: string;
  patientData: string; // Summary line: name, DOB, room
  tasks: string;
  doctor: string;
  content: string; // Original rich-text card content (for expansion)
};

type StoreState = {
  sections: Section[];
  patients: Patient[];
  dischargeEntries: DischargeEntry[];
  isSettingsOpen: boolean;
  isAddPatientOpen: boolean;
  isPrintOpen: boolean;

  // Actions
  addSection: (title: string) => void;
  removeSection: (id: string) => void;
  updateSection: (id: string, title: string) => void;

  addPatient: (patient: Omit<Patient, 'id'>) => void;
  updatePatient: (id: string, updates: Partial<Patient>) => void;
  removePatient: (id: string) => void;

  reorderPatient: (activeId: string, overId: string) => void;
  movePatientToSection: (patientId: string, toSectionId: string | null) => void;

  // Discharge / Entlassungen
  addDischargeEntry: (entry: Omit<DischargeEntry, 'id'>) => void;
  updateDischargeEntry: (id: string, updates: Partial<DischargeEntry>) => void;
  removeDischargeEntry: (id: string) => void;
  dischargeToEntlassungen: (patientId: string, tasks?: string, doctor?: string) => void;

  setSettingsOpen: (isOpen: boolean) => void;
  setAddPatientOpen: (isOpen: boolean) => void;
  setPrintOpen: (isOpen: boolean) => void;
};

const initialSections: Section[] = [
  { id: 'section-1', title: 'Station 1A' },
  { id: 'section-2', title: 'Intensivstation' },
];

const DEFAULT_HTML = `
  <p><strong>Dx:</strong> Left MCA stroke</p>
  <p><strong>Summary:</strong> 72M, NIHSS 4, clinically stable.</p>
  <p><strong>Plan:</strong> MRI tomorrow, continue ASA, possible discharge this week.</p>
  <ul data-type="taskList">
    <li data-type="taskItem" data-checked="false">Echo</li>
    <li data-type="taskItem" data-checked="true">Brief</li>
    <li data-type="taskItem" data-checked="false">Family call</li>
  </ul>
`;

const initialPatients: Patient[] = [
  { id: 'p-1', name: 'John Doe', room: '101A', dob: '1954-05-12', status: 'Wichtig', sectionId: 'section-1', content: DEFAULT_HTML },
  { id: 'p-2', name: 'Alice Smith', room: '102B', dob: '1982-11-23', status: 'Stabil', sectionId: 'section-1', content: DEFAULT_HTML },
  { id: 'p-3', name: 'Robert Johnson', room: '103A', dob: '1945-02-08', status: 'Instabil', sectionId: 'section-2', content: DEFAULT_HTML },
  { id: 'p-4', name: 'Maria Garcia', room: '104C', dob: '1967-08-30', status: 'Entlassung', sectionId: 'section-2', content: DEFAULT_HTML },
];

const initialDischargeEntries: DischargeEntry[] = [
  {
    id: 'd-1',
    patientData: 'Hans Weber · Geb 1948-03-19 · Zimmer 110B',
    tasks: 'Arztbrief ausstehend, Histologie nachfordern',
    doctor: 'Dr. Müller',
    content: '<p><strong>Dx:</strong> Pneumonie, abgeheilt</p>',
  },
];

export const useStore = create<StoreState>((set) => ({
  sections: initialSections,
  patients: initialPatients,
  dischargeEntries: initialDischargeEntries,
  isSettingsOpen: false,
  isAddPatientOpen: false,
  isPrintOpen: false,

  addSection: (title) => set((state) => ({ 
    sections: [...state.sections, { id: `section-${Date.now()}`, title }] 
  })),
  removeSection: (id) => set((state) => ({ 
    sections: state.sections.filter(s => s.id !== id),
    // Move patients in removed section to unspecific (null)
    patients: state.patients.map(p => p.sectionId === id ? { ...p, sectionId: null } : p)
  })),
  updateSection: (id, title) => set((state) => ({
    sections: state.sections.map(s => s.id === id ? { ...s, title } : s)
  })),

  addPatient: (patient) => set((state) => ({
    patients: [...state.patients, { ...patient, id: `p-${Date.now()}` }]
  })),
  updatePatient: (id, updates) => set((state) => ({
    patients: state.patients.map(p => p.id === id ? { ...p, ...updates } : p)
  })),
  removePatient: (id) => set((state) => ({
    patients: state.patients.filter(p => p.id !== id)
  })),
  
  reorderPatient: (activeId, overId) => set((state) => {
    const oldIndex = state.patients.findIndex(p => p.id === activeId);
    const newIndex = state.patients.findIndex(p => p.id === overId);
    
    if (oldIndex === -1 || newIndex === -1) return state;
    
    const newPatients = [...state.patients];
    const [moved] = newPatients.splice(oldIndex, 1);
    
    // Update section to match the over item's section
    moved.sectionId = state.patients[newIndex].sectionId;
    
    newPatients.splice(newIndex, 0, moved);
    
    return { patients: newPatients };
  }),
  
  movePatientToSection: (patientId, toSectionId) => set((state) => {
    const patientIndex = state.patients.findIndex(p => p.id === patientId);
    if (patientIndex === -1) return state;
    
    const newPatients = [...state.patients];
    const [moved] = newPatients.splice(patientIndex, 1);
    moved.sectionId = toSectionId;
    
    // Push to the end of the target section by default
    newPatients.push(moved);
    
    return { patients: newPatients };
  }),

  addDischargeEntry: (entry) => set((state) => ({
    dischargeEntries: [...state.dischargeEntries, { ...entry, id: `d-${Date.now()}` }]
  })),
  updateDischargeEntry: (id, updates) => set((state) => ({
    dischargeEntries: state.dischargeEntries.map(e => e.id === id ? { ...e, ...updates } : e)
  })),
  removeDischargeEntry: (id) => set((state) => ({
    dischargeEntries: state.dischargeEntries.filter(e => e.id !== id)
  })),
  dischargeToEntlassungen: (patientId, tasks = '', doctor = '') => set((state) => {
    const patient = state.patients.find(p => p.id === patientId);
    if (!patient) return state;

    const summary = `${patient.name} · Geb ${patient.dob} · Zimmer ${patient.room}`;
    const entry: DischargeEntry = {
      id: `d-${Date.now()}`,
      patientData: summary,
      tasks,
      doctor,
      content: patient.content,
    };

    return {
      patients: state.patients.filter(p => p.id !== patientId),
      dischargeEntries: [...state.dischargeEntries, entry],
    };
  }),

  setSettingsOpen: (isOpen) => set({ isSettingsOpen: isOpen }),
  setAddPatientOpen: (isOpen) => set({ isAddPatientOpen: isOpen }),
  setPrintOpen: (isOpen) => set({ isPrintOpen: isOpen }),
}));
