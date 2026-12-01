type Listener = () => void;
type TipListener = (id: number | null) => void;

const dropdowns = new Set<Listener>();
const tipWatchers = new Set<TipListener>();
let activeTip: number | null = null;
let nextTip = 0;

export function nextTipId(): number {
  nextTip += 1;
  return nextTip;
}

export function subscribeDismiss(listener: Listener): () => void {
  dropdowns.add(listener);
  return () => {
    dropdowns.delete(listener);
  };
}

export function subscribeTip(listener: TipListener): () => void {
  tipWatchers.add(listener);
  return () => {
    tipWatchers.delete(listener);
  };
}

export function openTip(id: number): void {
  dropdowns.forEach(listener => listener());
  activeTip = id;
  tipWatchers.forEach(listener => listener(activeTip));
}

export function closeTip(id: number): void {
  if (activeTip !== id) {
    return;
  }
  activeTip = null;
  tipWatchers.forEach(listener => listener(null));
}

export function dismissOverlays(): void {
  dropdowns.forEach(listener => listener());
  activeTip = null;
  tipWatchers.forEach(listener => listener(null));
}
