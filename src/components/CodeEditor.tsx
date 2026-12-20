import { Fragment, type ReactNode, useCallback, useLayoutEffect, useRef, useState } from 'react';
import { soundEngine } from '../audio/soundEngine';
import type { GenesisBlockOption } from '../engine/levelOne';

export interface EditorLessonDisplay {
  step: number;
  totalSteps: number;
  completed: boolean;
  title: string;
  instruction: string;
}

interface CodeEditorProps {
  fileName: string;
  code: string;
  lesson: EditorLessonDisplay;
  availableBlocks: GenesisBlockOption[];
  nextLevelLabel?: string;
  onGoToNextLevel?: () => void;
  onAddBlock: (codeLine: string) => void;
  onUndoBlock: () => void;
  onRemoveLine: (lineIndex: number) => void;
  onChange: (nextCode: string) => void;
}

interface CaretPos {
  top: number;
  left: number;
  visible: boolean;
}

interface Segment {
  text: string;
  cls?: string;
}

const GENESIS_CLASSES = new Set([
  'Estrela',
  'Planeta',
  'Satelite',
  'Geologia',
  'Atmosfera',
  'Clima',
  'Vida',
  'Fauna',
  'Vegetacao',
  'Dinossauro',
]);

const GENESIS_FUNCS = new Set([
  'criar_estrela',
  'criar_planeta',
  'massa',
  'orbita',
  'criar_satelite',
  'inclinacao',
  'resfriar_crosta',
  'criar_atmosfera',
  'criar_chuva',
  'criar_vida',
  'liberar_oxigenio',
  'criar_fauna',
  'criar_vegetacao',
  'configurar_clima',
  'criar_dinossauro',
]);

function tokenizeLineToSegments(line: string): Segment[] {
  if (line.trimStart().startsWith('//')) {
    return [{ text: line, cls: 'code-comment' }];
  }

  const tokenRegex =
    /("[^"]*"|\/\/.*$|\b(?:Estrela|Planeta|Satelite|Geologia|Atmosfera|Clima|Vida|Fauna|Vegetacao|Dinossauro)\b|\b(?:criar_estrela|criar_planeta|massa|orbita|criar_satelite|inclinacao|resfriar_crosta|criar_atmosfera|criar_chuva|criar_vida|liberar_oxigenio|criar_fauna|criar_vegetacao|configurar_clima|criar_dinossauro)\b|\b\d+(?:[.,]\d+)?(?:\s*(?:UA|%))?|\b(?:sim|nao|não)\b|[>=():,.])/g;

  const segments: Segment[] = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = tokenRegex.exec(line)) !== null) {
    if (match.index > lastIndex) {
      segments.push({ text: line.slice(lastIndex, match.index) });
    }

    const tok = match[0];
    let cls = 'tok-symbol';

    if (tok.startsWith('//')) {
      cls = 'code-comment';
    } else if (tok.startsWith('"')) {
      cls = 'tok-string';
    } else if (GENESIS_CLASSES.has(tok)) {
      cls = 'tok-class';
    } else if (GENESIS_FUNCS.has(tok)) {
      cls = 'tok-func';
    } else if (/^\d/.test(tok) || tok === 'sim' || tok === 'nao' || tok === 'não') {
      cls = 'tok-number';
    } else if (tok === '>') {
      cls = 'tok-prompt';
    }

    segments.push({ text: tok, cls });
    lastIndex = tokenRegex.lastIndex;
  }

  if (lastIndex < line.length) {
    segments.push({ text: line.slice(lastIndex) });
  }

  return segments;
}

