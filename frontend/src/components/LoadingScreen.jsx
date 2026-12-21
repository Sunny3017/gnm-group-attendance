const LoadingScreen = () => (
  <div className="flex min-h-screen flex-col items-center justify-center bg-white dark:bg-black">
    <div className="flex flex-col items-center gap-4">
      <div className="h-10 w-10 animate-spin rounded-full border-[3px] border-slate-200 border-t-primary-600 dark:border-slate-800" />
      <div className="text-sm font-medium text-slate-500 dark:text-slate-400">Loading…</div>
    </div>
  </div>
);

export default LoadingScreen;
