import { SiteShell } from '@/components/SiteShell';
import { rootMetadata, rootViewport } from '@/lib/rootMetadata';
import '../fonts.css';
import '../globals.css';

/** Кореневий layout російської версії; спільний каркас — у SiteShell. */
export const metadata = rootMetadata('ru');

export const viewport = rootViewport;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <SiteShell lang="ru">{children}</SiteShell>;
}