export function CodeEditor({
  fileName,
  code,
  lesson,
  availableBlocks,
  nextLevelLabel,
  onGoToNextLevel,
  onAddBlock,
  onUndoBlock,
  onRemoveLine,
  onChange,
}: CodeEditorProps) {
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const mirrorRef = useRef<HTMLDivElement | null>(null);
  const markerRef = useRef<HTMLSpanElement | null>(null);
  const [focused, setFocused] = useState(false);
  const [caretIndex, setCaretIndex] = useState(0);
  const [hasSelection, setHasSelection] = useState(false);
  const [caret, setCaret] = useState<CaretPos>({ top: 0, left: 0, visible: false });

  const syncSelectionFromTextarea = useCallback((el?: HTMLTextAreaElement | null) => {
    const textarea = el ?? textareaRef.current;
    if (!textarea) return;
    const start = textarea.selectionStart ?? 0;
    const end = textarea.selectionEnd ?? 0;
    setCaretIndex(start);
    setHasSelection(start !== end);
  }, []);

  useLayoutEffect(() => {
    const textarea = textareaRef.current;
    const mirror = mirrorRef.current;
    const marker = markerRef.current;
    if (!textarea || !mirror || !marker) return;

    if (!focused || hasSelection) {
      setCaret((prev) => (prev.visible ? { ...prev, visible: false } : prev));
      return;
    }

    mirror.scrollTop = textarea.scrollTop;
    const top = marker.offsetTop - textarea.scrollTop;
    const left = marker.offsetLeft - textarea.scrollLeft;

    setCaret({ top, left, visible: true });
  }, [code, caretIndex, focused, hasSelection]);

  const clampedIndex = Math.min(caretIndex, code.length);

  const renderHighlightedCode = (): ReactNode[] => {
    const lines = code.split('\n');
    let globalOffset = 0;

    return lines.map((line, lineIdx) => {
      const lineStart = globalOffset;
      const lineEnd = lineStart + line.length;
      const caretInLine =
        clampedIndex >= lineStart && clampedIndex <= lineEnd
          ? clampedIndex - lineStart
          : -1;

      const segments = tokenizeLineToSegments(line);
      let segOffset = 0;

      const lineNodes: ReactNode[] = segments.map((seg, segIdx) => {
        const segStart = segOffset;
        const segEnd = segStart + seg.text.length;
        segOffset = segEnd;

        const caretInsideSeg =
          caretInLine >= segStart && caretInLine < segEnd;

        let inner: ReactNode = seg.text;
        if (caretInsideSeg) {
          const rel = caretInLine - segStart;
          inner = (
            <>
              {seg.text.slice(0, rel)}
              <span ref={markerRef} className="caret-marker">
                &#8203;
              </span>
              {seg.text.slice(rel)}
            </>
          );
        }

        return seg.cls ? (
          <span key={segIdx} className={seg.cls}>
            {inner}
          </span>
        ) : (
          <Fragment key={segIdx}>{inner}</Fragment>
        );
      });

      const caretAtLineEnd = caretInLine === line.length;
      globalOffset = lineEnd + 1;

      return (
        <Fragment key={lineIdx}>
          {lineNodes}
          {caretAtLineEnd && (
            <span ref={markerRef} className="caret-marker">
              &#8203;
            </span>
          )}
          {lineIdx < lines.length - 1 ? '\n' : ''}
        </Fragment>
      );
    });
  };

  return (
    <section className="panel editor-panel">
      <div className="panel-header">{fileName}</div>

      <div className="mission-banner">
        <div className="mission-title-row">
          <span className="mission-title">{lesson.title}</span>
          <span className={`mission-badge ${lesson.completed ? 'done' : 'pending'}`}>
            {lesson.completed ? 'CONCLUÍDO' : `ETAPA ${lesson.step}/${lesson.totalSteps}`}
          </span>
        </div>
        <div className="mission-objective">{lesson.instruction}</div>

        <div className="builder-bar">
          {lesson.completed && onGoToNextLevel && nextLevelLabel && (
            <div className="builder-row">
              <button
                type="button"
                className="snippet-btn"
                onClick={() => {
                  soundEngine.playKeyClick();
                  onGoToNextLevel();
                }}
              >
                {nextLevelLabel}
              </button>
            </div>
          )}
          {availableBlocks.length > 0 && (
            <div className="builder-row">
              {availableBlocks.map((block) => {
                const alreadyAdded = code.includes(block.codeLine);
                return (
                  <button
                    key={block.id}
                    type="button"
                    disabled={alreadyAdded}
                    className={`snippet-btn ${alreadyAdded ? 'added' : ''}`}
                    onClick={() => {
                      soundEngine.playKeyClick();
                      onAddBlock(block.codeLine);
                    }}
                  >
                    {alreadyAdded ? `✓ ${block.label.replace(/^\+\s*/, '')}` : block.label}
                  </button>
                );
              })}
            </div>
          )}

          {code.split('\n').some((l) => l.trim().startsWith('>')) && (
            <div className="builder-actions-row">
              <button
                type="button"
                className="snippet-btn secondary"
                onClick={() => {
                  soundEngine.playKeyClick();
                  onUndoBlock();
                }}
              >
                Remover último bloco
              </button>
              <button
                type="button"
                className="snippet-btn secondary"
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => {
                  soundEngine.playKeyClick();
                  const lines = code.split('\n');
                  const lineIndex = code.slice(0, clampedIndex).split('\n').length - 1;
                  const targetLineStart = lines
                    .slice(0, lineIndex)
                    .reduce((acc, l) => acc + l.length + 1, 0);
                  onRemoveLine(lineIndex);
                  const nextLen = Math.max(0, code.length - (lines[lineIndex]?.length ?? 0) - 1);
                  const nextCaret = Math.min(targetLineStart, nextLen);
                  setCaretIndex(nextCaret);
                  requestAnimationFrame(() => {
                    const ta = textareaRef.current;
                    if (ta) {
                      ta.focus();
                      ta.setSelectionRange(nextCaret, nextCaret);
                    }
                  });
                }}
              >
                Remover linha atual
              </button>
            </div>
          )}
        </div>
      </div>

      <div className="editor-body">
        <div className="editor-input-wrap">
          <div ref={mirrorRef} className="code-mirror code-highlight-layer" aria-hidden="true">
            {renderHighlightedCode()}
          </div>

          {caret.visible && (
            <span
              className="matrix-cursor"
              aria-hidden="true"
              style={{
                transform: `translate(${caret.left}px, ${caret.top}px)`,
              }}
            />
          )}

          <textarea
            ref={textareaRef}
            className="code-textarea code-textarea-transparent"
            value={code}
            spellCheck={false}
            aria-label={`Editor de código ${fileName}`}
            onFocus={(e) => {
              setFocused(true);
              syncSelectionFromTextarea(e.currentTarget);
            }}
            onBlur={() => setFocused(false)}
            onClick={(e) => syncSelectionFromTextarea(e.currentTarget)}
            onKeyUp={(e) => syncSelectionFromTextarea(e.currentTarget)}
            onSelect={(e) => syncSelectionFromTextarea(e.currentTarget)}
            onScroll={(e) => syncSelectionFromTextarea(e.currentTarget)}
            onChange={(e) => {
              soundEngine.playKeyClick();
              const nextVal = e.currentTarget.value;
              const nextPos = e.currentTarget.selectionStart ?? nextVal.length;
              setCaretIndex(nextPos);
              setHasSelection(false);
              onChange(nextVal);
            }}
          />
        </div>

        <div className="editor-track" aria-hidden="true">
          <div className="editor-track-line" />
          <div className="editor-track-thumb" />
        </div>
      </div>
    </section>
  );
}
