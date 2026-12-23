import { createRoot } from 'react-dom/client';
import { App } from '@app/App';
import { PullRequestsProvider } from '@app/lib/pullRequests';
import { StoreProvider } from '@app/lib/store';
import { WorkspaceInspectorProvider } from '@app/lib/workspaceInspector';
import { WorkspaceTabsProvider } from '@app/lib/workspaceTabs';
import '@app/index.css';

/** As in the app's own main.tsx, without its performance probes. */
export function mount() {
  createRoot(document.getElementById('root')!).render(
    <StoreProvider>
      <WorkspaceInspectorProvider>
        <WorkspaceTabsProvider>
          <PullRequestsProvider>
            <App />
          </PullRequestsProvider>
        </WorkspaceTabsProvider>
      </WorkspaceInspectorProvider>
    </StoreProvider>,
  );
}
