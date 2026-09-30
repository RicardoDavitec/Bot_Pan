type Listener = () => void;

const listeners = new Set<Listener>();

/** Avisa os layouts de abas que `role`/`contact` ou convites mudaram (ex.: convite aceito). */
export function notifyProfileChanged(): void {
  listeners.forEach((listener) => listener());
}

export function subscribeProfileChanged(listener: Listener): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}
