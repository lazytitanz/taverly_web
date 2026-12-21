// From the desktop ProjectIcon and sidebarThreads.
export function monogram(name: string): string {
  const words = name
    .replace(/([\p{Ll}\d])(\p{Lu})/gu, "$1 $2")
    .split(/[^\p{L}\p{N}]+/u)
    .filter(Boolean)
    .map((word) => [...word]);
  if (!words.length) return "?";
  const [first, second] = words;
  return (
    first[0] + (second ? second[0] : (first[2] ?? first[1] ?? ""))
  ).toUpperCase();
}

/** A stable hue for a project, in degrees. */
export function projectHue(key: string): number {
  let hash = 2166136261;
  for (let i = 0; i < key.length; i++)
    hash = Math.imul(hash ^ key.charCodeAt(i), 16777619);
  return (hash >>> 0) % 360;
}
/** A project's two-letter badge. The tint comes from its name, so it is the same everywhere. */
export function ProjectIcon({
  name,
  size = 18,
  className = "",
}: {
  name: string;
  size?: number;
  className?: string;
}) {
  const hue = projectHue(name.toLowerCase());
  return (
    <span
      aria-hidden="true"
      className={`inline-grid shrink-0 place-items-center rounded-[4px] leading-none font-bold select-none ${className}`}
      style={{
        width: size,
        height: size,
        fontSize: size * 0.53,
        // `light-dark` follows each theme's color-scheme, so Midnight and Dark share the dark pair.
        color: `light-dark(oklch(0.44 0.12 ${hue}), oklch(0.8 0.12 ${hue}))`,
        backgroundColor: `light-dark(oklch(0.91 0.045 ${hue}), oklch(0.29 0.055 ${hue}))`,
      }}
    >
      {monogram(name)}
    </span>
  );
}
