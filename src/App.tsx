import { useRef, useState } from 'react';
import { soundEngine } from './audio/soundEngine';
import { BottomDock } from './components/BottomDock';
import { CanvasView } from './components/CanvasView';
import { CodeEditor } from './components/CodeEditor';
import { ConsolePanel } from './components/ConsolePanel';
import { FoldersPanel } from './components/FoldersPanel';
import { SavesModal } from './components/SavesModal';
import { TopBar } from './components/TopBar';
import { INITIAL_DIAGNOSTICS, INITIAL_FOLDERS, INITIAL_WORLD_STATE } from './engine/initialWorld';
import {
  evaluateGenesisLevelOne,
  INITIAL_GENESIS_CODE,
  LEVEL_ONE_LESSONS,
  type LevelOneStep,
} from './engine/levelOne';
import {
  createSaveEntry,
  downloadSaveFile,
  loadSavedWorlds,
  parseImportedSave,
  persistSavedWorlds,
  type WorldSaveData,
} from './engine/saveSystem';
import type { DiagnosticItem, FolderId, WorldFolder, WorldVisualState } from './engine/types';
import { renderHorizonCanvas } from './renderers/horizonCanvas';
import { getOrbitBodyAtPoint, renderOrbitCanvas } from './renderers/orbitCanvas';
import { renderRadarCanvas } from './renderers/radarCanvas';

