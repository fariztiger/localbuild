import { useState } from "react";
import info from "./zipinfo.json";

const mb = (n: number) => (n / 1024 / 1024).toFixed(2) + " MB";

export default function App() {
  const [busy, setBusy] = useState(false);

  // Fallback: the ZIP is also embedded in this page (base64), so the download works even if only index.html is served.
  const downloadEmbedded = async () => {
    setBusy(true);
    try {
      const b64 = (document.getElementById("zipdata")?.textContent ?? "").trim();
      const bin = atob(b64);
      const bytes = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
      const url = URL.createObjectURL(new Blob([bytes], { type: "application/zip" }));
      const a = document.createElement("a");
      a.href = url;
      a.download = info.name;
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 60000);
    } finally {
      setBusy(false);
    }
  };

  return (
    <main className="mx-auto max-w-3xl p-6 sm:p-10 text-slate-800">
      <h1 className="text-3xl font-bold">LocalDoc — Phase 1 deliverable</h1>
      <p className="mt-2 text-slate-600">
        Private, 100% client-side PDF tools (Merge, Split, Compress, Organize, JPG→PDF, PDF→JPG) · EN + BM · offline PWA.
      </p>

      <div className="mt-6 rounded-xl border border-indigo-200 bg-indigo-50 p-5">
        <p className="font-semibold">{info.name} · {mb(info.bytes)}</p>
        <p className="mt-1 break-all font-mono text-xs text-slate-600">SHA-256: {info.sha256}</p>
        <div className="mt-4 flex flex-wrap gap-3">
          <a href="./localdoc-phase1.zip" download className="rounded-lg bg-indigo-600 px-5 py-2.5 font-semibold text-white hover:bg-indigo-700">
            Download ZIP
          </a>
          <button onClick={downloadEmbedded} disabled={busy} className="rounded-lg border border-indigo-300 bg-white px-5 py-2.5 font-semibold text-indigo-800 disabled:opacity-50">
            {busy ? "Preparing…" : "Download (embedded fallback)"}
          </button>
        </div>
        <p className="mt-3 text-sm text-slate-600">
          Use the second button if the first returns 404 (some previews serve only index.html). Both give the identical file — compare the SHA-256 above.
        </p>
      </div>

      <h2 className="mt-8 text-xl font-semibold">Verified before delivery</h2>
      <ul className="mt-2 list-disc space-y-1 pl-6 text-sm">
        <li>Clean extract → <code>npm ci</code> → <code>npm run build</code> (18 pages) → <code>npm test</code> (60/60) → typecheck: OK</li>
        <li>Playwright E2E on the production build: 18/18 (Chromium desktop + Pixel 5 emulation, incl. offline via service worker)</li>
        <li>Not verified: Lighthouse scores, real iOS/Android devices, WebKit/Firefox — see README “Known limitations”</li>
      </ul>

      <h2 className="mt-8 text-xl font-semibold">ZIP contents</h2>
      <pre className="mt-2 max-h-96 overflow-auto rounded-lg bg-slate-900 p-4 text-xs leading-relaxed text-slate-100">{info.tree.join("\n")}</pre>
    </main>
  );
}
