/** Runtime bindings used by the multiplayer quiz Worker. */
export interface Env {
  QUIZ: DurableObjectNamespace;
  ASSETS: Fetcher;
}
