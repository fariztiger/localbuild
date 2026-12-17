import { useEffect, useRef, useState } from 'react';
import * as Comlink from 'comlink';
import { ToolShell } from '../../components/tool/ToolShell';
import { useToolRunner } from '../../components/tool/useToolRunner';
import { useReorder } from '../../components/tool/useReorder';
import { IconButton, Icons } from '../../components/tool/ui';
import { strings, type Lang } from '../../i18n';
import { runInWorker } from '../../core/worker-client';
import { mapJob } from '../../core/job';
import { fmt, formatBytes } from '../../core/format';
import { moveItem, uid } from '../../core/array';
import { getPdfPreview, type PdfPreview } from '../../core/pdf-render';
import { normalizeError, type ToolError } from '../../core/errors';
import { STANDARD_LIMITS } from '../limits';
import type { MergeWorkerApi } from './worker';

interface Item {
  id: string;
  file: File;
  preview?: PdfPreview;
  error?: ToolError;
}

export default function MergePage({ lang }: { lang: Lang }) {
  const s = strings(lang);
  const runner = useToolRunner();
  const [items, setItems] = useState<Item[]>([]);
  const urls = useRef(new Set<string>());
  const dnd = useReorder((from, to) => setItems((it) => moveItem(it, from, to)));

  useEffect(() => {
    const set = urls.current;
    return () => set.forEach((u) => URL.revokeObjectURL(u));
  }, []);

  const addFiles = (files: File[]) => {
    const added = files.map((file) => ({ id: uid(), file }) as Item);
    setItems((it) => [...it, ...added]);
    for (const item of added) {
      getPdfPreview(item.file)
        .then((preview) => {
          urls.current.add(preview.thumb.url);
          setItems((it) => it.map((x) => (x.id === item.id ? { ...x, preview } : x)));
        })
        .catch((e) => setItems((it) => it.map((x) => (x.id === item.id ? { ...x, error: normalizeError(e) } : x))));
    }
  };
  const remove = (id: string) =>
    setItems((it) => {
      const gone = it.find((x) => x.id === id);
      if (gone?.preview) {
        URL.revokeObjectURL(gone.preview.thumb.url);
        urls.current.delete(gone.preview.thumb.url);
      }
      return it.filter((x) => x.id !== id);
    });

  const total = items.reduce((n, i) => n + i.file.size, 0);
  const canRun = items.length >= 2 && items.every((i) => !i.error);

  const onRun = () =>
    runner.run((onProgress) => {
      const job = runInWorker<MergeWorkerApi, Blob>(
        () => new Worker(new URL('./worker.ts', import.meta.url), { type: 'module' }),
        async (api, progress) => {
          const inputs = await Promise.all(items.map(async (i) => ({ name: i.file.name, data: new Uint8Array(await i.file.arrayBuffer()) })));
          return api.run(Comlink.transfer(inputs, inputs.map((i) => i.data.buffer)), progress);
        },
        onProgress,
      );
      return mapJob(job, (blob) => ({ files: [{ name: 'merged.pdf', blob }], inputBytes: total }));
    });

  return (
    <ToolShell
      lang={lang}
      limits={STANDARD_LIMITS}
      accept={['.pdf', 'application/pdf']}
      multiple
      chooseLabel={s.common.choosePdfs}
      fileCount={items.length}
      totalBytes={total}
      onFiles={addFiles}
      runner={runner}
      runLabel={s.merge.run}
      canRun={canRun}
      onRun={onRun}
      runHint={items.length < 2 ? s.merge.need2 : undefined}
      onReset={() => {
        runner.reset();
        urls.current.forEach((u) => URL.revokeObjectURL(u));
        urls.current.clear();
        setItems([]);
      }}
    >
      <div>
        <p className="mb-3 text-sm text-slate-600 dark:text-slate-300">
          {s.merge.hint} · {fmt(s.common.totalSize, { size: formatBytes(total) })}
        </p>
        <ol className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
          {items.map((it, i) => (
            <li
              key={it.id}
              {...dnd.itemProps(i)}
              className={`flex cursor-grab flex-col items-center gap-2 rounded-xl border bg-white p-3 dark:bg-slate-900 ${
                dnd.over === i ? 'border-indigo-500 ring-2 ring-indigo-300' : 'border-slate-200 dark:border-slate-700'
              } ${it.error ? 'border-red-400' : ''}`}
            >
              <div className="relative">
                <div className="flex h-[150px] w-[120px] items-center justify-center overflow-hidden rounded bg-slate-100 dark:bg-slate-800">
                  {it.preview ? (
                    <img src={it.preview.thumb.url} alt="" className="max-h-full max-w-full bg-white" draggable={false} />
                  ) : (
                    <span className="px-2 text-center text-xs text-slate-500">{it.error ? s.common.previewFailed : s.common.loadingPreview}</span>
                  )}
                </div>
                <span className="absolute -left-2 -top-2 flex h-6 w-6 items-center justify-center rounded-full bg-indigo-600 text-xs font-bold text-white">{i + 1}</span>
              </div>
              <p className="w-full truncate text-center text-xs font-medium" title={it.file.name}>
                {it.file.name}
              </p>
              <p className="text-xs text-slate-500">
                {formatBytes(it.file.size)}
                {it.preview && ` · ${fmt(s.common.pagesN, { n: it.preview.numPages })}`}
              </p>
              {it.error && (
                <p role="alert" className="text-center text-xs text-red-700 dark:text-red-300">
                  {s.common.errors[it.error.code] ?? s.common.errors.unknown}
                </p>
              )}
              <div className="flex">
                <IconButton label={s.common.moveEarlier} disabled={i === 0} onClick={() => setItems((x) => moveItem(x, i, i - 1))}>
                  {Icons.left}
                </IconButton>
                <IconButton label={s.common.moveLater} disabled={i === items.length - 1} onClick={() => setItems((x) => moveItem(x, i, i + 1))}>
                  {Icons.right}
                </IconButton>
                <IconButton label={s.common.remove} onClick={() => remove(it.id)}>
                  {Icons.x}
                </IconButton>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </ToolShell>
  );
}
