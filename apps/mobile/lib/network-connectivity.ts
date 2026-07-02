import NetInfo, { type NetInfoState } from '@react-native-community/netinfo';

type DrainHandler = () => void | Promise<void>;

const drainHandlers = new Set<DrainHandler>();
let subscribed = false;

function isOnline(state: NetInfoState): boolean {
  return state.isConnected === true && state.isInternetReachable !== false;
}

function notifyDrains() {
  for (const handler of drainHandlers) {
    void Promise.resolve(handler()).catch(() => undefined);
  }
}

function ensureSubscription() {
  if (subscribed) return;
  subscribed = true;

  let wasOnline = false;

  NetInfo.fetch()
    .then((state) => {
      wasOnline = isOnline(state);
    })
    .catch(() => undefined);

  NetInfo.addEventListener((state) => {
    const online = isOnline(state);
    if (online && !wasOnline) {
      notifyDrains();
    }
    wasOnline = online;
  });
}

/** Registra callback para drenar filas offline quando a rede voltar. */
export function registerOfflineDrainHandler(handler: DrainHandler): () => void {
  ensureSubscription();
  drainHandlers.add(handler);
  return () => {
    drainHandlers.delete(handler);
  };
}
