export default function LoadingSpinner({ full, size = 'md' }) {
  const s = size === 'lg' ? 'w-10 h-10' : size === 'sm' ? 'w-4 h-4' : 'w-6 h-6';
  if (full) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-950">
        <div className={`${s} border-4 border-primary-200 border-t-primary-600 rounded-full animate-spin`} />
      </div>
    );
  }
  return <div className={`${s} border-4 border-primary-200 border-t-primary-600 rounded-full animate-spin`} />;
}
