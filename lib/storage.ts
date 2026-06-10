/**
 * Safely saves data to local storage, handling server-side rendering (SSR) environments.
 */
export function saveToStorage<T>(key: string, value: T): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch (error) {
    console.error(`Error saving to localStorage [key: ${key}]:`, error);
  }
}

/**
 * Safely retrieves data from local storage, returning a default value if not found or during SSR.
 */
export function getFromStorage<T>(key: string, defaultValue: T): T {
  if (typeof window === 'undefined') return defaultValue;
  try {
    const item = window.localStorage.getItem(key);
    return item ? (JSON.parse(item) as T) : defaultValue;
  } catch (error) {
    console.error(`Error reading from localStorage [key: ${key}]:`, error);
    return defaultValue;
  }
}
