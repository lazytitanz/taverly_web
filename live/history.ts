import type { GraphCommit, GraphHead } from '@taverly/shared';
import { AFTER_FIRST, AFTER_SECOND, BEFORE, LIB, LIST, TEST } from './files';

/** Hash, parents, subject, author, minutes ago. */
const COMMITS: [string, string, string, string, number][] = [
  ['b71e0c4', '4a90d12', 'Keep the project picker open on error', 'Priya Nair', 12],
  ['c0ffee1', 'c84d7f0', 'Say what will appear in an empty activity list', 'You', 21],
  ['4a90d12', '9c1f7ae', "Explain why a folder can't be opened", 'Priya Nair', 48],
  ['c84d7f0', '9c1f7ae', 'Give the activity list an empty state', 'You', 64],
  ['e2d8f05', '77b3c91', 'Sync notes without waiting for uploads', 'Sam Ortiz', 120],
  ['77b3c91', '9c1f7ae d05a6e2', 'Merge pull request #41 from fix/sync-retries', 'Sam Ortiz', 125],
  ['d05a6e2', '9c1f7ae', 'Retry a sync after reconnecting', 'Sam Ortiz', 190],
  ['9c1f7ae', '51be903 a6613fd 0e97cb5', 'Merge search and export for 0.9', 'You', 1500],
  ['a6613fd', '2d70e4b', 'Search inside attachments', 'Mina Cho', 1600],
  ['2d70e4b', '51be903', 'Rank results by last edit', 'Mina Cho', 2900],
  ['0e97cb5', '51be903', 'Export a notebook as Markdown', 'Priya Nair', 3000],
  ['51be903', '8bb0f36', 'Check a file before importing it', 'You', 4400],
  ['8bb0f36', '6c2fa47 f19d3e8', "Merge branch 'offline'", 'You', 4500],
  ['f19d3e8', 'bd4170a', 'Queue edits made offline', 'Mina Cho', 5900],
  ['bd4170a', '6c2fa47', 'Store drafts on the device', 'Mina Cho', 7300],
  ['6c2fa47', '19e5d0b', 'Pin a note to the top', 'Priya Nair', 8700],
  ['19e5d0b', '70ac2f4', 'Name a notebook after its first note', 'Priya Nair', 11000],
  ['70ac2f4', 'a3d91e6', 'Find notes by any part of the title', 'You', 12000],
  ['a3d91e6', '5ef0b83', 'Open links beside the note', 'Sam Ortiz', 13500],
  ['5ef0b83', '', 'Keep a draft when switching notebooks', 'Mina Cho', 15000],
];
const full = (id: string) => id.padEnd(40, '0');
const ago = (minutes: number) => new Date(Date.now() - minutes * 60_000).toISOString();
export const BRANCH = 'feat/empty-activity';
export const HEAD = full('c0ffee1');

export const commits: GraphCommit[] = COMMITS.map(([id, parents, subject, authorName, at]) => ({
  hash: full(id), parents: parents.split(' ').filter(Boolean).map(full), subject, authorName, authoredAt: ago(at),
}));
const label = (kind: 'branch' | 'remote' | 'tag', name: string, id: string, more = {}) => ({
  id: `refs/${{ branch: 'heads', remote: 'remotes', tag: 'tags' }[kind]}/${name}`, kind, name, hash: full(id), committedAt: ago(300), ...more,
});
export const head = {
  view: 'v1', filter: 'all', head: HEAD, branch: BRANCH, startsAtHead: true,
  labels: [
    label('branch', BRANCH, 'c0ffee1', { current: true }), label('branch', 'main', '9c1f7ae'), label('branch', 'agent/project-picker', 'b71e0c4', { folder: 'project-picker' }),
    label('remote', 'origin/main', 'e2d8f05'), label('tag', 'v0.9.0', '9c1f7ae'), label('tag', 'v0.8.2', '70ac2f4'),
  ],
  upstream: 'origin/main', outgoing: ['c0ffee1', 'c84d7f0'].map(full), incoming: ['e2d8f05', '77b3c91', 'd05a6e2'].map(full), manyOutgoing: false, manyIncoming: false,
  unpublished: ['c0ffee1', 'c84d7f0'].map(full), manyUnpublished: false, hasRemote: true, remoteReadAt: ago(130), shallow: [], host: null, repoFullName: null, pullRequests: [],
} as GraphHead;

/** What the two newest commits on the branch hold. Older ones show the same small change. */
const pair = (hash: string) => (hash === full('c0ffee1') ? [AFTER_FIRST, AFTER_SECOND] : [BEFORE, AFTER_FIRST]);
export const commitFile = (hash: string, path: string) => {
  const [old, next] = pair(hash);
  return { kind: 'text', old: old[path] ?? null, new: next[path] ?? null, oldSize: old[path]?.length ?? null, newSize: next[path]?.length ?? null };
};
const ref = (hash: string) => {
  const { subject, authoredAt } = commits.find((item) => item.hash === hash)!;
  return { hash, subject, authoredAt };
};
export const compare = (from: string, to: string) => ({ from: ref(from), to: ref(to), relation: 'separate', files: filesOf(to), totalFiles: filesOf(to).length, withheld: 0, elsewhere: 0 });
function filesOf(hash: string) {
  if (hash === full('c0ffee1')) return [
    { path: LIST, status: 'modified', additions: 1, deletions: 1, binary: false },
    { path: TEST, status: 'modified', additions: 1, deletions: 1, binary: false },
  ];
  return [
    { path: LIST, status: 'modified', additions: 4, deletions: 0, binary: false },
    { path: TEST, status: 'added', additions: 7, deletions: 0, binary: false },
    { path: LIB, status: 'modified', additions: 2, deletions: 2, binary: false },
  ];
}
export const commitDetail = (hash: string, parent: string | null) => {
  const commit = commits.find((item) => item.hash === hash)!;
  return {
    ...commit, unpushed: head.unpublished.includes(hash), body: hash === HEAD ? '"Nothing here" read like an error. The list now says what it is for.' : '',
    committerName: commit.authorName, committedAt: commit.authoredAt, parents: commit.parents.map(ref), comparedWith: parent ?? commit.parents[0] ?? null, boundary: false,
    files: filesOf(hash), totalFiles: filesOf(hash).length, withheld: 0, elsewhere: 0, pullRequests: [], pullRequestsReadAt: ago(5),
  };
};
