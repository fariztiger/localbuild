import { useRef, useState, type DragEvent } from 'react';

/** HTML5 drag-and-drop reordering. Touch users get the arrow buttons as an equivalent. */
export function useReorder(onMove: (from: number, to: number) => void) {
  const from = useRef<number | null>(null);
  const [over, setOver] = useState<number | null>(null);
  const end = () => {
    from.current = null;
    setOver(null);
  };
  return {
    over,
    itemProps: (i: number) => ({
      draggable: true,
      onDragStart: (e: DragEvent) => {
        from.current = i;
        e.dataTransfer.effectAllowed = 'move';
        e.dataTransfer.setData('text/plain', String(i));
      },
      onDragOver: (e: DragEvent) => {
        if (from.current === null) return; // ignore file drags
        e.preventDefault();
        setOver(i);
      },
      onDrop: (e: DragEvent) => {
        if (from.current === null) return;
        e.preventDefault();
        e.stopPropagation();
        if (from.current !== i) onMove(from.current, i);
        end();
      },
      onDragEnd: end,
    }),
  };
}
