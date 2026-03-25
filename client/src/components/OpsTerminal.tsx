import { FitAddon } from "@xterm/addon-fit";
import { Terminal } from "@xterm/xterm";
import "@xterm/xterm/css/xterm.css";
import { useEffect, useRef } from "react";
import { useGame } from "../game/GameContext";

function safeFit(addon: FitAddon, el: HTMLElement): boolean {
  if (!el.isConnected) return false;
  if (el.clientWidth < 2 || el.clientHeight < 2) return false;
  try {
    addon.fit();
    return true;
  } catch {
    return false;
  }
}

export function OpsTerminal() {
  const { sendTerminal, snapshot, playerName } = useGame();
  const containerRef = useRef<HTMLDivElement>(null);
  const termRef = useRef<Terminal | null>(null);
  const lineRef = useRef("");
  const linesSeenRef = useRef(0);
  const playerNameRef = useRef<string | null>(null);
  playerNameRef.current = playerName;

  const writePrompt = (term: Terminal) => {
    const p = playerNameRef.current ?? "you";
    term.write(`\u001b[32m${p}\u001b[0m@northwind\u001b[36m~\u001b[0m$ ${lineRef.current}`);
  };

  const safeTermWrite = (fn: () => void) => {
    try {
      fn();
    } catch {
      /* disposed or renderer not ready */
    }
  };

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const term = new Terminal({
      cursorBlink: true,
      fontSize: 13,
      fontFamily: '"IBM Plex Mono", ui-monospace, monospace',
      theme: {
        background: "#0a0e14",
        foreground: "#e6edf3",
        cursor: "#3ecb9d",
        green: "#3ecb9d",
        yellow: "#f0b429",
        red: "#f05d5e",
        cyan: "#58c7ff",
      },
      allowTransparency: true,
    });
    const fit = new FitAddon();
    term.loadAddon(fit);
    term.open(el);
    safeFit(fit, el);

    const scheduleFit = () => {
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          safeFit(fit, el);
        });
      });
    };
    scheduleFit();

    const ro = new ResizeObserver(() => {
      safeFit(fit, el);
    });
    ro.observe(el);

    safeTermWrite(() => {
      term.writeln("\x1b[90mConnecting to incident stream…\x1b[0m");
    });

    const flushLine = () => {
      const cmd = lineRef.current.trim();
      lineRef.current = "";
      if (cmd) sendTerminal(cmd);
      safeTermWrite(() => {
        term.write("\r\n");
        writePrompt(term);
      });
    };

    term.onData((data) => {
      const code = data.charCodeAt(0);
      if (code === 13) {
        flushLine();
      } else if (code === 127 || code === 8) {
        if (lineRef.current.length > 0) {
          lineRef.current = lineRef.current.slice(0, -1);
          safeTermWrite(() => term.write("\b \b"));
        }
      } else if (data >= " ") {
        lineRef.current += data;
        safeTermWrite(() => term.write(data));
      }
    });

    const onWinResize = () => safeFit(fit, el);
    window.addEventListener("resize", onWinResize);
    termRef.current = term;

    return () => {
      window.removeEventListener("resize", onWinResize);
      ro.disconnect();
      term.dispose();
      termRef.current = null;
      linesSeenRef.current = 0;
    };
  }, [sendTerminal]);

  useEffect(() => {
    const lines = snapshot?.state.terminalLines;
    if (!lines?.length) return;

    const apply = () => {
      const term = termRef.current;
      if (!term) return;

      if (linesSeenRef.current === 0) {
        safeTermWrite(() => {
          term.reset();
          term.writeln(
            "\x1b[36mNorthwind\x1b[0m shared ops shell — synchronized for all operators.\r\n",
          );
          for (const ln of lines) {
            term.writeln(`\x1b[90m${ln}\x1b[0m`);
          }
        });
        linesSeenRef.current = lines.length;
        safeTermWrite(() => writePrompt(term));
        return;
      }

      if (lines.length <= linesSeenRef.current) return;
      const chunk = lines.slice(linesSeenRef.current);
      linesSeenRef.current = lines.length;

      safeTermWrite(() => {
        term.write("\r\n");
        for (const ln of chunk) {
          term.writeln(`\x1b[90m${ln}\x1b[0m`);
        }
        writePrompt(term);
      });
    };

    /* Let xterm fit() finish so a renderer exists before reset()/writeln (avoids dimensions undefined). */
    requestAnimationFrame(() => {
      requestAnimationFrame(apply);
    });
  }, [snapshot?.state.terminalLines]);

  return (
    <div className="terminal-dock card">
      <h3 className="terminal-dock__title">Ops terminal</h3>
      <p className="terminal-dock__hint">
        Shared with your team — same log as the strip above.
      </p>
      <div
        ref={containerRef}
        style={{ height: 280, marginTop: "0.5rem", minWidth: 0 }}
        className="mono xterm-host"
      />
    </div>
  );
}
