import { LIB, LIST } from './files';
import type { Step } from './play';
import type { Start } from './server';

export type SceneName = 'review' | 'revert' | 'history';

export const SCENES: Record<SceneName, { start: Start; steps: Step[] }> = {
  review: {
    start: { turns: 1, tab: 'review', file: LIST },
    steps: [
      {
        say: 'Select a line to comment on it.',
        run: async ({ find, wait, press, type }) => {
          const line = await find('[data-gutter][data-side="new"][data-line="16"]');
          await wait(1400);
          await press(line);
          await type(await find('[data-composer] textarea'), 'Say what will appear here, not only that it is empty.');
          await wait(400);
          await press(await find('[data-composer] button', 'Add comment'));
          await wait(700);
        },
      },
      {
        say: 'Send your comments, and the agent works through them.',
        run: async ({ find, wait, press }) => {
          await press(await find('footer button', 'Request changes'));
          await find('button[data-comment]');
          await wait(1400);
        },
      },
      {
        say: 'It answers beside your comment, and names the lines it changed.',
        run: async ({ find, wait, press }) => {
          // The lines changed, so the comment is folded to one line until it is opened.
          await press(await find('button[data-comment]'));
          await wait(2400);
          await press(await find('[data-reply="agent"] button', 'Line 16'));
          await wait(2600);
        },
      },
      {
        say: 'Only you can resolve a comment.',
        run: async ({ find, wait, press }) => {
          await press(await find('[data-comment] button', 'Resolve'));
          await wait(1600);
        },
      },
    ],
  },
  revert: {
    start: { turns: 2, tab: 'review', file: LIB },
    steps: [
      {
        say: 'The agent also made the list refresh every 2 seconds. Nobody asked for that.',
        run: async ({ find, wait, point }) => {
          const line = await find('[data-line="5"][data-side="new"]');
          await wait(1800);
          await point(line);
          await wait(900);
        },
      },
      {
        say: 'Taverly shows what will change before it changes anything.',
        run: async ({ find, wait, press }) => {
          await press(await find('.diff-act button', 'Revert'));
          await find('[data-confirm]');
          await wait(2600);
        },
      },
      {
        say: 'Only that change is taken back. The rest of the file stays.',
        run: async ({ find, wait, press }) => {
          await press(await find('[data-confirm]'));
          await find('footer button', 'Undo');
          await wait(3000);
        },
      },
      {
        say: 'Changed your mind? Undo puts it back.',
        run: async ({ find, wait, press }) => {
          await press(await find('footer button', 'Undo'));
          await wait(1800);
        },
      },
    ],
  },
  history: {
    start: { turns: 2, tab: 'git' },
    steps: [
      {
        say: 'Every branch, merge and worktree of the project, in one graph.',
        run: async ({ find, wait }) => {
          await find('[aria-label="Commits"] [data-at="1"]');
          await wait(3200);
        },
      },
      {
        say: 'Open a commit to see its message and files.',
        run: async ({ find, wait, press }) => {
          await press(await find('[aria-label="Commits"] [data-at="1"]'));
          await find(`[aria-label="Changed files"] button`);
          await wait(1800);
        },
      },
      {
        say: 'Then open a file to see what changed in it.',
        run: async ({ find, wait, press }) => {
          await press(await find('[aria-label="Changed files"] button'));
          await wait(3000);
        },
      },
      {
        say: 'Search looks through the whole history.',
        run: async ({ find, wait, press, type }) => {
          await press(await find('[aria-label="Commit"] button', 'History'));
          const field = await find('[aria-label="Search commits"]');
          await press(field);
          await type(field, 'offline');
          await wait(2000);
        },
      },
    ],
  },
};
