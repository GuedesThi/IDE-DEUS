interface TopBarProps {
  onExecute: () => void;
  onOpenSaves: () => void;
  onActionClick: (label: string) => void;
}

export function TopBar({ onExecute, onOpenSaves, onActionClick }: TopBarProps) {
  return (
    <header className="top-bar">
      <button type="button" className="top-btn filled" onClick={() => onActionClick('ARQUIVOS')}>
        ARQUIVOS
      </button>
      <button type="button" className="top-btn run-btn" onClick={onExecute}>
        EXECUTAR
      </button>
      <button type="button" className="top-btn" onClick={() => onActionClick('DELETAR')}>
        DELETAR
      </button>
      <div className="top-title">Meu_Mundo.world</div>
      <button type="button" className="top-btn filled" onClick={onOpenSaves}>
        SALVAR/SAVES
      </button>
    </header>
  );
}
