import React, { useState } from 'react';
import { useAuth } from '@/contexts/useAuth';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { User, LogOut, Settings, Crown, Shield } from 'lucide-react';
import { AuthModal } from './AuthModal';

interface UserMenuProps {
  className?: string;
}

export const UserMenu: React.FC<UserMenuProps> = ({ className }) => {
  const { user, isAuthenticated, logout, supabaseUser } = useAuth();
  const [showAuthModal, setShowAuthModal] = useState(false);

  const getInitials = (name: string | null | undefined) => {
    if (!name) return 'U';
    return name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  const getRoleBadge = () => {
    switch (user.role) {
      case 'premiumPlayer':
        return <Crown className="w-3 h-3 text-yellow-500" />;
      case 'admin':
      case 'teacherAdmin':
      case 'parentAdmin':
      case 'collegeAdmin':
        return <Shield className="w-3 h-3 text-blue-500" />;
      default:
        return null;
    }
  };

  if (user.role === 'anonymous' && !isAuthenticated) {
    return (
      <>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => setShowAuthModal(true)}
          className={`${className} text-sm`}
          title="Parent/Teacher Dashboard - Sign in to track progress and access reports"
        >
          <User className="w-4 h-4 mr-1" />
          <span className="hidden sm:inline">For Parents</span>
          <span className="sm:hidden">👨‍👩‍👧</span>
        </Button>
        <AuthModal
          isOpen={showAuthModal}
          onClose={() => setShowAuthModal(false)}
        />
      </>
    );
  }

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" className={`relative h-10 w-10 rounded-full ${className}`}>
            <Avatar className="h-10 w-10">
              <AvatarImage
                src={user.photoURL || supabaseUser?.user_metadata?.['avatar_url'] || undefined}
                alt={user.displayName || 'User'}
              />
              <AvatarFallback className="bg-primary text-primary-foreground">
                {getInitials(user.displayName || user.emailOrPhone)}
              </AvatarFallback>
            </Avatar>
            {getRoleBadge() && (
              <span className="absolute -bottom-1 -right-1 bg-background rounded-full p-0.5">
                {getRoleBadge()}
              </span>
            )}
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent className="w-56" align="end" forceMount>
          <DropdownMenuLabel className="font-normal">
            <div className="flex flex-col space-y-1">
              <p className="text-sm font-medium leading-none">
                {user.displayName || 'Player'}
              </p>
              <p className="text-xs leading-none text-muted-foreground">
                {user.emailOrPhone || 'No email'}
              </p>
              <div className="flex items-center gap-1 mt-1">
                <span className="text-xs text-muted-foreground capitalize">
                  {user.role.replace(/([A-Z])/g, ' $1').trim()}
                </span>
                {user.subscriptionStatus === 'active' && (
                  <span className="text-xs bg-green-100 text-green-700 px-1.5 py-0.5 rounded">
                    Premium
                  </span>
                )}
              </div>
            </div>
          </DropdownMenuLabel>
          <DropdownMenuSeparator />
          <DropdownMenuItem>
            <User className="mr-2 h-4 w-4" />
            <span>Profile</span>
          </DropdownMenuItem>
          <DropdownMenuItem>
            <Settings className="mr-2 h-4 w-4" />
            <span>Settings</span>
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem onClick={logout} className="text-red-600">
            <LogOut className="mr-2 h-4 w-4" />
            <span>Log out</span>
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <AuthModal
        isOpen={showAuthModal}
        onClose={() => setShowAuthModal(false)}
      />
    </>
  );
};

export default UserMenu;

