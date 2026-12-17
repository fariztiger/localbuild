import { useEffect, useState } from 'react';
import * as Comlink from 'comlink';
import { ToolShell, ErrorPanel } from '../../components/tool/ToolShell';
import { useToolRunner } from '../../components/tool/useToolRunner';
import { usePdfDoc } from '../../components/tool/usePdfDoc';
import { useReorder } from '../../components/tool/useReorder';
import { PdfThumb } from '../../components/tool/PdfThumb';
import { Button, IconButton, Icons } from '../../components/tool/ui';
import { strings, type Lang } from '../../i18n';
import { runInWorker } from '../../core/worker-client';
import { mapJob } from '../../core/job';
import { baseName, fmt } from '../../core/format';
import { moveItem } from '../../core/array';
import { STANDARD_LIMITS } from '../limits';
import type { PageOp } from './logic';
import type { OrganizeWorkerApi } from './worker';

interface PageState {
  index: number; // 0-based source index
  rotate: number;
  deleted: boolean;
}

export default function OrganizePage({ lang }: { lang: Lang }) {
  const s = strings(lang);
  const runner = useToolRunner();
  const [file, setFile] = useState<File | null>(null);
  const pdf = usePdfDoc(file);
  const [pages, setPages] = useState<PageState[]>([]);
  const dnd = useReorder((from, to) => setPages((p) => moveItem(p, from, to)));
  const numPages = pdf.status === 'ready' ? pdf.numPages : 0;
  const initial = () => Array.from({ length: numPages }, (_, index) => ({ index, rotate: 0, deleted: false }));

  useEffect(() => {
    setPages(Array.from({ length: numPages }, (_, index) => ({ index, rotate: 0, deleted: false })));
  }, [numPages, file]);

  const patch = (i: number, f: (p: PageState) => PageState) => setPages((all) => all.map((p, k) => (k === i ? f(p) : p)));
  const kept = pages.filter((p) => !p.deleted);

  const onRun = () => {
    if (!file) return;
    const ops: PageOp[] = kept.map((p) => ({ index: p.index, rotate: p.rotate }));
    runner.run((onProgress) => {
      const job = runInWorker<OrganizeWorkerApi, Blob>(
        () => new Worker(new URL('./worker.ts', import.meta.url), { type: 'module' }),
        async (api, progress) => {
          const buf = await file.arrayBuffer();
          return api.run(Comlink.transfer(buf, [buf]), ops, progress);
        },
        onProgress,
      );
      return mapJob(job, (blob) => ({ files: [{ name: `${baseName(file.name)}_edited.pdf`, blob }], inputBytes: file.size }));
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
        runner.reset();
      }}
      runner={runner}
      runLabel={s.organize.run}
      canRun={pdf.status === 'ready' && kept.length > 0}
      runHint={pdf.status === 'ready' && kept.length === 0 ? s.organize.keepOne : undefined}
      onRun={onRun}
      onReset={() => {
        runner.reset();
        setFile(null);
      }}
    >
      <div>
        {pdf.status === 'loading' && <p className="text-sm text-slate-500">{s.common.loadingPreview}</p>}
        {pdf.status === 'error' && <ErrorPanel lang={lang} error={pdf.error} />}
        {pdf.status === 'ready' && (
          <>
            <div className="mb-3 flex flex-wrap items-center gap-2 text-sm">
              <span className="text-slate-600 dark:text-slate-300">{s.organize.hint}</span>
              <span className="font-semibold">{fmt(s.organize.remaining, { n: kept.length, total: numPages })}</span>
              <Button className="!py-1" onClick={() => setPages((p) => p.map((x) => ({ ...x, rotate: (x.rotate + 90) % 360 })))}>
                {Icons.rotR} {s.organize.rotateAll}
              </Button>
              <Button className="!py-1" onClick={() => setPages(initial())}>
                {Icons.undo} {s.organize.reset}
              </Button>
            </div>
            <ol className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
              {pages.map((p, i) => (
                <li
                  key={p.index}
                  {...dnd.itemProps(i)}
                  className={`flex cursor-grab flex-col items-center gap-1 rounded-xl border bg-white p-2 dark:bg-slate-900 ${
                    dnd.over === i ? 'border-indigo-500 ring-2 ring-indigo-300' : 'border-slate-200 dark:border-slate-700'
                  }`}
                >
                  <div className={`relative ${p.deleted ? 'opacity-30' : ''}`}>
                    <PdfThumb doc={pdf.doc} pageNumber={p.index + 1} rotation={p.rotate} alt={fmt(s.common.pageN, { n: p.index + 1 })} box={{ w: 130, h: 160 }} renderWidth={160} />
                    {p.deleted && <span className="absolute inset-0 flex items-center justify-center text-sm font-bold text-red-700 dark:text-red-300">{s.organize.deleted}</span>}
                  </div>
                  <span className="text-xs text-slate-500">{p.index + 1}</span>
                  <div className="flex justify-center">
                    <IconButton label={s.organize.rotateLeft} className="!h-7 !w-7" onClick={() => patch(i, (x) => ({ ...x, rotate: (x.rotate + 270) % 360 }))}>
                      {Icons.rotL}
                    </IconButton>
                    <IconButton label={s.organize.rotateRight} className="!h-7 !w-7" onClick={() => patch(i, (x) => ({ ...x, rotate: (x.rotate + 90) % 360 }))}>
                      {Icons.rotR}
                    </IconButton>
                    <IconButton label={p.deleted ? s.organize.restore : s.organize.delete} className="!h-7 !w-7" onClick={() => patch(i, (x) => ({ ...x, deleted: !x.deleted }))}>
                      {p.deleted ? Icons.undo : Icons.trash}
                    </IconButton>
                    <IconButton label={s.common.moveEarlier} className="!h-7 !w-7" disabled={i === 0} onClick={() => setPages((a) => moveItem(a, i, i - 1))}>
                      {Icons.left}
                    </IconButton>
                    <IconButton label={s.common.moveLater} className="!h-7 !w-7" disabled={i === pages.length - 1} onClick={() => setPages((a) => moveItem(a, i, i + 1))}>
                      {Icons.right}
                    </IconButton>
                  </div>
                </li>
              ))}
            </ol>
          </>
        )}
      </div>
    </ToolShell>
  );
}
