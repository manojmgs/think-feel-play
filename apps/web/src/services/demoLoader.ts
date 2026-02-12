export async function getDemoData(role: 'parent' | 'teacher' | 'kid' = 'kid') {
  // For now return a minimal local structure; this function makes it easy to swap
  // between local JSON or fetching from `/app-demo` in the future.
  // We'll keep it lightweight here — the real `/app-demo` page already exists.
  if (role === 'parent') {
    return (await import('@/data/demo/parentDemo.json')).default;
  }
  if (role === 'teacher') {
    return (await import('@/data/demo/teacherDemo.json')).default;
  }
  return (await import('@/data/demo/kidDemo.json')).default;
}
