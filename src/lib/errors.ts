export function uiErrorMessage(error: unknown): string {
  const fallback = 'Something went wrong. Please try again.';
  let raw = fallback;
  if (error instanceof Error) raw = error.message;
  else if (error && typeof error === 'object' && 'message' in error) {
    raw = String((error as { message: unknown }).message);
  }

  if (/relation .* does not exist|could not find the table|schema cache/i.test(raw)) {
    return 'The cloud tables were not found. Run supabase/schema.sql in your Supabase project, then try again.';
  }
  if (/could not find the function|function .* does not exist/i.test(raw)) {
    return 'The class group functions were not found. Run supabase/schema.sql again, then try again.';
  }
  if (/Class code not found/i.test(raw)) {
    return 'No class group uses that code. Check the code and try again.';
  }
  if (/Class name is required/i.test(raw)) {
    return 'Enter a name for the class group.';
  }
  if (/Invalid login credentials/i.test(raw)) return 'The email or password is not correct.';
  if (/Email not confirmed/i.test(raw)) {
    return 'Check your email and confirm your address before signing in.';
  }
  if (/User already registered/i.test(raw)) {
    return 'An account already exists for this email. Sign in instead.';
  }
  if (/Password should be at least/i.test(raw)) {
    return 'Use a password with at least 6 characters.';
  }
  if (/Failed to fetch|NetworkError|fetch failed/i.test(raw)) {
    return 'Could not reach the server. Check your internet connection and try again.';
  }
  return raw || fallback;
}
