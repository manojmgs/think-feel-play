/**
 * Port: Connectivity — reactive network + service reachability detection.
 *
 * The sync engine uses this to decide which backend path is available
 * (API, Firestore, both, or neither).
 *
 * Concrete adapter: ConnectivityAdapter (apps/web/src/infra/offline/)
 */

export interface ConnectivityStatus {
  online: boolean;
  firestoreAvailable: boolean;
  apiAvailable: boolean;
}

export type ConnectivityListener = (status: ConnectivityStatus) => void;

export interface IConnectivityPort {
  /** Synchronous: is the browser online (navigator.onLine)? */
  isOnline(): boolean;

  /** Async probe: can we reach Firestore? */
  isFirestoreAvailable(): Promise<boolean>;

  /** Async probe: can we reach the API server? */
  isApiAvailable(): Promise<boolean>;

  /** Get current status (non-blocking, uses cached probes). */
  getStatus(): ConnectivityStatus;

  /** Subscribe to status changes. Returns unsubscribe function. */
  onStatusChange(listener: ConnectivityListener): () => void;

  /** Force a fresh probe of all endpoints. */
  refresh(): Promise<ConnectivityStatus>;

  /** Tear down listeners. */
  destroy(): void;
}

