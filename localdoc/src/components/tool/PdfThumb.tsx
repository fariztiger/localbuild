import { useEffect, useRef, useState } from 'react';
import { renderThumbnail, type PDFDocumentProxy, type Thumb } from '../../core/pdf-render';

interface Props {
  doc: PDFDocumentProxy;
  pageNumber: number;
  alt: string;
  box?: { w: number; h: number };
  rotation?: number;
  /** render width in CSS px (rendered at 2x) */
  renderWidth?: number;
}

/** Lazily rendered page thumbnail inside a fixed-size box (no layout shift). */
export function PdfThumb({ doc, pageNumber, alt, box = { w: 150, h: 190 }, rotation = 0, renderWidth = 200 }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  const [thumb, setThumb] = useState<Thumb | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setVisible(true);
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setVisible(true);
          io.disconnect();
        }
      },
      { rootMargin: '300px' },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!visible) return;
    let cancelled = false;
    let url: string | undefined;
    renderThumbnail(doc, pageNumber, renderWidth)
      .then((t) => {
        if (cancelled) return URL.revokeObjectURL(t.url);
        url = t.url;
        setThumb(t);
      })
      .catch(() => !cancelled && setFailed(true));
    return () => {
      cancelled = true;
      if (url) URL.revokeObjectURL(url);
    };
  }, [visible, doc, pageNumber, renderWidth]);

  let style: React.CSSProperties | undefined;
  if (thumb) {
    const turned = rotation % 180 !== 0;
    const s = turned ? Math.min(box.w / thumb.height, box.h / thumb.width) : Math.min(box.w / thumb.width, box.h / thumb.height);
    style = { width: thumb.width * s, height: thumb.height * s, transform: `rotate(${rotation}deg)`, transition: 'transform .2s' };
  }
  return (
    <div
      ref={ref}
      className="flex items-center justify-center overflow-hidden rounded bg-slate-100 dark:bg-slate-800"
      style={{ width: box.w, height: box.h }}
    >
      {thumb ? (
        <img src={thumb.url} alt={alt} style={style} className="bg-white shadow-sm" draggable={false} />
      ) : failed ? (
        <span className="text-xs text-slate-500">–</span>
      ) : (
        <span className="h-6 w-6 animate-pulse rounded-full bg-slate-300 dark:bg-slate-600" aria-hidden="true" />
      )}
    </div>
  );
}
