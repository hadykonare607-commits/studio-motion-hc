import { useEffect, useMemo, useState } from 'react';
import { Check, Code2, Copy, Download, FileCode2, FolderArchive, X } from 'lucide-react';
import { VIDEO_STYLES } from '@/src/data/presets';
import { StudioProject, VideoStyleId } from '@/src/types/studio';
import {
  exportIsolatedTemplateZip,
  getCanvasPrimitivesCode,
  getTemplateSourceCode,
  getVideoConfigCode,
} from '@/src/utils/templateCodeExtractor';

interface TemplateCodeModalProps {
  isOpen: boolean;
  initialStyleId: VideoStyleId;
  project: StudioProject;
  onClose: () => void;
}

type CodeViewTab = 'template' | 'config' | 'primitives';

function downloadTextFile(text: string, filename: string): void {
  const blob = new Blob([text], { type: 'text/typescript;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 3000);
}

function downloadBlobFile(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 3000);
}

export function TemplateCodeModal({
  isOpen,
  initialStyleId,
  project,
  onClose,
}: TemplateCodeModalProps) {
  const [selectedStyleId, setSelectedStyleId] = useState<VideoStyleId>(initialStyleId);
  const [activeTab, setActiveTab] = useState<CodeViewTab>('template');
  const [copied, setCopied] = useState(false);
  const [isZipping, setIsZipping] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setSelectedStyleId(initialStyleId);
      setActiveTab('template');
      setCopied(false);
    }
  }, [isOpen, initialStyleId]);

  const templateInfo = useMemo(() => getTemplateSourceCode(selectedStyleId), [selectedStyleId]);
  const videoConfigCode = useMemo(
    () => getVideoConfigCode(project, selectedStyleId),
    [project, selectedStyleId]
  );
  const primitivesCode = useMemo(() => getCanvasPrimitivesCode(), []);

  const styleMeta =
    VIDEO_STYLES.find((s) => s.id === selectedStyleId) ?? VIDEO_STYLES[0];

  const displayedCode =
    activeTab === 'template'
      ? templateInfo.code
      : activeTab === 'config'
      ? videoConfigCode
      : primitivesCode;

  const displayedFilename =
    activeTab === 'template'
      ? templateInfo.filename
      : activeTab === 'config'
      ? `${selectedStyleId}.config.ts`
      : 'canvasPrimitives.ts';

  if (!isOpen) return null;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(displayedCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // clipboard fallback ignored
    }
  };

  const handleDownloadTs = () => {
    downloadTextFile(displayedCode, displayedFilename);
  };

  const handleDownloadIsolatedZip = async () => {
    if (isZipping) return;
    setIsZipping(true);
    try {
      const { blob, filename } = await exportIsolatedTemplateZip(selectedStyleId, project);
      downloadBlobFile(blob, filename);
    } finally {
      setIsZipping(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-3 sm:p-6"
      onClick={onClose}
    >
      <div
        className="w-full max-w-[1080px] h-[88vh] rounded-2xl bg-[#0f0c0e] border border-white/15 shadow-2xl flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="px-5 py-3.5 border-b border-white/10 flex flex-wrap items-center justify-between gap-3 shrink-0 bg-[#120f11]">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-8 h-8 rounded-lg bg-[#f090bc]/15 border border-[#f090bc]/40 flex items-center justify-center shrink-0">
              <Code2 className="w-4 h-4 text-[#f090bc]" />
            </div>
            <div className="min-w-0">
              <h2 className="text-sm sm:text-base font-bold text-white truncate">
                Code isolé du template : {styleMeta.name}
              </h2>
              <p className="text-xs text-zinc-400 font-mono truncate">
                src/motion/{templateInfo.filename} · {templateInfo.lineCount} lignes · Modèle {selectedStyleId}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/15 text-xs font-medium text-white cursor-pointer whitespace-nowrap"
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-400" />
                  <span className="text-emerald-300">Copié</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  <span>Copier</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={handleDownloadTs}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/15 text-xs font-medium text-white cursor-pointer whitespace-nowrap"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Télécharger .ts</span>
            </button>

            <button
              type="button"
              onClick={handleDownloadIsolatedZip}
              disabled={isZipping}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#f090bc] hover:bg-[#fbc7df] text-xs font-bold text-zinc-950 cursor-pointer whitespace-nowrap disabled:opacity-50"
            >
              <FolderArchive className="w-3.5 h-3.5" />
              <span>{isZipping ? 'ZIP…' : 'Projet VS Code isolé (.zip)'}</span>
            </button>

            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-white/10 cursor-pointer"
              aria-label="Fermer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Body: Left Template Switcher + Right Code Viewer */}
        <div className="flex-1 flex flex-col md:flex-row min-h-0">
          {/* Template Selector Rail */}
          <div className="w-full md:w-[240px] shrink-0 border-b md:border-b-0 md:border-r border-white/10 p-3 overflow-x-auto md:overflow-y-auto flex md:flex-col gap-1.5 bg-[#0a0809]">
            <span className="hidden md:block text-[11px] font-semibold text-zinc-500 uppercase tracking-wider px-2 pb-1">
              {VIDEO_STYLES.length} Modèles disponibles
            </span>
            {VIDEO_STYLES.map((st) => {
              const active = st.id === selectedStyleId;
              return (
                <button
                  key={st.id}
                  type="button"
                  onClick={() => {
                    setSelectedStyleId(st.id);
                    setActiveTab('template');
                    setCopied(false);
                  }}
                  className={`text-left px-3 py-2 rounded-xl border transition-colors cursor-pointer shrink-0 ${
                    active
                      ? 'bg-[#1d171b] border-[#f090bc]/60 text-white'
                      : 'bg-white/[0.02] border-transparent hover:bg-white/5 text-zinc-400 hover:text-white'
                  }`}
                >
                  <div className="text-xs font-semibold truncate">{st.name}</div>
                  <div className="text-[10px] font-mono text-zinc-500 truncate mt-0.5">
                    {st.id}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Code Pane */}
          <div className="flex-1 flex flex-col min-w-0 min-h-0 bg-[#070607]">
            {/* File Sub-Tabs */}
            <div className="px-4 py-2 border-b border-white/10 flex items-center gap-2 shrink-0 bg-[#0d0b0c]">
              <button
                type="button"
                onClick={() => {
                  setActiveTab('template');
                  setCopied(false);
                }}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono transition-colors cursor-pointer whitespace-nowrap ${
                  activeTab === 'template'
                    ? 'bg-white/15 text-[#fbc7df] font-semibold'
                    : 'text-zinc-400 hover:text-white'
                }`}
              >
                <FileCode2 className="w-3.5 h-3.5" />
                <span>{templateInfo.filename}</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setActiveTab('config');
                  setCopied(false);
                }}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono transition-colors cursor-pointer whitespace-nowrap ${
                  activeTab === 'config'
                    ? 'bg-white/15 text-[#fbc7df] font-semibold'
                    : 'text-zinc-400 hover:text-white'
                }`}
              >
                <FileCode2 className="w-3.5 h-3.5" />
                <span>Config vidéo ({project.companyName})</span>
              </button>

              {templateInfo.usesCanvasPrimitives && (
                <button
                  type="button"
                  onClick={() => {
                    setActiveTab('primitives');
                    setCopied(false);
                  }}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono transition-colors cursor-pointer whitespace-nowrap ${
                    activeTab === 'primitives'
                      ? 'bg-white/15 text-[#fbc7df] font-semibold'
                      : 'text-zinc-400 hover:text-white'
                  }`}
                >
                  <FileCode2 className="w-3.5 h-3.5" />
                  <span>canvasPrimitives.ts</span>
                </button>
              )}
            </div>

            {/* Scrollable Monospace Code View */}
            <div className="flex-1 overflow-auto p-4">
              <pre className="text-xs font-mono leading-relaxed text-zinc-200 whitespace-pre select-all">
                <code>{displayedCode}</code>
              </pre>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
