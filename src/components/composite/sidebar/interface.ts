import { ReactNode } from 'react';

export interface sidebarItemProps {
  onClick?: () => void;
  text: string;
  href: string;
  logo: ReactNode;
  badge?: number;
};

export interface HeaderProps {
  alt: string;
}