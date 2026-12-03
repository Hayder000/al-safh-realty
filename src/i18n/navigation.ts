import { createElement, type ComponentProps } from 'react';
import { createNavigation } from 'next-intl/navigation';
import { routing } from './routing';

const navigation = createNavigation(routing);
const BaseLink = navigation.Link;

export function Link({ prefetch = false, ...props }: ComponentProps<typeof BaseLink>) {
  return createElement(BaseLink, { prefetch, ...props });
}

export const { redirect, usePathname, useRouter, getPathname } = navigation;
