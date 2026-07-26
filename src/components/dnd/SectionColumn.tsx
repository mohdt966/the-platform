import { useDroppable } from '@dnd-kit/core';
import { SortableContext, rectSortingStrategy } from '@dnd-kit/sortable';
import type { Patient } from '../../store/useStore';
import { SortablePatientCard } from './SortablePatientCard';

interface SectionColumnProps {
  id: string;
  title: string;
  patients: Patient[];
}

export function SectionColumn({ id, title, patients }: SectionColumnProps) {
  const { setNodeRef } = useDroppable({
    id: id,
    data: {
      type: 'container',
      sectionId: id === 'unspecific-section' ? null : id,
    },
  });

  return (
    <div className="w-full">
      <div className="flex items-center justify-between px-1 mb-2">
        <h2 className="text-xs font-bold text-gray-600 uppercase tracking-wide leading-none">{title}</h2>
        <span className="text-[10px] font-semibold text-gray-500 bg-gray-100 px-1.5 py-0.5 rounded-full leading-none">
          {patients.length}
        </span>
      </div>
      
      <div 
        ref={setNodeRef}
        className="bg-transparent min-h-[120px] grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4"
      >
        <SortableContext 
          id={id}
          items={patients.map(p => p.id)} 
          strategy={rectSortingStrategy}
        >
          {patients.map(patient => (
            <SortablePatientCard key={patient.id} patient={patient} />
          ))}
        </SortableContext>
      </div>
    </div>
  );
}
