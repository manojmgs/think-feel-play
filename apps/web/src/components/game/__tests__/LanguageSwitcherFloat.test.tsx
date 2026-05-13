// @vitest-environment jsdom

import * as React from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';

const setLanguageMock = vi.fn();

vi.mock('@/contexts/LanguageContext', () => ({
  useLanguage: () => ({
    language: 'en',
    setLanguage: setLanguageMock,
    t: (key: string) => (key === 'common.changeLanguage' ? 'Change language' : key),
  }),
}));

vi.mock('@/components/ui/dropdown-menu', () => {
  const DropdownMenu = ({ children }: { children: React.ReactNode }) => <>{children}</>;

  const DropdownMenuTrigger = React.forwardRef<HTMLButtonElement, {
    asChild?: boolean;
    children: React.ReactElement;
  }>(function DropdownMenuTrigger({ children }, ref) {
    const child = React.Children.only(
      children,
    ) as React.ReactElement<{
      onClick?: (event: React.MouseEvent) => void;
    } & React.RefAttributes<HTMLButtonElement>>;

    return React.cloneElement(child, {
      ref: ref as React.Ref<HTMLButtonElement>,
    });
  });

  const DropdownMenuContent = ({ children }: { children: React.ReactNode }) => <div role="menu">{children}</div>;

  const DropdownMenuItem = React.forwardRef<HTMLButtonElement, React.ButtonHTMLAttributes<HTMLButtonElement>>(
    function DropdownMenuItem({ children, onClick, className }, ref) {
      return (
        <button ref={ref} role="menuitem" className={className} onClick={onClick} type="button">
          {children}
        </button>
      );
    },
  );

  const DropdownMenuShortcut = ({ children }: { children: React.ReactNode }) => <span>{children}</span>;
  const DropdownMenuSeparator = () => <hr />;

  return {
    DropdownMenu,
    DropdownMenuTrigger,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuShortcut,
    DropdownMenuSeparator,
  };
});

import { LanguageSwitcherFloat } from '../LanguageSwitcherFloat';

describe('LanguageSwitcherFloat', () => {
  beforeEach(() => {
    setLanguageMock.mockClear();
  });

  it('does not warn about refs and allows changing the language from the floating menu', async () => {
    const consoleErrorSpy = vi.spyOn(console, 'error');
    consoleErrorSpy.mockImplementation(() => undefined);

    render(<LanguageSwitcherFloat />);

    expect(
      consoleErrorSpy.mock.calls.some((call) =>
        call.map((part) => String(part)).join(' ').includes('Function components cannot be given refs'),
      ),
    ).toBe(false);


    const spanishOption = await screen.findByRole('menuitem', { name: /español/i });
    fireEvent.click(spanishOption);

    await waitFor(() => {
      expect(setLanguageMock).toHaveBeenCalledWith('es');
    });


    consoleErrorSpy.mockRestore();
  });
});

