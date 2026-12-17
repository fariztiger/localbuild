import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { strings, type Lang } from '../../i18n';
import { checkSize, resolveLimits, type ToolLimits } from '../../core/limits';
import { downloadBlob } from '../../core/download';
import { fmt, formatBytes } from '../../core/format';
import { zipFiles } from '../../core/zip';
import { Button, Icons } from './ui';
import type { ToolRunner } from './useToolRunner';

interface Props {
  lang: Lang;
  limits: ToolLimits;
  /** extensions (".pdf") or MIME types ("image/*") */
  accept: string[];
  multiple?: boolean;
  chooseLabel: string;
  fileCount: number;
  totalBytes: number;
  onFiles: (files: File[]) => void;
  runner: ToolRunner;
  runLabel: string;
  canRun: boolean;
  onRun: () => void;
  onReset: () => void;
  /** message shown next to a disabled run button */
  runHint?: string;
  /** file list / page grid */
  children?: ReactNode;
  /** options panel */
  options?: ReactNode;
  /** extra info inside the result card */
  resultExtra?: ReactNode;
}

function matches(file: File, accept: string[]): boolean {
  const name = file.name.toLowerCase();
  return accept.some((a) => (a.startsWith('.') ? name.endsWith(a) : a.endsWith('/*') ? file.type.startsWith(a.slice(0, -1)) : file.type === a));
}

