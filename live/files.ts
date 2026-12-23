/** The sample project's files, turn by turn. The first text is from before the conversation. */
export const ROOT = 'C:\\projects\\fieldnotes';
export const LIST = 'src/components/ActivityList.tsx';
export const TEST = 'src/components/ActivityList.test.tsx';
export const LIB = 'src/lib/activity.ts';

const list = (empty: string) => `import { useActivity } from '../lib/activity';
import { ActivityRow } from './ActivityRow';
import { Skeleton } from './Skeleton';

interface Props {
  projectId: string;
}

/** Everything that happened in a project, newest first. */
export function ActivityList({ projectId }: Props) {
  const { items, loading } = useActivity(projectId);

  if (loading) return <Skeleton rows={4} />;
${empty}
  return (
    <ol className="activity">
      {items.map((item) => (
        <ActivityRow key={item.id} item={item} />
      ))}
    </ol>
  );
}
`;
const none = (text: string) => `
  if (items.length === 0) {
    return <p className="activity-empty">${text}</p>;
  }
`;
const test = (text: string) => `import { render, screen } from '@testing-library/react';
import { ActivityList } from './ActivityList';

test('says so when there is nothing yet', async () => {
  render(<ActivityList projectId="empty" />);
  expect(await screen.findByText('${text}')).toBeVisible();
});
`;
const lib = (every: string, items: string) => `import { useQuery } from './query';
import type { Activity } from './types';

/** How often the list asks for news while it is open. */
const REFRESH_MS = ${every};

export function useActivity(projectId: string) {
  const query = useQuery<Activity[]>(\`/projects/\${projectId}/activity\`, {
    refreshEvery: REFRESH_MS,
    keepPrevious: true,
  });

  return {
    items: ${items},
    loading: query.isLoading,
    error: query.error,
  };
}
`;

export const FIRST = 'Nothing here.';
export const BETTER = 'No activity yet. Runs and edits will show up here.';
type Texts = Record<string, string | null>;
export const BEFORE: Texts = { [LIST]: list(''), [TEST]: null, [LIB]: lib('30_000', 'query.data') };
export const AFTER_FIRST: Texts = { [LIST]: list(none(FIRST)), [TEST]: test(FIRST), [LIB]: lib('2_000', 'query.data ?? []') };
export const AFTER_SECOND: Texts = { ...AFTER_FIRST, [LIST]: list(none(BETTER)), [TEST]: test(BETTER) };
