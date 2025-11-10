import { useCallback, useState } from "react";

// A generic type for the async function we might pass.
type ApiFunction<T, P extends any[]> = (...args: P) => Promise<T>;

interface UseApiReturn<T> {
  data: T | null;
  isLoading: boolean;
  error: string | null;
  execute: (...args: any[]) => Promise<T>;
}

/**
 * A custom hook to manage the state of an API call (loading, error, data).
 * @param apiFunc The function that performs the API call.
 */
export const useApi = <T, P extends any[]>(
  apiFunc: ApiFunction<T, P>
): UseApiReturn<T> => {
  const [data, setData] = useState<T | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const execute = useCallback(
    async (...args: P) => {
      setIsLoading(true);
      setError(null);
      try {
        const result = await apiFunc(...args);
        setData(result);
        return result; // Also return the result for immediate use if needed
      } catch (err) {
        setError((err as Error).message);
        // Re-throw the error if the caller needs to handle it as well
        throw err;
      } finally {
        setIsLoading(false);
      }
    },
    [apiFunc]
  );

  return { data, isLoading, error, execute };
};
