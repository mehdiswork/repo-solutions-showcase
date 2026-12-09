/** Layout policy shared by every mobile role (not tied to a device model). */
export function screenChrome(segments: readonly string[]) {
  const group = segments.find((part) => part.startsWith('('));
  const page = segments[segments.length - 1];
  const darkHeader = group === '(spotter)'
    ? ['home', 'cases', 'expenses', 'salary'].includes(page)
    : group === '(tabs)'
      ? ['home', 'task', 'menu'].includes(page)
      : group === '(locksmith)'
        ? page === 'profile'
        : ['login', 'signup', 'forgot-password', 'reset-password', 'confirm-reset',
          'addUser', 'memberInfo', 'stats', 'editProfile',
          'newCase', 'repoForm', 'history', 'chatScreen', 'getHelp', 'driverEarnings'].includes(page);
  return { style: darkHeader ? 'light' as const : 'dark' as const,
    backgroundColor: darkHeader ? '#014262' : '#FFFFFF' };
}

export function mobileTabMetrics(bottomInset: number, fontScale = 1) {
  const labelScale = Math.min(Math.max(fontScale, 1), 1.3);
  const paddingBottom = Math.max(bottomInset, 8);
  return { height: 56 + paddingBottom + Math.ceil((labelScale - 1) * 14),
    paddingTop: 6, paddingBottom };
}

export function documentFrameSize(width: number, height: number) {
  // Leave room for the header, hint and shutter even on a short display.
  const frameWidth = Math.max(0, Math.min(width * 0.84, (height - 240) / 1.414, 480));
  return { width: frameWidth, height: frameWidth * 1.414 };
}
