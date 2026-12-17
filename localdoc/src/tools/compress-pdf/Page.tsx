import { useEffect, useState } from 'react';
import * as Comlink from 'comlink';
import { ToolShell, ErrorPanel } from '../../components/tool/ToolShell';
import { useToolRunner } from '../../components/tool/useToolRunner';
import { Segmented } from '../../components/tool/ui';
import { strings, type Lang } from '../../i18n';
import { runInWorker } from '../../core/worker-client';
import { mapJob } from '../../core/job';
import { baseName, fmt, formatBytes } from '../../core/format';
import { getPdfPreview, type PdfPreview } from '../../core/pdf-render';
import { normalizeError, type ToolError } from '../../core/errors';
import { HEAVY_LIMITS } from '../limits';
import type { CompressResult, Preset } from './logic';
import type { CompressWorkerApi } from './worker';

export default function CompressPage({ lang }: { lang: Lang }) {
  const s = strings(lang);
  const runner = useToolRunner();
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<PdfPreview | null>(null);
  const [previewError, setPreviewError] = useState<ToolError | null>(null);
  const [preset, setPreset] = useState<Preset>('medium');
  const [stats, setStats] = useState<CompressResult | null>(null);

  useEffect(() => {
    setPreview(null);
    setPreviewError(null);
    if (!file) return;
    let cancelled = false;
    let url: string | undefined;
    getPdfPreview(file)
      .then((p) => {
        if (cancelled) return URL.revokeObjectURL(p.thumb.url);
        url = p.thumb.url;
        setPreview(p);
      })
      .catch((e) => !cancelled && setPreviewError(normalizeError(e)));
    return () => {
      cancelled = true;
      if (url) URL.revokeObjectURL(url);
    };
  }, [file]);

  const onRun = () => {
    if (!file) return;
    runner.run((onProgress) => {
      const job = runInWorker<CompressWorkerApi, CompressResult>(
        () => new Worker(new URL('./worker.ts', import.meta.url), { type: 'module' }),
        async (api, progress) => {
          const buf = await file.arrayBuffer();
          return api.run(Comlink.transfer(buf, [buf]), preset, progress);
        },
        onProgress,
      );
      return mapJob(job, (r) => {
        setStats(r);
        return { files: [{ name: `${baseName(file.name)}_compressed.pdf`, blob: r.blob }], inputBytes: r.originalSize };
      });
    });
  };

  return (
    <ToolShell
      lang={lang}
      limits={HEAVY_LIMITS}
      accept={['.pdf', 'application/pdf']}
      chooseLabel={s.common.choosePdf}
      fileCount={file ? 1 : 0}
      totalBytes={file?.size ?? 0}
      onFiles={(f) => {
        setFile(f[0] ?? null);
        setStats(null);
        runner.reset();
      }}
      runner={runner}
      runLabel={s.compress.run}
      canRun={!!file && !previewError}
      onRun={onRun}
      onReset={() => {
        runner.reset();
        setFile(null);
        setStats(null);
      }}
      resultExtra={
        stats && (
          <p>{stats.keptOriginal ? s.compress.noGain : fmt(s.compress.stats, { done: stats.imagesOptimized, found: stats.imagesFound })}</p>
        )
      }
      options={
        <div className="space-y-3">
          <p className="text-sm font-semibold">{s.compress.levelLabel}</p>
          <Segmented
            name="preset"
            value={preset}
            onChange={setPreset}
            options={[
              { value: 'low', label: s.compress.low, desc: s.compress.lowDesc },
              { value: 'medium', label: s.compress.medium, desc: s.compress.mediumDesc },
              { value: 'high', label: s.compress.high, desc: s.compress.highDesc },
            ]}
          />
          <p className="text-xs text-slate-500">{s.compress.note}</p>
        </div>
      }
    >
      <div className="flex items-center gap-4 rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-700 dark:bg-slate-900">
        <div className="flex h-24 w-[76px] shrink-0 items-center justify-center overflow-hidden rounded bg-slate-100 dark:bg-slate-800">
          {preview && <img src={preview.thumb.url} alt="" className="max-h-full max-w-full bg-white" />}
        </div>
        <div className="min-w-0">
          <p className="truncate font-medium" title={file?.name}>
            {file?.name}
          </p>
          <p className="text-sm text-slate-500">
            {formatBytes(file?.size ?? 0)}
            {preview && ` · ${fmt(s.common.pagesN, { n: preview.numPages })}`}
          </p>
          {previewError && <ErrorPanel lang={lang} error={previewError} />}
        </div>
      </div>
    </ToolShell>
  );
}
