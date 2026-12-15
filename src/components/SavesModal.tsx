import { useRef, useState } from 'react';
import { soundEngine } from '../audio/soundEngine';
import type { WorldSaveData } from '../engine/saveSystem';

interface SavesModalProps {
  saves: WorldSaveData[];
  muted: boolean;
  onToggleMute: () => void;
  onSaveNew: (name: string) => void;
  onLoadSave: (save: WorldSaveData) => void;
  onDownloadSave: (save: WorldSaveData) => void;
  onDeleteSave: (id: string) => void;
  onImportJson: (jsonText: string) => boolean;
  onClose: () => void;
}

export function SavesModal({
  saves,
  muted,
  onToggleMute,
  onSaveNew,
  onLoadSave,
  onDownloadSave,
  onDeleteSave,
  onImportJson,
  onClose,
}: SavesModalProps) {
  const [saveName, setSaveName] = useState('Meu_Mundo_N1');
  const [importError, setImportError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const text = typeof reader.result === 'string' ? reader.result : '';
      const ok = onImportJson(text);
      if (!ok) {
        soundEngine.playError();
        setImportError('Arquivo inválido. Selecione um save .world.json da IDE de Deus.');
      } else {
        setImportError(null);
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-label="Salvar e Saves">
      <div className="saves-modal">
        <div className="history-modal-header">
          <span>SALVAR / SAVES — Meu_Mundo.world</span>
          <div className="modal-header-actions">
            <button type="button" onClick={onToggleMute}>
              {muted ? 'SOM: MUDO' : 'SOM: ATIVO'}
            </button>
            <button type="button" onClick={onClose}>
              FECHAR
            </button>
          </div>
        </div>

        <div className="saves-modal-body">
          <div className="save-create-row">
            <input
              type="text"
              className="save-name-input"
              value={saveName}
              maxLength={40}
              placeholder="Nome do save..."
              aria-label="Nome do save"
              onChange={(e) => setSaveName(e.target.value)}
            />
            <button
              type="button"
              className="snippet-btn"
              onClick={() => {
                onSaveNew(saveName);
              }}
            >
              SALVAR E BAIXAR (.json)
            </button>
            <button
              type="button"
              className="snippet-btn secondary"
              onClick={() => {
                soundEngine.playKeyClick();
                fileInputRef.current?.click();
              }}
            >
              IMPORTAR (.json)
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept=".json,application/json"
              style={{ display: 'none' }}
              onChange={handleFileChange}
            />
          </div>

          {importError && <div className="save-error">{importError}</div>}

          <div className="saves-list-title">Saves realizados ({saves.length}):</div>
          <div className="saves-list">
            {saves.length === 0 ? (
              <div className="saves-empty">
                Nenhum save salvo ainda. Salve seu universo acima ou importe um arquivo .json.
              </div>
            ) : (
              saves.map((save) => {
                const dateStr = new Date(save.savedAt).toLocaleString('pt-BR');
                const planetCount = save.worldState.planets.length;
                const sunLabel = save.worldState.hasSun ? 'Sol ativo' : 'Vácuo';
                return (
                  <div key={save.id} className="save-item">
                    <div className="save-item-info">
                      <div className="save-item-name">{save.name}</div>
                      <div className="save-item-meta">
                        {dateStr} • Etapa {save.lessonStep}/3 • {sunLabel} • {planetCount} planeta(s)
                      </div>
                    </div>
                    <div className="save-item-actions">
                      <button
                        type="button"
                        className="snippet-btn"
                        onClick={() => onLoadSave(save)}
                      >
                        CARREGAR
                      </button>
                      <button
                        type="button"
                        className="snippet-btn secondary"
                        onClick={() => {
                          soundEngine.playKeyClick();
                          onDownloadSave(save);
                        }}
                      >
                        BAIXAR
                      </button>
                      <button
                        type="button"
                        className="snippet-btn danger"
                        onClick={() => {
                          soundEngine.playKeyClick();
                          onDeleteSave(save.id);
                        }}
                      >
                        EXCLUIR
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
