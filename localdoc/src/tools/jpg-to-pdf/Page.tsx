import { useEffect, useRef, useState } from 'react';
import * as Comlink from 'comlink';
import { ToolShell } from '../../components/tool/ToolShell';
import { useToolRunner } from '../../components/tool/useToolRunner';
import { useReorder } from '../../components/tool/useReorder';
import { Field, IconButton, Icons, Segmented } from '../../components/tool/ui';
import { strings, type Lang } from '../../i18n';
import { runInWorker } from '../../core/worker-client';
import { mapJob, localJob, type Job } from '../../core/job';
import { fmt, formatBytes } from '../../core/format';
import { moveItem, uid } from '../../core/array';
import { convertToPng } from '../../core/image';
import { ToolError } from '../../core/errors';
import { STANDARD_LIMITS } from '../limits';
import { detectImageKind, MARGINS, type ImageInput, type ImagesToPdfOptions } from './logic';
import type { ImagesToPdfWorkerApi } from './worker';

interface Item {
  id: string;
  file: File;
  url: string;
}

export default function ImagesToPdfPage({ lang }: { lang: Lang }) {
  const s = strings(lang);
  const t = s.img2pdf;
  const runner = useToolRunner();
  const [items, setItems] = useState<Item[]>([]);
  const [pageSize, setPageSize] = useState<ImagesToPdfOptions['pageSize']>('a4');
  const [orientation, setOrientation] = useState<ImagesToPdfOptions['orientation']>('auto');
  const [margin, setMargin] = useState<keyof typeof MARGINS>('small');
  const dnd = useReorder((from, to) => setItems((it) => moveItem(it, from, to)));
  const all = useRef<Item[]>([]);
  all.current = items;
  useEffect(() => () => all.current.forEach((i) => URL.revokeObjectURL(i.url)), []);

  const total = items.reduce((n, i) => n + i.file.size, 0);

  const onRun = () => {
    const opts: ImagesToPdfOptions = { pageSize, orientation, margin: MARGINS[margin] };
    runner.run((onProgress) => {
      // Phase 1: read (and convert WebP/GIF/BMP → PNG on the main thread, one at a time).
      // Phase 2: build the PDF in a worker.
      let inner: Job<Blob> | null = null;
      const prep = localJob(async (signal) => {
        const inputs: ImageInput[] = [];
        for (const [i, it] of items.entries()) {
          if (signal.aborted) throw new ToolError('cancelled');
          let data: Uint8Array = new Uint8Array(await it.file.arrayBuffer());
          if (!detectImageKind(data)) {
            try {
              data = await convertToPng(it.file);
            } catch {
              throw new ToolError('unsupported', fmt(t.convertFailed, { name: it.file.name }));
            }
          }
          inputs.push({ name: it.file.name, data });
          onProgress(((i + 1) / items.length) * 0.3);
        }
        inner = runInWorker<ImagesToPdfWorkerApi, Blob>(
          () => new Worker(new URL('./worker.ts', import.meta.url), { type: 'module' }),
          (api, progress) => api.run(Comlink.transfer(inputs, inputs.map((x) => x.data.buffer as ArrayBuffer)), opts, progress),
          (p) => onProgress(0.3 + p * 0.7),
        );
        if (signal.aborted) inner.cancel();
        return inner.promise;
      });
      return mapJob(
        { promise: prep.promise, cancel: () => { prep.cancel(); inner?.cancel(); } },
        (blob) => ({ files: [{ name: 'images.pdf', blob }], inputBytes: total }),
      );
    });
  };

  return (
    <ToolShell
      lang={lang}
      limits={STANDARD_LIMITS}
      accept={['image/jpeg', 'image/png', 'image/webp', '.jpg', '.jpeg', '.png', '.webp']}
      multiple
      chooseLabel={s.common.chooseImages}
      fileCount={items.length}
      totalBytes={total}
      onFiles={(files) => setItems((it) => [...it, ...files.map((file) => ({ id: uid(), file, url: URL.createObjectURL(file) }))])}
      runner={runner}
      runLabel={t.run}
      canRun={items.length > 0}
      onRun={onRun}
      onReset={() => {
        runner.reset();
        items.forEach((i) => URL.revokeObjectURL(i.url));
        setItems([]);
      }}
      options={
        <div className="grid gap-5 sm:grid-cols-3">
          <Field label={t.pageSize}>
            <Segmented name="size" value={pageSize} onChange={setPageSize} options={[{ value: 'a4', label: t.a4 }, { value: 'letter', label: t.letter }, { value: 'fit', label: t.fit }]} />
          </Field>
          <Field label={t.orientation}>
            <Segmented name="orient" value={orientation} onChange={setOrientation} options={[{ value: 'auto', label: t.auto }, { value: 'portrait', label: t.portrait }, { value: 'landscape', label: t.landscape }]} />
          </Field>
          <Field label={t.margin}>
            <Segmented name="margin" value={margin} onChange={setMargin} options={[{ value: 'none', label: t.none }, { value: 'small', label: t.small }, { value: 'big', label: t.big }]} />
          </Field>
        </div>
      }
    >
      <div>
        <p className="mb-3 text-sm text-slate-600 dark:text-slate-300">
          {t.hint} · {fmt(t.imagesN, { n: items.length })} · {fmt(s.common.totalSize, { size: formatBytes(total) })}
        </p>
        <ol className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
          {items.map((it, i) => (
            <li
              key={it.id}
              {...dnd.itemProps(i)}
              className={`flex cursor-grab flex-col items-center gap-2 rounded-xl border bg-white p-3 dark:bg-slate-900 ${dnd.over === i ? 'border-indigo-500 ring-2 ring-indigo-300' : 'border-slate-200 dark:border-slate-700'}`}
            >
              <div className="relative flex h-[130px] w-full items-center justify-center overflow-hidden rounded bg-slate-100 dark:bg-slate-800">
                <img src={it.url} alt={it.file.name} loading="lazy" decoding="async" className="max-h-full max-w-full object-contain" draggable={false} />
                <span className="absolute left-1 top-1 flex h-6 w-6 items-center justify-center rounded-full bg-indigo-600 text-xs font-bold text-white">{i + 1}</span>
              </div>
              <p className="w-full truncate text-center text-xs font-medium" title={it.file.name}>{it.file.name}</p>
              <p className="text-xs text-slate-500">{formatBytes(it.file.size)}</p>
              <div className="flex">
                <IconButton label={s.common.moveEarlier} disabled={i === 0} onClick={() => setItems((x) => moveItem(x, i, i - 1))}>{Icons.left}</IconButton>
                <IconButton label={s.common.moveLater} disabled={i === items.length - 1} onClick={() => setItems((x) => moveItem(x, i, i + 1))}>{Icons.right}</IconButton>
                <IconButton
                  label={s.common.remove}
                  onClick={() => {
                    URL.revokeObjectURL(it.url);
                    setItems((x) => x.filter((y) => y.id !== it.id));
                  }}
                >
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
