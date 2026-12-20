export function uiErrorMessage(error: unknown): string {
  const fallback = 'Something went wrong. Please try again.';
  let raw = fallback;
  if (error instanceof Error) raw = error.message;
  else if (error && typeof error === 'object' && 'message' in error) {
    raw = String((error as { message: unknown }).message);
  }

  if (/relation .* does not exist|could not find the table|schema cache|column .* does not exist/i.test(raw)) {
    return 'The cloud tables or columns were not found. Run supabase/schema.sql in your Supabase project, then try again.';
  }
  if (/could not find the function|function .* does not exist/i.test(raw)) {
    return 'The class group functions were not found. Run supabase/schema.sql again, then try again.';
  }
  if (/Class code not found/i.test(raw)) {
    return 'No class group uses that code. Check the code and try again.';
  }
  if (/banned/i.test(raw)) {
    return 'Your account is banned. You cannot post messages or create or join class groups.';
  }
  if (/Only an admin/i.test(raw)) {
    return 'Only a class admin can do that.';
  }
  if (/cannot ban your own/i.test(raw)) {
    return 'You cannot ban your own admin account.';
  }
  if (/bucket not found/i.test(raw)) {
    return 'The private study-books bucket was not found. Run supabase/schema.sql in your Supabase project, then try again.';
  }
  if (/exceeded the maximum allowed size|payload too large|file size limit|\b413\b/i.test(raw)) {
    return 'The PDF is too large. The upload limit is 50 MB per file.';
  }
  if (/mime type|invalid_mime_type/i.test(raw)) {
    return 'Only PDF files can be uploaded for study books.';
  }
  if (/row-level security/i.test(raw)) {
    return 'This action is not allowed for your account. Ask a class admin if you think this is wrong.';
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