export function App() {
  const [folders, setFolders] = useState<WorldFolder[]>(INITIAL_FOLDERS);
  const [activeFolderId, setActiveFolderId] = useState<FolderId>('sistemaSolar');
  const [lessonStep, setLessonStep] = useState<LevelOneStep>(1);
  const [code, setCode] = useState<string>(INITIAL_GENESIS_CODE);
  const [worldState, setWorldState] = useState<WorldVisualState>(INITIAL_WORLD_STATE);
  const [diagnostics, setDiagnostics] = useState<DiagnosticItem[]>(INITIAL_DIAGNOSTICS);
  const [hasError, setHasError] = useState(false);
  const [muted, setMuted] = useState(false);
  const [historyLogs, setHistoryLogs] = useState<string[]>([
    'Universo vazio iniciado em Meu_Mundo.world',
  ]);
  const [showHistory, setShowHistory] = useState(false);
  const [showSaves, setShowSaves] = useState(false);
  const [saves, setSaves] = useState<WorldSaveData[]>(() => loadSavedWorlds());
  const [draggingHorizon, setDraggingHorizon] = useState(false);
  const lastDragPosRef = useRef<{ x: number; y: number } | null>(null);
  const [draggingRadar, setDraggingRadar] = useState(false);
  const lastRadarPosRef = useRef<{ x: number; y: number } | null>(null);

  const currentLesson = LEVEL_ONE_LESSONS[lessonStep];

  const handleAddBlock = (codeLine: string) => {
    setCode((prev) => {
      if (prev.includes(codeLine)) return prev;
      return prev.trimEnd() ? `${prev.trimEnd()}\n${codeLine}` : codeLine;
    });
  };

  const handleUndoBlock = () => {
    setCode((prev) => {
      const lines = prev.split('\n');
      for (let i = lines.length - 1; i >= 0; i--) {
        if (lines[i].trim().startsWith('>')) {
          lines.splice(i, 1);
          return lines.join('\n');
        }
      }
      return prev;
    });
  };

  const handleRemoveLine = (lineIndex: number) => {
    setCode((prev) => {
      const lines = prev.split('\n');
      if (lineIndex < 0 || lineIndex >= lines.length || lines.length <= 1) {
        return prev;
      }
      lines.splice(lineIndex, 1);
      return lines.join('\n');
    });
  };

  const handleExecute = () => {
    const result = evaluateGenesisLevelOne(code, lessonStep);

    if (result.hasError) {
      soundEngine.playError();
    } else if (result.nextStep === 4 || result.advanced) {
      soundEngine.playSuccess();
    } else {
      soundEngine.playExecute();
    }

    const prevNames = new Set(worldState.planets.map((p) => p.name));
    const newlyCreatedPlanet = result.planets.find((p) => !prevNames.has(p.name));

    setWorldState((prev) => {
      let nextFocused = prev.focusedBody;
      if (!result.hasSun) {
        nextFocused = null;
      } else if (newlyCreatedPlanet) {
        nextFocused = newlyCreatedPlanet.name;
      } else if (result.planets.length === 0) {
        nextFocused = 'sun';
      } else if (!nextFocused) {
        nextFocused = result.planets[result.planets.length - 1].name;
      }

      return {
        ...prev,
        hasSun: result.hasSun,
        inspectActive: result.hasSun,
        focusedBody: nextFocused,
        sunMass: result.sunMass,
        planets: result.planets,
      };
    });
    setDiagnostics(result.diagnostics);
    setHasError(result.hasError);
    setLessonStep(result.nextStep);

    if (result.nextStep === 4) {
      setFolders((prev) =>
        prev.map((f) => (f.id === 'sistemaSolar' ? { ...f, completed: true } : f)),
      );
    }

    const timeStr = new Date().toLocaleTimeString('pt-BR');
    setHistoryLogs((prev) => [`[${timeStr}] ${result.summaryLog}`, ...prev.slice(0, 19)]);
  };

  const handleToggleMute = () => {
    const next = !muted;
    setMuted(next);
    soundEngine.setMuted(next);
    if (!next) {
      soundEngine.playKeyClick();
    }
  };

  const handleSaveNew = (name: string) => {
    const entry = createSaveEntry(name, {
      lessonStep,
      code,
      worldState,
      folders,
      historyLogs,
    });
    const nextSaves = [entry, ...saves];
    setSaves(nextSaves);
    persistSavedWorlds(nextSaves);
    downloadSaveFile(entry);
    soundEngine.playSuccess();
    setDiagnostics([
      {
        id: `save-${Date.now()}`,
        level: 'ok',
        message: `save "${entry.name}" salvo e baixado em .world.json`,
      },
    ]);
  };

  const handleLoadSave = (save: WorldSaveData) => {
    soundEngine.playExecute();
    setCode(save.code);
    setLessonStep(save.lessonStep);
    setWorldState(save.worldState);
    setFolders(save.folders);
    setHistoryLogs(save.historyLogs);
    setHasError(false);
    setShowSaves(false);
    setDiagnostics([
      {
        id: `load-${Date.now()}`,
        level: 'ok',
        message: `save "${save.name}" carregado com sucesso`,
      },
    ]);
  };

  const handleDeleteSave = (id: string) => {
    const nextSaves = saves.filter((s) => s.id !== id);
    setSaves(nextSaves);
    persistSavedWorlds(nextSaves);
  };

  const handleImportJson = (jsonText: string): boolean => {
    const imported = parseImportedSave(jsonText);
    if (!imported) return false;

    const nextSaves = [imported, ...saves];
    setSaves(nextSaves);
    persistSavedWorlds(nextSaves);
    handleLoadSave(imported);
    soundEngine.playSuccess();
    return true;
  };

  const handleActionLog = (label: string) => {
    soundEngine.playKeyClick();
    if (label === 'HISTÓRICO') {
      setShowHistory((v) => !v);
      return;
    }

    if (label === 'DELETAR') {
      setCode(INITIAL_GENESIS_CODE);
      setLessonStep(1);
      setWorldState(INITIAL_WORLD_STATE);
      setDiagnostics(INITIAL_DIAGNOSTICS);
      setHasError(false);
      setFolders(INITIAL_FOLDERS);
      return;
    }

    setDiagnostics([
      {
        id: `ui-${Date.now()}`,
        level: 'info',
        message: `${currentLesson.title}: ${currentLesson.instruction}`,
      },
    ]);
  };

  return (
    <div className="ide-shell">
      <TopBar
        onExecute={handleExecute}
        onOpenSaves={() => {
          soundEngine.playKeyClick();
          setShowSaves(true);
        }}
        onActionClick={handleActionLog}
      />

      <main className="ide-workspace">
        <CodeEditor
          fileName="index.genesis (/sistemaSolar)"
          code={code}
          lesson={currentLesson}
          onAddBlock={handleAddBlock}
          onUndoBlock={handleUndoBlock}
          onRemoveLine={handleRemoveLine}
          onChange={setCode}
        />

        <section
          className="panel horizon-panel"
          aria-label="Esfera de telemetria planetária (arraste para girar a visão)"
          title="Arraste para mover a visão • Scroll para zoom • Duplo clique para centralizar"
        >
          <CanvasView
            worldState={worldState}
            cursorStyle={draggingHorizon ? 'grabbing' : 'grab'}
            onCanvasMouseDown={(x, y) => {
              setDraggingHorizon(true);
              lastDragPosRef.current = { x, y };
            }}
            onCanvasMouseMove={(x, y) => {
              if (!draggingHorizon || !lastDragPosRef.current) return;
              const dx = x - lastDragPosRef.current.x;
              const dy = y - lastDragPosRef.current.y;
              lastDragPosRef.current = { x, y };
              setWorldState((prev) => ({
                ...prev,
                viewYaw: prev.viewYaw - dx * 0.45,
                viewPitch: Math.max(-90, Math.min(90, prev.viewPitch - dy * 0.45)),
              }));
            }}
            onCanvasMouseUp={() => {
              setDraggingHorizon(false);
              lastDragPosRef.current = null;
            }}
            onCanvasMouseLeave={() => {
              setDraggingHorizon(false);
              lastDragPosRef.current = null;
            }}
            onCanvasDoubleClick={() => {
              soundEngine.playKeyClick();
              setWorldState((prev) => ({ ...prev, viewYaw: 0, viewPitch: 0, viewZoom: 1 }));
            }}
            onCanvasWheel={(deltaY) => {
              setWorldState((prev) => {
                const factor = deltaY < 0 ? 1.12 : 0.89;
                const nextZoom = Math.max(0.4, Math.min(3.0, Number((prev.viewZoom * factor).toFixed(2))));
                return { ...prev, viewZoom: nextZoom };
              });
            }}
            renderFn={renderHorizonCanvas}
          />
        </section>

        <section
          className="panel radar-panel"
          aria-label="Mapa de pixels ASCII (arraste para mover, scroll para zoom)"
          title="Arraste para mover • Scroll para zoom • Duplo clique para centralizar"
        >
          <CanvasView
            worldState={worldState}
            cursorStyle={draggingRadar ? 'grabbing' : 'grab'}
            onCanvasMouseDown={(x, y) => {
              setDraggingRadar(true);
              lastRadarPosRef.current = { x, y };
              setWorldState((prev) => ({
                ...prev,
                radarDragging: true,
                radarCrosshairX: 0,
                radarCrosshairY: 0,
              }));
            }}
            onCanvasMouseMove={(x, y) => {
              if (!draggingRadar || !lastRadarPosRef.current) return;
              const dx = x - lastRadarPosRef.current.x;
              const dy = y - lastRadarPosRef.current.y;
              lastRadarPosRef.current = { x, y };
              setWorldState((prev) => ({
                ...prev,
                radarPanX: prev.radarPanX + dx * 0.6,
                radarPanY: prev.radarPanY + dy * 0.6,
                radarCrosshairX: Math.max(-70, Math.min(70, prev.radarCrosshairX + dx * 0.7)),
                radarCrosshairY: Math.max(-55, Math.min(55, prev.radarCrosshairY + dy * 0.7)),
              }));
            }}
            onCanvasMouseUp={() => {
              setDraggingRadar(false);
              lastRadarPosRef.current = null;
              setWorldState((prev) => ({
                ...prev,
                radarDragging: false,
                radarCrosshairX: 0,
                radarCrosshairY: 0,
              }));
            }}
            onCanvasMouseLeave={() => {
              setDraggingRadar(false);
              lastRadarPosRef.current = null;
              setWorldState((prev) => ({
                ...prev,
                radarDragging: false,
                radarCrosshairX: 0,
                radarCrosshairY: 0,
              }));
            }}
            onCanvasDoubleClick={() => {
              soundEngine.playKeyClick();
              setWorldState((prev) => ({
                ...prev,
                radarPanX: 0,
                radarPanY: 0,
                radarZoom: 1,
              }));
            }}
            onCanvasWheel={(deltaY) => {
              setWorldState((prev) => {
                const factor = deltaY < 0 ? 1.12 : 0.89;
                const nextZoom = Math.max(
                  0.5,
                  Math.min(3.0, Number((prev.radarZoom * factor).toFixed(2))),
                );
                return { ...prev, radarZoom: nextZoom };
              });
            }}
            renderFn={renderRadarCanvas}
          />
        </section>

        <div className="bottom-left-group">
          <ConsolePanel
            diagnostics={diagnostics}
            hasError={hasError}
            onHistoryClick={() => handleActionLog('HISTÓRICO')}
          />
          <FoldersPanel
            folders={folders}
            activeFolder={activeFolderId}
            onSelectFolder={(id) => {
              soundEngine.playKeyClick();
              setActiveFolderId(id);
            }}
          />
        </div>

        <section className="panel orbit-panel" aria-label="Visualizador orbital do Sistema Solar">
          <CanvasView
            worldState={worldState}
            cursorStyle={worldState.hoveredBody ? 'pointer' : 'default'}
            onCanvasMouseMove={(x, y, width, height, timeSec) => {
              const hit = getOrbitBodyAtPoint(width, height, worldState, timeSec, x, y);
              if (hit !== worldState.hoveredBody) {
                setWorldState((prev) => ({ ...prev, hoveredBody: hit }));
              }
            }}
            onCanvasMouseLeave={() => {
              if (worldState.hoveredBody !== null) {
                setWorldState((prev) => ({ ...prev, hoveredBody: null }));
              }
            }}
            onCanvasClick={(x, y, width, height, timeSec) => {
              const hit = getOrbitBodyAtPoint(width, height, worldState, timeSec, x, y);
              if (!hit) return;
              soundEngine.playKeyClick();
              setWorldState((prev) => {
                const sameAndVisible = prev.inspectActive && prev.focusedBody === hit;
                const nextInspect = !sameAndVisible;
                return {
                  ...prev,
                  inspectActive: nextInspect,
                  focusedBody: nextInspect ? hit : null,
                  viewYaw: nextInspect ? 0 : prev.viewYaw,
                  viewPitch: nextInspect ? 0 : prev.viewPitch,
                  viewZoom: nextInspect ? 1 : prev.viewZoom,
                  radarPanX: nextInspect ? 0 : prev.radarPanX,
                  radarPanY: nextInspect ? 0 : prev.radarPanY,
                  radarZoom: nextInspect ? 1 : prev.radarZoom,
                };
              });
            }}
            renderFn={renderOrbitCanvas}
          />
          {worldState.hasSun && worldState.inspectActive && worldState.focusedBody && (
            <div className="orbit-action-bar">
              <span>{worldState.focusedBody === 'sun' ? 'Sol' : worldState.focusedBody}</span>
              <button
                type="button"
                className="snippet-btn"
                onClick={() => {
                  soundEngine.playKeyClick();
                  const target = worldState.focusedBody;
                  if (!target) return;

                  if (target === 'sun') {
                    const massLine = `> estrela_sol.massa(${worldState.sunMass.toFixed(1)})`;
                    setCode((prev) =>
                      prev.trimEnd() ? `${prev.trimEnd()}\n${massLine}` : massLine,
                    );
                    setDiagnostics([
                      {
                        id: `sun-edit-${Date.now()}`,
                        level: 'info',
                        message:
                          'estrela_sol.massa() adicionada no terminal — edite o valor e clique em EXECUTAR',
                      },
                    ]);
                    return;
                  }

                  const planet = worldState.planets.find((p) => p.name === target);
                  const slug = target
                    .toLowerCase()
                    .normalize('NFD')
                    .replace(/[\u0300-\u036f]/g, '');
                  const au = planet ? planet.distanceAU.toFixed(2) : '1.00';
                  const orbitLine = `> planeta_${slug}.orbita(${au} UA)`;
                  setCode((prev) =>
                    prev.trimEnd() ? `${prev.trimEnd()}\n${orbitLine}` : orbitLine,
                  );
                  setDiagnostics([
                    {
                      id: `pl-edit-${Date.now()}`,
                      level: 'info',
                      message: `planeta_${slug}.orbita() adicionada no terminal — edite o valor em UA e clique em EXECUTAR`,
                    },
                  ]);
                }}
              >
                Terminal
              </button>
            </div>
          )}
        </section>
      </main>

      {showHistory && (
        <div className="history-modal" role="dialog" aria-label="Histórico de execuções">
          <div className="history-modal-header">
            <span>HISTÓRICO DE EXECUÇÃO — Meu_Mundo.world</span>
            <button type="button" onClick={() => setShowHistory(false)}>
              FECHAR
            </button>
          </div>
          <div className="history-modal-body">
            {historyLogs.map((entry, idx) => (
              <div key={idx} className="history-entry">
                {entry}
              </div>
            ))}
          </div>
        </div>
      )}

      {showSaves && (
        <SavesModal
          saves={saves}
          muted={muted}
          onToggleMute={handleToggleMute}
          onSaveNew={handleSaveNew}
          onLoadSave={handleLoadSave}
          onDownloadSave={downloadSaveFile}
          onDeleteSave={handleDeleteSave}
          onImportJson={handleImportJson}
          onClose={() => setShowSaves(false)}
        />
      )}

      <BottomDock onSlotClick={(idx) => handleActionLog(`ATALHO_${idx}`)} />
    </div>
  );
}

export default App;
