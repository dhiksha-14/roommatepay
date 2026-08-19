export default function EmptyState({ icon: Icon, title, description, action }) {
  return (
    <div className="card flex flex-col items-center justify-center py-10 text-center space-y-3">
      {Icon && <div className="w-12 h-12 rounded-full bg-gray-100 dark:bg-gray-800 flex items-center justify-center"><Icon className="w-6 h-6 text-gray-400" /></div>}
      <p className="font-semibold text-gray-700 dark:text-gray-200">{title}</p>
      {description && <p className="text-sm text-gray-400 max-w-xs">{description}</p>}
      {action && <div className="pt-1">{action}</div>}
    </div>
  );
}
