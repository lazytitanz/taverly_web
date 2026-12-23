import { useTheme } from "./lib/theme";
import { Control, Workflows } from "./demo/Tours";
import { Header } from "./components/Header";
import { Hero } from "./components/Hero";
import { Mcp } from "./components/Mcp";
import { Handoff } from "./components/Handoff";
import { Live } from "./components/Live";
import { BuiltWith } from "./components/BuiltWith";
import { Availability, Footer } from "./components/Availability";

export function App() {
  const { theme, setTheme } = useTheme();
  return (
    <>
      <a
        href="#main"
        className="fixed top-2 left-2 z-50 -translate-y-16 rounded-md bg-accent px-3 py-2 text-sm font-medium text-on-accent focus:translate-y-0"
      >
        Skip to content
      </a>
      <Header theme={theme} onTheme={setTheme} />
      <main id="main">
        <Hero />
        <Handoff />
        <Workflows />
        <Live />
        <Control />
        <Mcp />
        <BuiltWith />
        <Availability />
      </main>
      <Footer />
    </>
  );
}
