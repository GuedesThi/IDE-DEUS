import type { FolderId, WorldFolder } from '../engine/types';

interface FoldersPanelProps {
  folders: WorldFolder[];
  activeFolder: FolderId;
  onSelectFolder: (id: FolderId) => void;
}

export function FoldersPanel({ folders, activeFolder, onSelectFolder }: FoldersPanelProps) {
  return (
    <aside className="folders-panel">
      <div className="folders-title">Módulos do Universo:</div>
      {folders.map((folder, index) => (
        <button
          key={folder.id}
          type="button"
          disabled={folder.locked}
          className={`folder-item ${folder.id === activeFolder ? 'active' : ''} ${
            folder.locked ? 'locked' : ''
          }`}
          onClick={() => onSelectFolder(folder.id)}
        >
          {index + 1}. {folder.label}{' '}
          {folder.completed ? '(finalizado)' : folder.locked ? '(próximos níveis)' : ''}
        </button>
      ))}
    </aside>
  );
}
