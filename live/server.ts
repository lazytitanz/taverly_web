import type {
  Message, MessagePart, ReviewCommentRequest, ReviewDiscussion, ReviewComment, ReviewFile, ReviewSent, RevertPlanFile, RevertPreview, RevertRecord, RevertRequest, ServerWsEvent,
  Thread, ThreadReviewResponse, TurnRecord,
} from '@taverly/shared';
import { AFTER_FIRST, AFTER_SECOND, BEFORE, BETTER, LIB, LIST, ROOT, TEST } from './files';
import * as git from './history';
import { hands } from './sandbox';

/**
 * Answers for Taverly's server: comments, replies, reverts and undoing them work on the sample files, and sending a
 * review gets an answer from a scripted agent. Everything is forgotten when the frame closes.
 */
export interface Start {
  /** How many turns have already run. */
  turns: 1 | 2;
  tab: 'review' | 'git';
  file?: string;
}

const PROJECT = 'fieldnotes';
const THREAD = 'empty-activity';
const ago = (minutes: number) => new Date(Date.now() - minutes * 60_000).toISOString();
const now = () => new Date().toISOString();
const later = (ms: number) => new Promise((done) => setTimeout(done, ms));
const reply = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status });
const notHere = () => reply({ error: "That isn't part of this demonstration." }, 404);
const name = (text: string | null) => (text === null ? null : `h${[...text].reduce((sum, char) => (sum * 31 + char.charCodeAt(0)) >>> 0, 7).toString(36)}`);

let send: (event: ServerWsEvent) => void = () => {};

