'use client';
import { create } from 'zustand';
import { type CommandState, defaultCommand } from './command';

interface Store extends CommandState {
  set: <K extends keyof CommandState>(key: K, value: CommandState[K]) => void;
  preset: (values: Partial<CommandState>) => void;
  reset: () => void;
}

export const useCommand = create<Store>((set) => ({
  ...defaultCommand,
  set: (key, value) => set({ [key]: value } as Partial<Store>),
  preset: (values) => set({ ...defaultCommand, ...values }),
  reset: () => set(defaultCommand),
}));
