import type { DiagnosticItem } from '../engine/types';

interface ConsolePanelProps {
  diagnostics: DiagnosticItem[];
  hasError: boolean;
  onHistoryClick: () => void;
}

export function ConsolePanel({ diagnostics, hasError, onHistoryClick }: ConsolePanelProps) {
  return (
    <section className="console-panel">
      <div className="console-box">
        <div className={`console-status ${hasError ? 'error' : 'ok'}`}>
          {hasError
            ? 'ATENÇÃO: FORAM DETECTADOS AVISOS NA EXECUÇÃO.....'
            : 'O PROGRAMA ESTÁ RODANDO SEM NENHUM ERRO.....'}
        </div>
        {diagnostics.map((item) => (
          <div key={item.id} className="diag-row">
            <div className="diag-bars" aria-hidden="true">
              <span className={`diag-bar ${item.level}`} />
              <span className={`diag-bar ${item.level}`} />
              <span className={`diag-bar ${item.level}`} />
            </div>
            <span>{item.message}</span>
          </div>
        ))}
      </div>
      <button type="button" className="history-btn" onClick={onHistoryClick}>
        HISTÓRICO
      </button>
    </section>
  );
}