export function startServer(start: Start) {
  const snapshots = [BEFORE, AFTER_FIRST, ...(start.turns === 2 ? [AFTER_SECOND] : [])];
  /** What is on disk, which reverts change and turns replace. */
  let disk = { ...snapshots.at(-1)! };
  const labels = ['Give the activity list an empty state', 'Requested changes'];
  const clock = [ago(9), ago(3)];

  const thread = (id: string, title: string, more: Partial<Thread>) => ({ id, projectId: PROJECT, title, providerId: 'claude', modelId: 'opus', acpSessionId: null, status: 'idle', createdAt: ago(200), updatedAt: ago(5), ...more }) as Thread;
  let main = thread(THREAD, 'Empty activity state', { linesAdded: 13, linesRemoved: 2, updatedAt: ago(3) });
  const threads = () => [
    main,
    thread('sync', 'Sync retries on reconnect', { providerId: 'codex', modelId: 'astra', updatedAt: ago(130), linesAdded: 86, linesRemoved: 31 }),
    thread('notes', 'Release notes for 0.9', { providerId: 'grok', modelId: 'grok', updatedAt: ago(1500) }),
  ];
  const provider = (id: string, title: string, model: string, label: string) => ({ id, name: title, iconKey: id, enabled: true, authStatus: 'authenticated', models: [{ id: model, name: label, enabled: true }], defaultModelId: model });

  const messages: Message[] = [];
  const turns: TurnRecord[] = [];
  const message = (id: string, role: 'user' | 'assistant', parts: MessagePart[], more: Partial<Message> = {}): Message => ({
    id, threadId: THREAD, role, content: parts.map((part) => (part.type === 'text' ? part.text : '')).join(''), parts, providerId: 'claude', modelId: 'opus', status: 'complete', createdAt: now(), ...more,
  });
  const say = (id: string, text: string): MessagePart => ({ type: 'text', id, text });
  const edit = (id: string, path: string): MessagePart => ({ type: 'tool_call', id, toolCallId: id, title: `Edit ${path}`, kind: 'edit', status: 'completed', locations: [`${ROOT}\\${path.replaceAll('/', '\\')}`] });
  const turn = (n: number, more: Partial<TurnRecord> = {}): TurnRecord => ({
    id: `turn-${n}`, threadId: THREAD, projectId: PROJECT, providerId: 'claude', modelId: 'opus', status: 'completed', userMessageId: `ask-${n}`, assistantMessageId: `answer-${n}`,
    startedAt: clock[n - 1] ?? now(), completedAt: new Date(Date.parse(clock[n - 1] ?? now()) + 48_000).toISOString(), waitingSince: null, waitingMs: 0, errorMessage: null, stopReason: null, finalResponsePartId: null, lastSeq: 0, ...more,
  });
  messages.push(
    message('ask-1', 'user', [say('ask-1-text', 'Give the activity list an empty state, and add a test for it.')], { createdAt: ago(9) }),
    message('answer-1', 'assistant', [edit('e1', LIST), edit('e2', TEST), edit('e3', LIB), say('answer-1-text', 'The activity list now has an empty state, with a test. I also made the list refresh more often, so new activity shows up sooner.')], { createdAt: ago(9) }),
  );
  turns.push(turn(1));

  /* ── Reviews ── */
  let comments: ReviewComment[] = [];
  let feedback = '';
  let revision = 1;
  let round = 1;
  let busy = false;
  const talks: ReviewDiscussion[] = [];
  const sent: ReviewSent[] = [];
  const marks = new Map<string, string>();
  const reverts: { record: RevertRecord; before: Record<string, string | null> }[] = [];
  const changed = () => send({ type: 'review_updated', threadId: THREAD });

  if (start.turns === 2) {
    messages.push(
      message('ask-2', 'user', [say('ask-2-text', 'Say what will appear there, not only that it is empty.')], { createdAt: ago(3) }),
      message('answer-2', 'assistant', [edit('e4', LIST), edit('e5', TEST), say('answer-2-text', `It now reads "${BETTER}" The test checks the new text.`)], { createdAt: ago(3) }),
    );
    turns.push(turn(2));
  }

  const span = (turnId: string | null, since: string | null): [number, number] => {
    const at = turns.findIndex((item) => item.id === turnId);
    if (at >= 0) return [at, at + 1];
    const asked = turns.findIndex((item) => item.id === sent.find((one) => one.id === since)?.turnId);
    return [Math.max(0, asked), snapshots.length - 1];
  };
  const reverted = (path: string, to: number) => to === snapshots.length - 1 && disk[path] !== snapshots[to][path];
  const textOf = (path: string, from: number, to: number, single: boolean) => [snapshots[from][path], !single && reverted(path, to) ? disk[path] : snapshots[to][path]] as const;
  const files = (from: number, to: number, single: boolean): ReviewFile[] =>
    [TEST, LIST, LIB].flatMap((path) => {
      const [old, next] = textOf(path, from, to, single);
      if (old === next) return [];
      const key = `c${from}:c${to}:${path}`;
      return [{
        key, path, previousPath: null, status: old === null ? 'added' : next === null ? 'deleted' : 'modified', kind: 'text', oldSize: old?.length ?? null, newSize: next?.length ?? null,
        oldHash: name(old), newHash: name(next), from: `c${from}`, to: `c${to}`, changedElsewhere: false, remaining: !single && reverted(path, to) ? name(next) : null, partlyReverted: false,
        reviewed: marks.get(path) === name(next), changedSinceReviewed: marks.has(path) && marks.get(path) !== name(next),
      } satisfies ReviewFile];
    });
  const draft = () => {
    const replies = talks.filter((talk) => talk.replies.at(-1)?.status === 'draft').length;
    if (!comments.length && !feedback && !replies) return null;
    return { id: `review-${round}`, threadId: THREAD, status: 'draft' as const, holdReason: null, generalFeedback: feedback, revision, replies, providerId: 'claude' as const, turnId: null, messageId: null, comments, submittedAt: null, sentAt: null };
  };
  const overview = (turnId: string | null, since: string | null): ThreadReviewResponse => {
    const [from, to] = span(turnId, since);
    return {
      threads: [{ id: THREAD, title: main.title, providerId: 'claude', subagent: false }],
      turns: turns.slice(0, snapshots.length - 1).map((item, index) => ({ turnId: item.id, checkpointId: `c${index + 1}`, label: index ? labels[1] : labels[0], createdAt: item.startedAt, reverted: false, overlapped: false })),
      folders: [{ path: ROOT, files: files(from, to, turnId !== null) }], draft: draft(), unsent: null, lastSent: null, discussions: talks, sent, busy,
      reverts: { last: reverts.at(-1)?.record ?? null, attention: [] },
    };
  };

  /** The scripted agent. It does what the sample comment asks, and answers anything else as a sample would. */
  async function answer(about: string[]) {
    const n = turns.length + 1;
    busy = true;
    const [ask, own] = [message(`ask-${n}`, 'user', [say(`ask-${n}-text`, talks.filter((talk) => about.includes(talk.comment.id)).map((talk) => `${talk.comment.path}: ${talk.replies.at(-1)?.author === 'user' ? talk.replies.at(-1)!.body : talk.comment.body}`).join('\n') || 'Overall feedback')], {
      metadata: { kind: 'review_feedback', reviewId: `review-${round - 1}`, comments: sent[0].comments, replies: sent[0].replies },
    }), message(`answer-${n}`, 'assistant', [], { status: 'streaming' })];
    const running = turn(n, { status: 'running', startedAt: now(), completedAt: null });
    turns.push(running);
    messages.push(ask, own);
    main = { ...main, status: 'streaming', updatedAt: now() } as Thread;
    send({ type: 'thread_updated', thread: main });
    send({ type: 'message_created', threadId: THREAD, message: ask });
    send({ type: 'message_created', threadId: THREAD, message: own });
    send({ type: 'turn_updated', turn: running });
    changed();
    const improves = snapshots.length === 2;
    const part = async (next: MessagePart, wait: number) => {
      await later(wait);
      own.parts = [...own.parts, next];
      send({ type: 'message_part_updated', threadId: THREAD, messageId: own.id, part: next });
    };
    if (improves) {
      await part(edit(`edit-${n}-a`, LIST), 900);
      await part(edit(`edit-${n}-b`, TEST), 900);
    }
    await later(900);
    for (const talk of talks.filter((item) => about.includes(item.comment.id))) {
      talk.replies.push({
        id: `reply-${n}-${talk.comment.id}`, author: 'agent', providerId: 'claude', turnId: running.id, status: 'sent', createdAt: now(),
        // Only the sample comment gets an answer that reads like one. To a visitor's own words that would be a pretence.
        body: !improves ? "This is a sample, so nothing changed this time. In Taverly, the agent's answer appears here."
          : hands.on ? 'This is a sample answer, whatever you wrote. The change is there to try, so look at the line, reply or resolve this.'
          : 'It now says that runs and edits will show up here. I updated the test to match.',
        places: improves ? [{ path: LIST, startLine: 16, endLine: 16 }] : [],
      });
      talk.progress = 'replied';
    }
    changed();
    const closing = improves ? 'Done. The empty list now says what will appear in it, and the test checks the new text.' : 'This is a sample, so nothing changed this time.';
    await part(say(`answer-${n}-text`, closing), 700);
    if (improves) {
      disk = { ...disk, ...Object.fromEntries([LIST, TEST].map((path) => [path, AFTER_SECOND[path]])) };
      snapshots.push({ ...disk });
      sent[0].changes = true;
    }
    busy = false;
    const done = { ...own, status: 'complete' as const, content: closing };
    messages[messages.indexOf(own)] = done;
    turns[turns.indexOf(running)] = { ...running, status: 'completed', completedAt: now() };
    main = { ...main, status: 'idle', updatedAt: now() } as Thread;
    send({ type: 'message_completed', threadId: THREAD, message: done });
    send({ type: 'turn_updated', turn: turns.at(-1)! });
    send({ type: 'thread_updated', thread: main });
    changed();
  }

  /* ── Reverting ── */
  const without = (text: string, old: string, { all, chosen }: NonNullable<NonNullable<RevertRequest['files']>[number]['changes']>) => {
    const [was, is] = [old.split('\n'), text.split('\n')];
    for (const at of [...chosen].sort((a, b) => b - a)) {
      const [from, to, start, end] = all[at];
      is.splice(start, end - start, ...was.slice(from, to));
    }
    return is.join('\n');
  };
  const plan = (request: RevertRequest): RevertPreview => {
    const targets = request.turnId
      ? files(...span(request.turnId, null), true).map(({ from, to, path }) => ({ from, to, path, changes: undefined }))
      : (request.files ?? []);
    const planned = targets.map((target): RevertPlanFile => {
      const key = `${target.from}:${target.to}:${target.path}`;
      const [is, was] = [disk[target.path], snapshots[Number(target.from.slice(1))][target.path]];
      const result = target.changes && is !== null && was !== null ? without(is, was, target.changes) : was;
      return {
        key, path: target.path, movesTo: null, reason: null, overlapping: false, readable: true, now: is, result,
        status: is === result ? 'nothing_to_do' : request.leaveOut?.includes(key) ? 'left_out' : 'included', action: result === null ? 'delete' : is === null ? 'create' : 'edit',
        additions: result === null ? 0 : lines(result, is), deletions: is === null ? 0 : lines(is, result),
      };
    });
    return { fingerprint: planned.some((file) => file.status === 'included') ? 'f' : null, folder: ROOT, files: planned, blocked: busy ? 'An agent is working in this folder. Try again when it has finished.' : null };
  };
  const apply = (preview: RevertPreview, scope: RevertRecord['scope'], count: number) => {
    const before = { ...disk };
    const going = preview.files.filter((file) => file.status === 'included');
    for (const file of going) disk[file.path] = file.result;
    const record: RevertRecord = {
      id: `revert-${Date.now()}`, scope, status: 'done', folder: ROOT, changes: count, createdAt: now(), problem: null,
      files: going.map((file, position) => ({ position, path: file.path, action: file.action === 'delete' ? 'delete' : 'write', problem: null })),
    };
    changed();
    return { record, before };
  };
  const undoPlan = (id: string): RevertPreview => {
    const { record, before } = reverts.find((item) => item.record.id === id)!;
    return {
      fingerprint: 'u', folder: ROOT, blocked: null,
      files: record.files.map(({ path }) => ({ key: path, path, movesTo: null, status: 'included', action: disk[path] === null ? 'create' : 'edit', reason: null, overlapping: false, additions: 0, deletions: 0, now: disk[path], result: before[path], readable: true })),
    };
  };

  async function review(rest: string, method: string, query: URLSearchParams, body: any): Promise<Response> {
    const ok = () => (changed(), reply({ ok: true }));
    const part = rest.split('/').map(decodeURIComponent);
    const talk = talks.find((item) => item.comment.id === part[1]);
    if (rest === '') return reply(overview(query.get('turn'), query.get('since')));
    if (rest === 'file') {
      const [from, to] = [query.get('from')!, query.get('to')!].map((side) => Number(side.slice(1)));
      const [old, next] = textOf(query.get('path')!, from, to, !query.has('remaining'));
      return reply({ old, new: next, available: true, reason: null, savedDiff: null });
    }
    if (rest === 'file/state') return reply({ changes: body.changes.all.map(() => 'here'), overlapping: false, blocked: busy ? 'Changes can be reverted when the agent has finished.' : null });
    if (rest === 'feedback') return (feedback = body.feedback), (revision += 1), ok();
    if (rest === 'marks') {
      for (const { path } of body.files) body.reviewed ? marks.set(path, name(disk[path])!) : marks.delete(path);
      return ok();
    }
    if (rest === 'comments') {
      const { checkpointId, path, side, startLine, endLine, body: text } = body as ReviewCommentRequest;
      const whole = side === 'file' ? null : side === 'old' || disk[path] === null ? snapshots[Number(checkpointId.slice(1))][path] : disk[path];
      const all = whole?.split('\n') ?? [];
      const made: ReviewComment = {
        id: `comment-${Date.now()}`, path, previousPath: null, side, startLine, endLine, textHash: name(whole), checkpointId, turnId: `turn-${Math.max(1, Number(checkpointId.slice(1)))}`, gitHead: null,
        excerpt: startLine === null || endLine === null ? null : { before: all.slice(Math.max(0, startLine - 3), startLine - 1), lines: all.slice(startLine - 1, endLine), after: all.slice(endLine, endLine + 2) },
        body: text, outdated: false, createdAt: now(), updatedAt: now(),
      };
      comments = [...comments, made];
      revision += 1;
      changed();
      return reply({ id: made.id });
    }
    if (part[0] === 'comments' && part.length === 2) {
      comments = method === 'DELETE' ? comments.filter((item) => item.id !== part[1]) : comments.map((item) => (item.id === part[1] ? { ...item, body: body.body } : item));
      revision += 1;
      return ok();
    }
    if (part[2] === 'replies' && talk) {
      const made = { id: `mine-${Date.now()}`, author: 'user' as const, providerId: null, turnId: null, body: body.body, status: 'draft' as const, places: [], createdAt: now() };
      talk.replies.push(made);
      Object.assign(talk, { state: 'open', progress: 'unsent' });
      revision += 1;
      changed();
      return reply({ id: made.id });
    }
    if (part[0] === 'replies') {
      for (const item of talks) {
        const at = item.replies.findIndex((one) => one.id === part[1]);
        if (at < 0) continue;
        if (method === 'DELETE') item.replies.splice(at, 1), (item.progress = item.replies.length ? 'replied' : 'no_reply');
        else item.replies[at] = { ...item.replies[at], body: body.body };
      }
      revision += 1;
      return ok();
    }
    if (part[2] === 'resolve' && talk) return Object.assign(talk, { state: 'resolved', origin: 'user', resolvedAt: now(), file: 'same' }), ok();
    if (part[2] === 'reopen' && talk) return Object.assign(talk, { state: 'open', origin: null, resolvedAt: null, reopened: 'user', file: null }), ok();
    if (rest === 'submit') {
      const id = `review-${round}`;
      const replied = talks.filter((item) => item.replies.at(-1)?.status === 'draft');
      for (const item of replied) item.replies.at(-1)!.status = 'sent';
      for (const item of replied) Object.assign(item, { progress: 'waiting', reviewId: id });
      for (const comment of comments) talks.push({ comment, replies: [], state: 'open', origin: null, resolvedAt: null, reopened: null, file: null, fileHash: 'f', drifted: false, progress: 'waiting', reviewId: id });
      const about = [...comments, ...replied.map((item) => item.comment)].map((item) => item.id);
      sent.unshift({ id, turnId: `turn-${turns.length + 1}`, messageId: `ask-${turns.length + 1}`, generalFeedback: feedback, comments: comments.length, replies: replied.length, about, sentAt: now(), changes: false, recorded: true });
      [comments, feedback, round, revision] = [[], '', round + 1, 1];
      void answer(about);
      return ok();
    }
    if (part[0] === 'reviews') return ([comments, feedback] = [[], '']), ok();
    if (rest === 'reverts/preview') return reply(plan(body));
    if (rest === 'reverts') {
      const count = body.files?.[0]?.changes?.chosen.length ?? 0;
      const made = apply(plan(body), body.turnId ? 'turn' : count ? 'changes' : 'files', count);
      reverts.push(made);
      return reply({ outcome: 'done', revert: made.record });
    }
    if (part[2] === 'undo') {
      if (part[3] === 'preview') return reply(undoPlan(part[1]));
      const { record } = apply(undoPlan(part[1]), 'undo', 0);
      reverts.splice(reverts.findIndex((item) => item.record.id === part[1]), 1);
      return reply({ outcome: 'done', revert: record });
    }
    return notHere();
  }

  /** Another conversation, with one question and its answer. */
  const short = (id: string, ask: string, answered: string) => {
    const value = threads().find((item) => item.id === id)!;
    const said = [message(`${id}-ask`, 'user', [say(`${id}-a`, ask)]), message(`${id}-answer`, 'assistant', [say(`${id}-b`, answered)], { providerId: value.providerId, modelId: value.modelId })];
    return {
      records: [
        { at: ['thread'], value },
        ...said.flatMap((item, index) => [{ at: ['messages', index], value: { ...item, threadId: id, parts: [] } }, { at: ['messages', index, 'parts', 0], value: item.parts[0] }]),
        { at: ['turns', 0], value: turn(1, { id: `${id}-turn`, threadId: id, providerId: value.providerId, modelId: value.modelId, userMessageId: said[0].id, assistantMessageId: said[1].id }) },
        { at: ['latestSeq'], value: 0 },
      ],
      next: null,
    };
  };

  const workspace = { workspaceId: 'w', projectId: PROJECT, rootPath: ROOT, label: 'fieldnotes', isWorktree: false, worktreeBranch: null, available: true };
  async function route(path: string, method: string, query: URLSearchParams, body: any): Promise<Response> {
    if (path === `/api/reviews/${THREAD}`) return review('', method, query, body);
    if (path.startsWith(`/api/reviews/${THREAD}/`)) return review(path.slice(`/api/reviews/${THREAD}/`.length), method, query, body);
    switch (path) {
      case '/api/bootstrap':
        return reply({
          sessionToken: 'sample', hasConnectedProvider: true, activeProjectId: PROJECT,
          providers: [provider('claude', 'Claude', 'opus', 'Opus 5.5'), provider('codex', 'Codex', 'astra', '6.3 Astra'), provider('grok', 'Grok Build', 'grok', 'Grok 4.7')],
          projects: [{ id: PROJECT, name: 'fieldnotes', path: ROOT, updatedAt: now() }], threads: threads(), pendingPermissions: [], pendingQuestions: [], usageStops: [], delegatedTasks: [],
          mcpServers: [], pendingSecrets: [], previewTabs: [], devices: [], permissionGrants: [], telemetry: null, mcpConfig: null, permissionPolicy: null,
        });
      case `/api/threads/${THREAD}`:
        return reply({
          records: [
            { at: ['thread'], value: main },
            ...messages.flatMap((item, index) => [{ at: ['messages', index], value: { ...item, parts: [] } }, ...item.parts.map((value, part) => ({ at: ['messages', index, 'parts', part], value }))]),
            ...turns.map((value, index) => ({ at: ['turns', index], value })),
            { at: ['latestSeq'], value: 0 },
          ],
          next: null,
        });
      case '/api/threads/sync':
        return reply(short('sync', 'Retry a sync when the connection comes back.', 'A failed sync now tries again after reconnecting, waiting a little longer each time.'));
      case '/api/threads/notes':
        return reply(short('notes', 'Draft the release notes for 0.9.', 'Version 0.9 adds search inside attachments and exporting a notebook as Markdown.'));
      case '/api/threads/sync/changes':
      case '/api/threads/notes/changes':
        return reply({ files: [] });
      case `/api/threads/${THREAD}/changes`:
        return reply({ files: files(0, snapshots.length - 1, false).map((file) => ({ path: file.path, status: file.status, additions: lines(disk[file.path] ?? '', BEFORE[file.path]), deletions: lines(BEFORE[file.path] ?? '', disk[file.path]), turnId: 'turn-1' })) });
      case '/api/workspace/workspaces':
        return reply({ workspaces: [workspace] });
      case '/api/git/overview':
        return reply({
          workspace, isGitRepo: true, problem: null, branch: git.BRANCH, head: git.HEAD, upstream: null, ahead: 0, behind: 0, remote: { name: 'origin', repoFullName: null }, defaultBranch: 'main',
          operation: null, files: [], totalFiles: 0, withheld: 0, agentWorking: false,
        });
      case '/api/git/branches':
        return reply({ branches: [{ name: git.BRANCH, current: true, remoteOnly: false, committedAt: ago(21), elsewhere: false }, { name: 'main', current: false, remoteOnly: false, committedAt: ago(1500), elsewhere: false }] });
      case '/api/git/commit':
        return method === 'GET' ? reply(git.commitDetail(query.get('commit')!, query.get('parent'))) : notHere();
      case '/api/git/graph': {
        const offset = Number(query.get('offset') ?? 0);
        const limit = Number(query.get('limit'));
        const page = { offset, commits: git.commits.slice(offset, offset + limit), more: offset + limit < git.commits.length };
        return reply(query.has('offset') ? page : { head: git.head, page: query.get('view') === 'v1' ? null : page });
      }
      case '/api/git/graph-position':
        return reply({ index: git.commits.findIndex((item) => item.hash === query.get('commit')) });
      case '/api/git/graph-search': {
        const part = query.get('q')!.toLowerCase();
        return reply({ matches: git.commits.flatMap((item, index) => (`${item.subject} ${item.authorName} ${item.hash}`.toLowerCase().includes(part) ? [{ ...item, index }] : [])), searched: git.commits.length, more: false });
      }
      case '/api/git/compare':
        return reply(git.compare(query.get('from')!, query.get('to')!));
      case '/api/git/commit-file':
        return reply(git.commitFile(query.get('commit') ?? query.get('to') ?? git.HEAD, query.get('relativePath') ?? query.get('path')!));
      case '/api/github/pull-requests':
        return reply({ projectId: PROJECT, repoFullName: null, ghAvailable: false, ghAuthenticated: false, state: 'open', pullRequests: [], error: null, fetchedAt: now() });
    }
    return notHere();
  }

  const network = window.fetch;
  window.fetch = async (input, init) => {
    const url = new URL(input instanceof Request ? input.url : String(input), location.href);
    if (!url.pathname.startsWith('/api/')) return network(input, init);
    await later(40);
    init?.signal?.throwIfAborted();
    return route(url.pathname, init?.method ?? 'GET', url.searchParams, init?.body ? JSON.parse(String(init.body)) : {});
  };

  const RealSocket = window.WebSocket;
  window.WebSocket = class {
    static OPEN = 1;
    readyState = 1;
    onopen: (() => void) | null = null;
    onmessage: ((event: { data: string }) => void) | null = null;
    onclose: (() => void) | null = null;
    constructor(url: string | URL, protocols?: string | string[]) {
      // Vite's own, in development.
      if (!String(url).includes('/ws?')) return new RealSocket(url, protocols) as never;
      setTimeout(() => this.onopen?.(), 0);
      send = (event) => this.onmessage?.({ data: JSON.stringify(event) });
    }
    send() {}
    close() {}
    addEventListener() {}
    removeEventListener() {}
  } as unknown as typeof WebSocket;

  const scope = `thread:${THREAD}`;
  const tab = start.tab === 'git'
    ? { id: `git:${PROJECT}`, kind: 'git', title: 'Git', projectId: PROJECT, parentThreadId: THREAD, viewMode: 'history' }
    : { id: `review:${THREAD}`, kind: 'review', title: 'Review', projectId: PROJECT, parentThreadId: THREAD, filePath: start.file };
  localStorage.setItem('taverly.session', 'sample');
  localStorage.setItem('taverly.workspaceTabs.v1', JSON.stringify({
    open: true, maximized: false, widthPercent: 58, activeScopeKey: scope, scopes: { [scope]: { tabs: [tab], activeTabId: tab.id, closedTabs: [], updatedAt: Date.now() } },
  }));
  history.replaceState(null, '', `${location.pathname}${location.search}#/thread/${THREAD}`);
}

/** Lines of `text` that `other` doesn't have. Close enough for files this small. */
function lines(text: string, other: string | null) {
  const rest = (other ?? '').split('\n');
  return text.split('\n').filter((line) => {
    const at = rest.indexOf(line);
    if (at >= 0) rest.splice(at, 1);
    return at < 0 && line !== '';
  }).length;
}
