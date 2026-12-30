/** The backend's own message when there is one, otherwise a sentence that fits */
export function errorText(err: any, fallback: string): string {
  if (err?.status === 0) return 'Cannot reach the shop server. Check that the backend is running and try again.';
  return err?.error?.message || fallback;
}
