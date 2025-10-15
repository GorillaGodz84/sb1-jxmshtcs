import { useState, useCallback } from 'react';

export interface LoadingState {
  isLoading: boolean;
  error: string | null;
  success: boolean;
}

export function useLoadingState() {
  const [state, setState] = useState<LoadingState>({
    isLoading: false,
    error: null,
    success: false
  });

  const startLoading = useCallback(() => {
    setState({ isLoading: true, error: null, success: false });
  }, []);

  const setSuccess = useCallback(() => {
    setState({ isLoading: false, error: null, success: true });
    setTimeout(() => {
      setState(prev => ({ ...prev, success: false }));
    }, 3000);
  }, []);

  const setError = useCallback((error: string) => {
    setState({ isLoading: false, error, success: false });
    setTimeout(() => {
      setState(prev => ({ ...prev, error: null }));
    }, 5000);
  }, []);

  const reset = useCallback(() => {
    setState({ isLoading: false, error: null, success: false });
  }, []);

  return {
    ...state,
    startLoading,
    setSuccess,
    setError,
    reset
  };
}
