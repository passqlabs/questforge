import { useEffect, useReducer, useState, type Dispatch } from 'react';
import { appReducer, initialUiState, type AppUiState, type AppAction } from './appReducer';
import type { Repository } from '../storage';

/** Owns the app state: boots from the repository, then autosaves every ready-state change. */
export function useAppState(repo: Repository): {
  state: AppUiState;
  dispatch: Dispatch<AppAction>;
  booted: boolean;
} {
  const [state, dispatch] = useReducer(appReducer, undefined, initialUiState);
  const [booted, setBooted] = useState(false);

  useEffect(() => {
    let cancelled = false;
    void repo.load().then((loaded) => {
      if (cancelled) return;
      if (loaded) dispatch({ type: 'HYDRATE', app: loaded });
      setBooted(true);
    });
    return () => { cancelled = true; };
  }, [repo]);

  useEffect(() => {
    if (!booted || state.phase !== 'ready') return;
    void repo.save(state.app);
  }, [booted, repo, state.phase, state.app]);

  return { state, dispatch, booted };
}