export function ToolShell(p: Props) {
  const s = strings(p.lang);
  const c = s.common;
  const limits = useMemo(() => resolveLimits(p.limits), [p.limits]);
  const [notice, setNotice] = useState<string | null>(null);
  const [dragging, setDragging] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const { state } = p.runner;
  const running = state.status === 'running';
  const { onFiles, accept, multiple, totalBytes } = p;

  const handleFiles = useCallback(
    (list: File[]) => {
      if (list.length === 0) return;
      let bad: string | null = null;
      for (const f of list) if (!matches(f, accept)) bad ??= fmt(c.badType, { name: f.name });
      const accepted = list.filter((f) => matches(f, accept));
      const picked = multiple ? accepted : accepted.slice(0, 1);
      const addBytes = picked.reduce((n, f) => n + f.size, 0);
      const base = multiple ? totalBytes : 0;
      if (picked.length && checkSize(base + addBytes, limits) === 'block') {
        setNotice(fmt(c.sizeBlock, { size: formatBytes(base + addBytes), max: formatBytes(limits.maxBytes) }));
        return;
      }
      setNotice(bad);
      if (picked.length) onFiles(picked);
    },
    [accept, multiple, totalBytes, limits, onFiles, c],
  );

  // Paste support
  useEffect(() => {
    const onPaste = (e: ClipboardEvent) => {
      const files = Array.from(e.clipboardData?.files ?? []);
      if (files.length && !running && state.status !== 'done') handleFiles(files);
    };
    window.addEventListener('paste', onPaste);
    return () => window.removeEventListener('paste', onPaste);
  }, [handleFiles, running, state.status]);

  const sizeStatus = checkSize(p.totalBytes, limits);
  const compact = p.fileCount > 0;

  return (
    <section aria-label={s.common.privacyBadge} className="mx-auto w-full max-w-4xl">
      <div className="mb-4 flex flex-wrap items-center gap-x-4 gap-y-1 rounded-lg bg-emerald-50 px-4 py-2 text-sm text-emerald-900 dark:bg-emerald-950 dark:text-emerald-100">
        <span className="inline-flex items-center gap-2 font-semibold">
          {Icons.shield} {c.privacyBadge}
        </span>
        <span className="opacity-80">{c.privacyDetail}</span>
      </div>

      {state.status === 'done' ? (
        <ResultCard lang={p.lang} files={state.result.files} inputBytes={state.result.inputBytes} extra={p.resultExtra} onReset={p.onReset} />
      ) : (
        <>
          <div
            onDragOver={(e) => {
              if (Array.from(e.dataTransfer.types).includes('Files')) {
                e.preventDefault();
                setDragging(true);
              }
            }}
            onDragLeave={() => setDragging(false)}
            onDrop={(e) => {
              if (!Array.from(e.dataTransfer.types).includes('Files')) return;
              e.preventDefault();
              setDragging(false);
              if (!running) handleFiles(Array.from(e.dataTransfer.files));
            }}
            className={`rounded-2xl border-2 border-dashed text-center transition ${compact ? 'p-4' : 'p-10 sm:p-14'} ${
              dragging ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-950' : 'border-slate-300 bg-white dark:border-slate-600 dark:bg-slate-900'
            }`}
          >
            {!compact && <p className="mb-1 text-lg font-semibold text-slate-900 dark:text-white">{p.multiple ? c.dropTitle : c.dropTitleOne}</p>}
            <div className="flex flex-wrap items-center justify-center gap-3">
              {!compact && <span className="text-sm text-slate-500">{c.dropOr}</span>}
              <input
                ref={inputRef}
                type="file"
                className="sr-only"
                tabIndex={-1}
                accept={p.accept.join(',')}
                multiple={p.multiple}
                onChange={(e) => {
                  handleFiles(Array.from(e.target.files ?? []));
                  e.target.value = '';
                }}
              />
              <Button variant={compact ? 'secondary' : 'primary'} disabled={running} onClick={() => inputRef.current?.click()}>
                {compact && p.multiple ? c.addMore : p.chooseLabel}
              </Button>
            </div>
            {!compact && <p className="mt-3 text-xs text-slate-500">{c.pasteHint}</p>}
          </div>

          <div aria-live="polite">
            {notice && (
              <p role="alert" className="mt-3 rounded-lg bg-amber-50 px-4 py-2 text-sm text-amber-900 dark:bg-amber-950 dark:text-amber-100">
                {notice}
              </p>
            )}
            {sizeStatus === 'warn' && (
              <p className="mt-3 rounded-lg bg-amber-50 px-4 py-2 text-sm text-amber-900 dark:bg-amber-950 dark:text-amber-100">
                {fmt(c.sizeWarn, { size: formatBytes(p.totalBytes) })}
              </p>
            )}
          </div>

          {p.fileCount > 0 && (
            <fieldset disabled={running} className="mt-6 space-y-6 border-0 p-0 disabled:opacity-60">
              {p.children}
              {p.options && <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-700 dark:bg-slate-900">{p.options}</div>}
            </fieldset>
          )}

          {state.status === 'error' && <ErrorPanel lang={p.lang} error={state.error} />}

          {p.fileCount > 0 && (
            <div className="mt-6">
              {running ? (
                <div>
                  <div className="mb-2 flex items-center justify-between text-sm text-slate-700 dark:text-slate-200">
                    <span aria-live="polite">{fmt(c.working, { pct: Math.round(state.progress * 100) })}</span>
                    <Button variant="ghost" onClick={p.runner.cancel}>
                      {c.cancel}
                    </Button>
                  </div>
                  <div
                    role="progressbar"
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-valuenow={Math.round(state.progress * 100)}
                    className="h-3 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-700"
                  >
                    <div className="h-full rounded-full bg-indigo-600 transition-[width]" style={{ width: `${Math.max(3, state.progress * 100)}%` }} />
                  </div>
                </div>
              ) : (
                <div className="flex flex-wrap items-center gap-3">
                  <Button variant="primary" disabled={!p.canRun || sizeStatus === 'block'} onClick={p.onRun}>
                    {p.runLabel}
                  </Button>
                  {!p.canRun && p.runHint && <span className="text-sm text-slate-500">{p.runHint}</span>}
                </div>
              )}
            </div>
          )}
        </>
      )}
      <p className="mt-4 text-center text-xs text-slate-500">{c.offlineHint}</p>
    </section>
  );
}

export function ErrorPanel({ lang, error }: { lang: Lang; error: { code: keyof ReturnType<typeof strings>['common']['errors']; message: string } }) {
  const c = strings(lang).common;
  const detail = error.message && error.message !== error.code ? error.message.slice(0, 300) : '';
  return (
    <div role="alert" className="mt-4 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-900 dark:border-red-900 dark:bg-red-950 dark:text-red-100">
      <p className="font-semibold">{c.errors[error.code] ?? c.errors.unknown}</p>
      {detail && <p className="mt-1 break-all text-xs opacity-80">{detail}</p>}
    </div>
  );
}

function ResultCard({ lang, files, inputBytes, extra, onReset }: { lang: Lang; files: { name: string; blob: Blob }[]; inputBytes?: number; extra?: ReactNode; onReset: () => void }) {
  const c = strings(lang).common;
  const outBytes = files.reduce((n, f) => n + f.blob.size, 0);
  const pct = inputBytes && inputBytes > 0 ? Math.round((1 - outBytes / inputBytes) * 100) : null;
  return (
    <div className="rounded-2xl border border-emerald-200 bg-white p-6 text-center dark:border-emerald-900 dark:bg-slate-900" role="status">
      <p className="text-2xl font-bold text-emerald-700 dark:text-emerald-300">✓ {c.done}</p>
      {inputBytes !== undefined && (
        <div className="mx-auto mt-4 grid max-w-md grid-cols-2 gap-3 text-sm">
          <div className="rounded-lg bg-slate-100 p-3 dark:bg-slate-800">
            <div className="text-xs uppercase text-slate-500">{c.before}</div>
            <div className="text-lg font-semibold">{formatBytes(inputBytes)}</div>
          </div>
          <div className="rounded-lg bg-emerald-50 p-3 dark:bg-emerald-950">
            <div className="text-xs uppercase text-slate-500">{c.after}</div>
            <div className="text-lg font-semibold">{formatBytes(outBytes)}</div>
          </div>
          {pct !== null && pct > 0 && <p className="col-span-2 font-semibold text-emerald-700 dark:text-emerald-300">{fmt(c.smaller, { pct })}</p>}
        </div>
      )}
      {extra && <div className="mx-auto mt-3 max-w-md text-sm text-slate-600 dark:text-slate-300">{extra}</div>}
      <ul className="mx-auto mt-5 max-w-md space-y-2 text-left">
        {files.map((f) => (
          <li key={f.name} className="flex items-center justify-between gap-3 rounded-lg bg-slate-50 px-3 py-2 text-sm dark:bg-slate-800">
            <span className="min-w-0 truncate" title={f.name}>
              {f.name} <span className="text-slate-500">({formatBytes(f.blob.size)})</span>
            </span>
            <Button variant="primary" className="!px-4 !py-2 !text-sm" onClick={() => downloadBlob(f.blob, f.name)}>
              {Icons.download} {c.download}
            </Button>
          </li>
        ))}
      </ul>
      {files.length > 1 && (
        <Button className="mt-3" onClick={async () => downloadBlob(zipFiles(await Promise.all(files.map(async (f) => ({ name: f.name, data: new Uint8Array(await f.blob.arrayBuffer()) })))), 'files.zip')}>
          {c.downloadAll}
        </Button>
      )}
      <div className="mt-5">
        <Button variant="ghost" onClick={onReset}>
          {c.startOver}
        </Button>
      </div>
    </div>
  );
}
