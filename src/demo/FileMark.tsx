// From the desktop FileTypeIcon, with the four kinds the sample project needs.
import type { ReactNode } from "react";
import { File, Folder } from "lucide-react";

const line = { fill: "none", stroke: "currentColor", strokeWidth: 1.4, strokeLinecap: "round", strokeLinejoin: "round" } as const;
const cut = { ...line, stroke: "var(--file-cut)", strokeWidth: 1.5 } as const;
const tile = <rect x="1" y="1" width="14" height="14" rx="2.2" fill="currentColor" />;
const atom = (
  <>
    <circle cx="8" cy="8" r="1.35" fill="currentColor" />
    <g {...line} strokeWidth="1.1">
      <ellipse cx="8" cy="8" rx="6.9" ry="2.7" />
      <ellipse cx="8" cy="8" rx="6.9" ry="2.7" transform="rotate(60 8 8)" />
      <ellipse cx="8" cy="8" rx="6.9" ry="2.7" transform="rotate(120 8 8)" />
    </g>
  </>
);
const letterS = 'M12.8 8.3c-.4-.6-1-.9-1.8-.9-.9 0-1.6.4-1.6 1.2 0 1.7 3.5.8 3.5 2.6 0 .8-.7 1.3-1.8 1.3-.9 0-1.6-.3-2-1';

const ART: Record<"tsx" | "typescript" | "npm", { hue: string; art: ReactNode }> = {
  tsx: { hue: 'blue', art: atom },
  typescript: {
    hue: 'blue',
    art: (
      <>
        {tile}
        <path {...cut} d={`M3.2 7.4h4.4M5.4 7.4v5.1${letterS}`} />
      </>
    ),
  },
  npm: {
    hue: 'red',
    art: (
      <>
        {tile}
        <path d="M3.5 4h9v8.5h-2.3V6.3H8v6.2H3.5z" fill="var(--file-cut)" />
      </>
    ),
  },
};

export function FileTypeIcon({ name, folder, size = 14, className = "" }: { name: string; folder?: boolean; size?: number; className?: string }) {
  const kind = name === "package.json" ? "npm" : name.endsWith(".tsx") ? "tsx" : name.endsWith(".ts") ? "typescript" : null;
  if (folder || !kind) {
    const Icon = folder ? Folder : File;
    return <Icon size={size} data-file-icon={folder ? "folder" : "file"} className={`shrink-0 text-faint ${className}`} />;
  }
  const { hue, art } = ART[kind];
  return (
    <svg viewBox="0 0 16 16" width={size} height={size} data-file-icon={kind} className={`shrink-0 ${className}`} style={{ color: `var(--file-${hue})` }}>
      {art}
    </svg>
  );
}

/** A file pointed at with `@`, as it looks in the composer and in a sent message. */
export const FileMark = ({ name }: { name: string }) => (
  <span className="file-mark">
    <FileTypeIcon name={name} />
    {name}
  </span>
);
