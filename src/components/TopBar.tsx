interface TopBarProps {
  onExecute: () => void;
  onToggleMute: () => void;
  muted: boolean;
  onActionClick: (label: string) => void;
}

export function TopBar({ onExecute, onToggleMute, muted, onActionClick }: TopBarProps) {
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
      <button type="button" className="top-btn filled" onClick={onToggleMute}>
        {muted ? 'SOM: MUDO' : 'CONFIGURAÇÕES'}
      </button>
    </header>
  );
}
