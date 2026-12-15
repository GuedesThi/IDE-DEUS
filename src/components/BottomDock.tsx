interface BottomDockProps {
  onSlotClick: (slotIndex: number) => void;
}

const DOCK_PATTERN: Array<'pink' | 'amber'> = [
  'pink',
  'amber',
  'pink',
  'pink',
  'pink',
  'amber',
  'amber',
  'pink',
  'amber',
  'pink',
];

export function BottomDock({ onSlotClick }: BottomDockProps) {
  return (
    <footer className="bottom-dock" aria-label="Barra de atalhos rápidos">
      {DOCK_PATTERN.map((color, idx) => (
        <button
          key={idx}
          type="button"
          className={`dock-slot ${color}`}
          title={`Atalho ${idx + 1}`}
          onClick={() => onSlotClick(idx + 1)}
        />
      ))}
    </footer>
  );
}
