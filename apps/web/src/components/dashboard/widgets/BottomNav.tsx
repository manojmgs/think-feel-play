import { Home, PieChart, Users, Settings } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useNavigate, useLocation } from 'react-router-dom';

interface BottomNavProps {
  onScrollToTop?: () => void;
}

export function BottomNav({ onScrollToTop }: BottomNavProps) {
  const navigate = useNavigate();
  const location = useLocation();

  const navItems = [
    { icon: Home, label: 'Home', path: '/', onClick: () => navigate('/') },
    { icon: PieChart, label: 'Progress', path: '/parent', isActive: location.pathname === '/parent' },
    { icon: Users, label: 'Children', path: '#children', onClick: onScrollToTop }, // Scroll to top to see bubbles
    { icon: Settings, label: 'Settings', path: '/parent/settings' }, // Placeholder path
  ];

  return (
    <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-slate-200 py-2 px-4 pb-safe z-30 shadow-[0_-2px_10px_rgba(0,0,0,0.05)]">
      <div className="flex justify-around items-center max-w-md mx-auto">
        {navItems.map((item) => (
          <button
            key={item.label}
            onClick={item.onClick || (() => navigate(item.path))}
            className={cn(
              "flex flex-col items-center gap-1 p-2 rounded-lg transition-colors active:scale-95",
              item.isActive ? "text-primary" : "text-slate-400 hover:text-slate-600"
            )}
          >
            <item.icon className={cn("w-6 h-6", item.isActive && "fill-current")} />
            <span className="text-[10px] font-medium">{item.label}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
