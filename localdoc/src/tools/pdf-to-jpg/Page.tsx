import { useState } from 'react';
import { ToolShell, ErrorPanel } from '../../components/tool/ToolShell';
import { useToolRunner } from '../../components/tool/useToolRunner';
import { usePdfDoc } from '../../components/tool/usePdfDoc';
import { PdfThumb } from '../../components/tool/PdfThumb';
import { Field, Segmented, inputCls } from '../../components/tool/ui';
import { strings, type Lang } from '../../i18n';
import { localJob, mapJob } from '../../core/job';
import { baseName, fmt, formatBytes } from '../../core/format';
import { enqueue, renderPageToBytes } from '../../core/pdf-render';
import { parsePageRanges } from '../../core/ranges';
import { HEAVY_LIMITS } from '../limits';
import { pdfToImages } from './logic';

type Res = '1' | '2' | '3';
const SCALE: Record<Res, number> = { '1': 1, '2': 150 / 72, '3': 300 / 72 };

/**
 * pdf.js needs a canvas, so rendering runs on the main thread — strictly one page at a time,
 * yielding between pages (UI stays responsive, Cancel works between pages).
 */
export default function PdfToImagesPage({ lang }: { lang: Lang }) {
  const s = strings(lang);
  const t = s.pdf2img;
  const runner = useToolRunner();
  const [file, setFile] = useState<File | null>(null);
  const pdf = usePdfDoc(file);
  const [format, setFormat] = useState<'png' | 'jpeg'>('jpeg');
  const [res, setRes] = useState<Res>('2');
  const [quality, setQuality] = useState(85);
  const [pagesMode, setPagesMode] = useState<'all' | 'range'>('all');
  const [range, setRange] = useState('');
  const numPages = pdf.status === 'ready' ? pdf.numPages : 0;
  const pageCountToDo = pagesMode === 'all' ? numPages : 0;

  const onRun = () => {
    if (pdf.status !== 'ready' || !file) return;
    const { doc } = pdf;
    runner.run((onProgress) => {
      const job = localJob(async (signal) => {
        const pages = pagesMode === 'all' ? Array.from({ length: doc.numPages }, (_, i) => i + 1) : [...new Set(parsePageRanges(range, doc.numPages).flat())].sort((a, b) => a - b);
        return pdfToImages(
          { numPages: doc.numPages, render: (p, o) => enqueue(() => renderPageToBytes(doc, p, o)) },
          { format, scale: SCALE[res], quality: quality / 100, pages, baseName: baseName(file.name) },
          { onProgress, signal },
        );
      });
      return mapJob(job, (r) => ({
        files: [{ name: r.extension === 'zip' ? `${baseName(file.name)}_images.zip` : `${baseName(file.name)}.${r.extension}`, blob: r.blob }],
        inputBytes: undefined,
      }));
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
        runner.reset();
      }}
      runner={runner}
      runLabel={t.run}
      canRun={pdf.status === 'ready' && (pagesMode === 'all' || range.trim().length > 0)}
      onRun={onRun}
      onReset={() => {
        runner.reset();
        setFile(null);
      }}
      options={
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label={t.format}>
            <Segmented name="fmt" value={format} onChange={setFormat} options={[{ value: 'jpeg', label: t.jpg }, { value: 'png', label: t.png }]} />
          </Field>
          <Field label={t.resolution}>
            <Segmented name="res" value={res} onChange={setRes} options={[{ value: '1', label: t.r1 }, { value: '2', label: t.r2 }, { value: '3', label: t.r3 }]} />
          </Field>
          {format === 'jpeg' && (
            <Field label={`${t.quality}: ${quality}%`}>
              <input type="range" min={40} max={100} value={quality} onChange={(e) => setQuality(Number(e.target.value))} className="w-full" aria-label={t.quality} />
            </Field>
          )}
          <Field label={t.pages}>
            <Segmented name="pages" value={pagesMode} onChange={setPagesMode} options={[{ value: 'all', label: t.allPages }, { value: 'range', label: t.rangePages }]} />
            {pagesMode === 'range' && <input className={`${inputCls} mt-2`} value={range} placeholder={t.rangePlaceholder} onChange={(e) => setRange(e.target.value)} aria-label={t.rangePages} />}
          </Field>
          <p className="text-xs text-slate-500 sm:col-span-2">{t.note}</p>
          {pageCountToDo > 30 && res !== '1' && <p className="text-xs text-amber-700 dark:text-amber-300 sm:col-span-2">{t.many}</p>}
        </div>
      }
    >
      <div className="flex items-center gap-4 rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-700 dark:bg-slate-900">
        {pdf.status === 'ready' && <PdfThumb doc={pdf.doc} pageNumber={1} alt={fmt(s.common.pageN, { n: 1 })} box={{ w: 76, h: 96 }} renderWidth={100} />}
        <div className="min-w-0">
          <p className="truncate font-medium" title={file?.name}>{file?.name}</p>
          <p className="text-sm text-slate-500">
            {formatBytes(file?.size ?? 0)}
            {numPages > 0 && ` · ${fmt(s.common.pagesN, { n: numPages })}`}
            {pdf.status === 'loading' && ` · ${s.common.loadingPreview}`}
          </p>
          {pdf.status === 'error' && <ErrorPanel lang={lang} error={pdf.error} />}
        </div>
      </div>
    </ToolShell>
  );
}
