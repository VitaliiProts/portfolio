import { SiteShell } from '@/components/SiteShell';
import { rootMetadata, rootViewport } from '@/lib/rootMetadata';
import '../fonts.css';
import '../globals.css';

/** Кореневий layout української версії; спільний каркас — у SiteShell. */
export const metadata = rootMetadata('uk');

export const viewport = rootViewport;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <SiteShell lang="uk">{children}</SiteShell>;
}
