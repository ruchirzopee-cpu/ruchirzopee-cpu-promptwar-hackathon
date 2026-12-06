import type { ReactNode } from 'react';

interface SafeExternalLinkProps {
  href: string;
  className?: string;
  dir?: 'ltr' | 'auto';
  children: ReactNode;
}

export function isSafeHttpUrl(url: string): boolean {
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export default function SafeExternalLink({
  href,
  className = '',
  dir = 'ltr',
  children,
}: SafeExternalLinkProps) {
  if (!isSafeHttpUrl(href)) {
    return <span className={className}>{children}</span>;
  }

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      dir={dir}
      className={className}
    >
      {children}
    </a>
  );
}
