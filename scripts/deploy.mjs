// Builds the site and puts it live on the server.
//
//   npm run deploy                  build, upload to a new release folder, switch to it
//   npm run deploy -- --skip-build  upload the existing dist/ as it is
//   npm run deploy -- --caddy       also install deploy/Caddyfile and reload Caddy
//   npm run deploy -- --rollback    switch back to the previous release (no build or upload)
//
// Each release goes into /var/www/taverly/releases/<id>; the "current" symlink points at the live
// one, so a switch is instant and a half-finished upload is never served. The last 5 are kept.
// Set DEPLOY_HOST and DEPLOY_KEY to deploy somewhere else or with another key.
import { spawn } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const host = process.env.DEPLOY_HOST ?? 'ubuntu@15.204.117.164';
const key = process.env.DEPLOY_KEY ?? resolve(homedir(), '.ssh', 'taverly_vps');
const base = '/var/www/taverly';
const keep = 5;
const args = new Set(process.argv.slice(2));

const sshArgs = ['-i', key, '-o', 'IdentitiesOnly=yes', '-o', 'BatchMode=yes', host];

function run(cmd, cmdArgs, { input, stdin } = {}) {
  return new Promise((done, fail) => {
    const child = spawn(cmd, cmdArgs, {
      cwd: root,
      shell: cmd === 'npm' && process.platform === 'win32',
      stdio: [stdin ? 'pipe' : input === undefined ? 'inherit' : 'pipe', 'inherit', 'inherit'],
    });
    if (stdin) stdin.pipe(child.stdin);
    else if (input !== undefined) child.stdin.end(input);
    child.on('error', fail);
    child.on('exit', (code) => (code === 0 ? done() : fail(new Error(`${cmd} exited with ${code}`))));
  });
}

const remote = (script, opts) => run('ssh', [...sshArgs, script], opts);

if (!existsSync(key)) throw new Error(`No SSH key at ${key}. Set DEPLOY_KEY to the key for ${host}.`);

if (args.has('--rollback')) {
  await remote(`set -e; cd ${base}
    live=$(readlink current | xargs basename)
    prev=$(ls -1 releases | sort | awk -v live="$live" '$0 < live' | tail -1)
    [ -n "$prev" ] || { echo "No earlier release to roll back to."; exit 1; }
    ln -sfn releases/$prev current.tmp && mv -Tf current.tmp current
    echo "Rolled back from $live to $prev"`);
  process.exit(0);
}

if (args.has('--caddy')) {
  const caddyfile = readFileSync(resolve(root, 'deploy/Caddyfile'), 'utf8');
  await remote(
    `set -e; tmp=$(mktemp); cat > "$tmp"; chmod 644 "$tmp"
    # Checked as the caddy user, so it can open the log files the way the running server does.
    if ! out=$(sudo -u caddy caddy validate --adapter caddyfile --config "$tmp" 2>&1); then
      echo "$out"; rm -f "$tmp"; echo "Caddyfile is invalid; the server config was not changed."; exit 1
    fi
    sudo install -m 644 "$tmp" /etc/caddy/Caddyfile && rm -f "$tmp"
    sudo systemctl reload caddy && echo "Caddy config installed and reloaded"`,
    { input: caddyfile },
  );
}

if (!args.has('--skip-build')) await run('npm', ['run', 'build']);
if (!existsSync(resolve(root, 'dist/index.html'))) throw new Error('dist/ is missing; run the build first.');
if (!existsSync(resolve(root, 'dist/live.html'))) throw new Error('dist/live.html is missing, so the live demonstrations would be blank. Build with the Taverly project next to this one.');

let commit = 'local';
try {
  const head = readFileSync(resolve(root, '.git/HEAD'), 'utf8').trim();
  const ref = head.startsWith('ref: ') ? readFileSync(resolve(root, '.git', head.slice(5)), 'utf8') : head;
  commit = ref.trim().slice(0, 7);
} catch {}
const id = `${new Date().toISOString().replace(/[-:]/g, '').replace(/\..*/, '').replace('T', '-')}-${commit}`;

console.log(`Uploading dist/ to ${host}:${base}/releases/${id}`);
const tar = spawn('tar', ['-czf', '-', '-C', 'dist', '.'], { cwd: root, stdio: ['ignore', 'pipe', 'inherit'] });
await remote(
  `set -e; cd ${base}; mkdir -p releases/${id}
  tar -xzf - -C releases/${id} --no-same-owner
  chmod -R a+rX releases/${id}
  [ -f releases/${id}/index.html ] || { echo "Upload is missing index.html; not switching."; exit 1; }
  ln -sfn releases/${id} current.tmp && mv -Tf current.tmp current
  ls -1 releases | sort -r | tail -n +${keep + 1} | sed 's|^|releases/|' | xargs -r rm -rf
  echo "Live: ${id} (keeping the last ${keep} releases)"`,
  { stdin: tar.stdout },
);
