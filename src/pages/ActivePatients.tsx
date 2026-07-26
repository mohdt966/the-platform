import { useState } from 'react';
import {
  DndContext,
  DragOverlay,
  closestCorners,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  MeasuringStrategy,
} from '@dnd-kit/core';
import type { DragStartEvent, DragOverEvent, DragEndEvent } from '@dnd-kit/core';
import { sortableKeyboardCoordinates } from '@dnd-kit/sortable';
import { Users } from 'lucide-react';
import { useStore } from '../store/useStore';
import type { Patient } from '../store/useStore';
import { SectionColumn } from '../components/dnd/SectionColumn';
import { PatientCard } from '../components/ui/PatientCard';

export function ActivePatients() {
  const { sections, patients, reorderPatient, movePatientToSection } = useStore();
  const [activePatient, setActivePatient] = useState<Patient | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 5,
      },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const unspecificPatients = patients.filter(p => p.sectionId === null);
  const showUnspecific = unspecificPatients.length > 0;

  const handleDragStart = (event: DragStartEvent) => {
    const { active } = event;
    const patient = patients.find(p => p.id === active.id);
    if (patient) {
      setActivePatient(patient);
    }
  };

  // Resolve which section the drop target belongs to, whether `over` is
  // another patient card or an (empty) section container.
  const resolveOverSectionId = (over: DragOverEvent['over']): string | null | undefined => {
    if (!over) return undefined;
    if (over.data.current?.type === 'container') {
      return over.data.current.sectionId as string | null;
    }
    if (over.data.current?.sortable) {
      const overPatient = patients.find(p => p.id === over.id);
      return overPatient ? overPatient.sectionId : undefined;
    }
    return undefined;
  };

  const handleDragOver = (event: DragOverEvent) => {
    const { active, over } = event;
    if (!over) return;

    const activeId = active.id as string;
    if (activeId === over.id) return;

    const activePatient = patients.find(p => p.id === activeId);
    if (!activePatient) return;

    const overSectionId = resolveOverSectionId(over);
    if (overSectionId === undefined) return;

    // Move into the target section when it differs from the current one.
    if (activePatient.sectionId !== overSectionId) {
      movePatientToSection(activeId, overSectionId);
    }
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    setActivePatient(null);

    if (!over) return;

    const activeId = active.id as string;
    if (activeId === over.id) return;

    const isOverPatient = over.data.current?.sortable;

    if (isOverPatient) {
      reorderPatient(activeId, over.id as string);
    }
  };

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCorners}
      measuring={{ droppable: { strategy: MeasuringStrategy.Always } }}
      onDragStart={handleDragStart}
      onDragOver={handleDragOver}
      onDragEnd={handleDragEnd}
    >
      <div className="flex-1 flex flex-col h-full overflow-hidden bg-gray-50/50">
        {/* Patient counter */}
        <div className="flex items-center justify-end px-4 md:px-6 pt-2">
          <span className="flex items-center gap-1 text-xs font-medium text-gray-400">
            <Users className="h-3 w-3" />
            {patients.length} Patient{patients.length === 1 ? '' : 'en'}
          </span>
        </div>
        <main className="flex-1 overflow-x-auto overflow-y-auto px-4 md:px-6 pb-4 md:pb-6 pt-1">
          <div className="flex flex-col gap-6 pb-6 max-w-none">
            {sections.map(section => {
              const sectionPatients = patients.filter(p => p.sectionId === section.id);
              return (
                <SectionColumn 
                  key={section.id} 
                  id={section.id} 
                  title={section.title} 
                  patients={sectionPatients} 
                />
              );
            })}
          </div>

          {showUnspecific && (
            <div className="mt-2 border-t border-gray-200 pt-6 max-w-none">
              <SectionColumn
                id="unspecific-section"
                title="Ohne Station"
                patients={unspecificPatients}
              />
            </div>
          )}
        </main>
      </div>

      <DragOverlay>
        {activePatient ? (
          <div className="w-[300px] shadow-2xl rounded-xl rotate-2 cursor-grabbing opacity-90 h-auto">
            <PatientCard patient={activePatient} />
          </div>
        ) : null}
      </DragOverlay>
    </DndContext>
  );
}
