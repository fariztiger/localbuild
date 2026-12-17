import { useMemo, useState } from 'react';
import * as Comlink from 'comlink';
import { ToolShell } from '../../components/tool/ToolShell';
import { useToolRunner } from '../../components/tool/useToolRunner';
import { usePdfDoc } from '../../components/tool/usePdfDoc';
import { PdfThumb } from '../../components/tool/PdfThumb';
import { Button, Field, Segmented, inputCls } from '../../components/tool/ui';
import { ErrorPanel } from '../../components/tool/ToolShell';
import { strings, type Lang } from '../../i18n';
import { runInWorker } from '../../core/worker-client';
import { mapJob } from '../../core/job';
import { baseName, fmt, formatBytes } from '../../core/format';
import { STANDARD_LIMITS } from '../limits';
import type { SplitOptions, SplitResult } from './logic';
import type { SplitWorkerApi } from './worker';

type Mode = 'ranges' | 'extract' | 'every';

export default function SplitPage({ lang }: { lang: Lang }) {
  const s = strings(lang);
  const runner = useToolRunner();
  const [file, setFile] = useState<File | null>(null);
  const pdf = usePdfDoc(file);
  const [mode, setMode] = useState<Mode>('ranges');
  const [ranges, setRanges] = useState('');
  const [merge, setMerge] = useState(false);
  const [every, setEvery] = useState(1);
  const [selected, setSelected] = useState<Set<number>>(new Set());
  const numPages = pdf.status === 'ready' ? pdf.numPages : 0;

  const options: SplitOptions | null = useMemo(() => {
    if (mode === 'ranges') return ranges.trim() ? { mode, ranges, mergeIntoOne: merge } : null;
    if (mode === 'extract') return selected.size ? { mode, pages: [...selected] } : null;
    return every >= 1 ? { mode, n: every } : null;
  }, [mode, ranges, merge, every, selected]);

  const onRun = () => {
    if (!file || !options) return;
    runner.run((onProgress) => {
      const job = runInWorker<SplitWorkerApi, SplitResult>(
        () => new Worker(new URL('./worker.ts', import.meta.url), { type: 'module' }),
        async (api, progress) => {
          const buf = await file.arrayBuffer();
          return api.run(Comlink.transfer(buf, [buf]), options, baseName(file.name), progress);
        },
        onProgress,
      );
      return mapJob(job, (r) => ({
        files: [{ name: `${baseName(file.name)}_split.${r.fileCount === 1 ? 'pdf' : 'zip'}`, blob: r.blob }],
      }));
    });
  };

  return (
    <ToolShell
      lang={lang}
      limits={STANDARD_LIMITS}
      accept={['.pdf', 'application/pdf']}
      chooseLabel={s.common.choosePdf}
      fileCount={file ? 1 : 0}
      totalBytes={file?.size ?? 0}
      onFiles={(f) => {
        setFile(f[0] ?? null);
        setSelected(new Set());
        runner.reset();
      }}
      runner={runner}
      runLabel={mode === 'extract' ? s.split.runExtract : s.split.run}
      canRun={!!options && pdf.status === 'ready'}
      onRun={onRun}
      onReset={() => {
        runner.reset();
        setFile(null);
        setSelected(new Set());
      }}
      options={
        <div className="space-y-4">
          <Segmented
            name="split-mode"
            value={mode}
            onChange={setMode}
            options={[
              { value: 'ranges', label: s.split.modeRanges },
              { value: 'extract', label: s.split.modeExtract },
              { value: 'every', label: s.split.modeEvery },
            ]}
          />
          {mode === 'ranges' && (
            <div>
              <label className="mb-1 block text-sm font-semibold" htmlFor="ranges">
                {s.split.rangesLabel}
              </label>
              <input id="ranges" className={inputCls} placeholder={s.split.rangesPlaceholder} value={ranges} onChange={(e) => setRanges(e.target.value)} inputMode="text" />
              <p className="mt-1 text-xs text-slate-500">{fmt(s.split.rangesHelp, { n: numPages })}</p>
              <label className="mt-3 flex items-center gap-2 text-sm">
                <input type="checkbox" checked={merge} onChange={(e) => setMerge(e.target.checked)} /> {s.split.mergeRanges}
              </label>
            </div>
          )}
          {mode === 'every' && (
            <div>
              <label className="mb-1 block text-sm font-semibold" htmlFor="every">
                {s.split.everyLabel}
              </label>
              <input id="every" type="number" min={1} max={Math.max(1, numPages)} className={`${inputCls} max-w-32`} value={every} onChange={(e) => setEvery(Math.max(1, Math.floor(Number(e.target.value) || 1)))} />
              <p className="mt-1 text-xs text-slate-500">{fmt(s.split.everyHelp, { files: numPages ? Math.ceil(numPages / every) : 0, n: numPages })}</p>
            </div>
          )}
          {mode === 'extract' && (
            <Field label={s.split.extractHelp}>
              <div className="mb-3 flex flex-wrap items-center gap-2 text-sm">
                <span className="font-medium">{fmt(s.split.selected, { n: selected.size })}</span>
                <Button className="!py-1" onClick={() => setSelected(new Set(Array.from({ length: numPages }, (_, i) => i + 1)))}>
                  {s.split.selectAll}
                </Button>
                <Button className="!py-1" onClick={() => setSelected(new Set())}>
                  {s.split.clear}
                </Button>
              </div>
            </Field>
          )}
        </div>
      }
    >
      <div>
        <p className="mb-3 truncate text-sm font-medium" title={file?.name}>
          {file?.name} · {formatBytes(file?.size ?? 0)}
          {numPages > 0 && ` · ${fmt(s.common.pagesN, { n: numPages })}`}
        </p>
        {pdf.status === 'loading' && <p className="text-sm text-slate-500">{s.common.loadingPreview}</p>}
        {pdf.status === 'error' && <ErrorPanel lang={lang} error={pdf.error} />}
        {pdf.status === 'ready' && (
          <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
            {Array.from({ length: numPages }, (_, i) => i + 1).map((n) => {
              const on = selected.has(n);
              const selectable = mode === 'extract';
              return (
                <li key={n}>
                  <button
                    type="button"
                    disabled={!selectable}
                    aria-pressed={selectable ? on : undefined}
                    onClick={() => setSelected((p) => { const x = new Set(p); x.has(n) ? x.delete(n) : x.add(n); return x; })}
                    className={`flex w-full flex-col items-center gap-1 rounded-lg border-2 p-2 disabled:cursor-default ${on ? 'border-indigo-600 bg-indigo-50 dark:bg-indigo-950' : 'border-transparent'}`}
                  >
                    <PdfThumb doc={pdf.doc} pageNumber={n} alt={fmt(s.common.pageN, { n })} box={{ w: 120, h: 156 }} renderWidth={150} />
                    <span className="text-xs">{n}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </ToolShell>
  );
}
