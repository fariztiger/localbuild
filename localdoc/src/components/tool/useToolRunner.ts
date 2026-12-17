import { useCallback, useEffect, useRef, useState } from 'react';
import { ToolError, normalizeError } from '../../core/errors';
import type { Job } from '../../core/job';

export interface OutFile {
  name: string;
  blob: Blob;
}
export interface ToolResult {
  files: OutFile[];
  /** total input size, enables the before/after comparison */
  inputBytes?: number;
}

export type RunnerState =
  | { status: 'idle' }
  | { status: 'running'; progress: number }
  | { status: 'done'; result: ToolResult }
  | { status: 'error'; error: ToolError };

export interface ToolRunner {
  state: RunnerState;
  run: (start: (onProgress: (p: number) => void) => Job<ToolResult>) => Promise<void>;
  cancel: () => void;
  reset: () => void;
}

export function useToolRunner(): ToolRunner {
  const [state, setState] = useState<RunnerState>({ status: 'idle' });
  const jobRef = useRef<Job<ToolResult> | null>(null);

  const run = useCallback<ToolRunner['run']>(async (start) => {
    setState({ status: 'running', progress: 0 });
    let job: Job<ToolResult> | null = null;
    try {
      job = start((p) => setState((s) => (s.status === 'running' ? { status: 'running', progress: p } : s)));
      jobRef.current = job;
      const result = await job.promise;
      setState({ status: 'done', result });
    } catch (e) {
      const err = normalizeError(e);
      setState(err.code === 'cancelled' ? { status: 'idle' } : { status: 'error', error: err });
    } finally {
      if (jobRef.current === job) jobRef.current = null;
    }
  }, []);

  const cancel = useCallback(() => jobRef.current?.cancel(), []);
  const reset = useCallback(() => setState({ status: 'idle' }), []);
  useEffect(() => () => jobRef.current?.cancel(), []);
  return { state, run, cancel, reset };
}
