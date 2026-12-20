'use client';
import { FaPlane, FaSearch, FaTrain } from 'react-icons/fa';

export default function ActivityTimeline({ items, onItemClick }) {
  if (!items || items.length === 0) {
    return (
      <div className="text-center py-8 text-gray-500 dark:text-gray-400">
        No recent activity
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {items.slice(0, 5).map((item, index) => (
        <button 
          key={index} 
          onClick={() => onItemClick && onItemClick(item)}
          className="w-full text-left flex items-start gap-4 border-b border-white/10 pb-4 hover:bg-white/5 p-2 rounded-lg transition-colors cursor-pointer"
        >
          <div className="w-10 h-10 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-primary-400 shadow-md flex-shrink-0">
            {item.type === 'search' ? <FaSearch /> : <FaPlane />}
          </div>
          <div className="flex-1">
            <p className="font-medium text-white">{item.title}</p>
            <p className="text-sm text-gray-300">{item.description}</p>
            <p className="text-xs text-gray-400 mt-1">
              {new Date(item.createdAt).toLocaleString()}
            </p>
          </div>
        </button>
      ))}
    </div>
  );
}