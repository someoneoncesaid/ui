// Learn how to customize the theme: https://rspress.rs/guide/basic/custom-theme
import './index.css';
import {
  Layout as OriginalLayout,
  type LayoutProps,
} from '@rspress/core/theme-original';
import { DemoPreviewProvider } from './demo-preview-provider';

export * from '@rspress/core/theme-original';

/**
 * Rspress-only demo tooling: demo cards get a source tab and a standalone
 * preview link. Dumi keeps its own demo previewer and never sees this.
 */
export function Layout(props: LayoutProps) {
  return (
    <DemoPreviewProvider>
      <OriginalLayout {...props} />
    </DemoPreviewProvider>
  );
}
