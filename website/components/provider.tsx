'use client';
import SearchDialog from '@/components/search';
import { RootProvider } from 'fumadocs-ui/provider/next';
import { type ReactNode } from 'react';
import { Toaster } from './ui/toaster';
import { TooltipProvider } from './ui/tooltip';

export function Provider({ children }: { children: ReactNode }) {
  return (
    <RootProvider search={{ SearchDialog }} theme={{ defaultTheme: 'dark' }}>
      <TooltipProvider>
        {children}
        <Toaster />
      </TooltipProvider>
    </RootProvider>
  );
}
