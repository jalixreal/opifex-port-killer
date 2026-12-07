#!/usr/bin/env node
const { execSync } = require("child_process");
const readline = require("readline");

// ─────────────────────────────────────────────────────────
//   OPİFEX PORT KILLER - Açık Port Görüntüleyici & Kapatıcı
//   https://opifex.com.tr/
// ─────────────────────────────────────────────────────────

const IS_WIN = process.platform === "win32";

function clear() {
  if (process.stdout.isTTY) process.stdout.write("\x1b[2J\x1b[0f");
}

function banner() {
  clear();
  console.log("\x1b[95m");
  console.log("  ╔════════════════════════════════════════════════════╗");
  console.log("  ║                                                    ║");
  console.log("  ║     ██████╗ ██████╗ ██╗███████╗███████╗██╗  ██╗    ║");
  console.log("  ║    ██╔═══██╗██╔══██╗██║██╔════╝██╔════╝╚██╗██╔╝    ║");
  console.log("  ║    ██║   ██║██████╔╝██║█████╗  █████╗   ╚███╔╝     ║");
  console.log("  ║    ██║   ██║██╔═══╝ ██║██╔══╝  ██╔══╝   ██╔██╗     ║");
  console.log("  ║    ╚██████╔╝██║     ██║██║     ███████╗██╔╝ ██╗    ║");
  console.log("  ║     ╚═════╝ ╚═╝     ╚═╝╚═╝     ╚══════╝╚═╝  ╚═╝    ║");
  console.log("  ║                                                    ║");
  console.log("  ║              P O R T   K I L L E R                 ║");
  console.log("  ║        Açık Port Görüntüleyici & Kapatıcı          ║");
  console.log("  ║                                                    ║");
  console.log("  ╚════════════════════════════════════════════════════╝");
  console.log("\x1b[0m");
}

function getProcessMapWindows() {
  const map = new Map();
  try {
    const out = execSync("tasklist /FO CSV /NH", {
      encoding: "utf8",
      stdio: ["ignore", "pipe", "ignore"],
    });
    for (const line of out.split(/\r?\n/)) {
      const m = line.match(/^"([^"]+)","(\d+)"/);
      if (m) map.set(Number(m[2]), m[1]);
    }
  } catch {
    // ignore
  }
  return map;
}

function listListeningPorts() {
  const entries = [];
  const seen = new Set();

  if (IS_WIN) {
    const procMap = getProcessMapWindows();
    try {
      const out = execSync("netstat -ano -p TCP", {
        encoding: "utf8",
        stdio: ["ignore", "pipe", "ignore"],
      });
      for (const line of out.split(/\r?\n/)) {
        const trimmed = line.trim();
        if (!trimmed.startsWith("TCP")) continue;
        const parts = trimmed.split(/\s+/);
        if (parts.length < 5) continue;
        const localAddr = parts[1];
        const state = parts[3];
        const pid = Number(parts[4]);
        if (state !== "LISTENING" || !pid) continue;

        const portMatch = localAddr.match(/:(\d+)$/);
        if (!portMatch) continue;
        const port = Number(portMatch[1]);
        const key = `${port}:${pid}`;
        if (seen.has(key)) continue;
        seen.add(key);

        entries.push({
          port,
          pid,
          process: procMap.get(pid) || "Bilinmiyor",
          address: localAddr,
        });
      }
    } catch {
      return [];
    }
  } else {
    try {
      const out = execSync("lsof -iTCP -sTCP:LISTEN -P -n", {
        encoding: "utf8",
        stdio: ["ignore", "pipe", "ignore"],
      });
      const lines = out.split(/\r?\n/).slice(1);
      for (const line of lines) {
        const parts = line.trim().split(/\s+/);
        if (parts.length < 9) continue;
        const procName = parts[0];
        const pid = Number(parts[1]);
        const addr = parts[8];
        const portMatch = addr.match(/:(\d+)$/);
        if (!portMatch || !pid) continue;
        const port = Number(portMatch[1]);
        const key = `${port}:${pid}`;
        if (seen.has(key)) continue;
        seen.add(key);
        entries.push({ port, pid, process: procName, address: addr });
      }
    } catch {
      return [];
    }
  }

  return entries.sort((a, b) => a.port - b.port);
}

function killPid(pid) {
  try {
    if (IS_WIN) {
      execSync(`taskkill /PID ${pid} /F`, { stdio: "ignore" });
    } else {
      process.kill(pid, "SIGKILL");
    }
    return true;
  } catch {
    return false;
  }
}

function printTable(entries) {
  if (entries.length === 0) {
    console.log("\x1b[93m  [!] Dinlemede açık TCP portu bulunamadı.\x1b[0m\n");
    return;
  }

  console.log("\x1b[95m  ┌───────┬──────────┬──────────────────────────┬─────────────────────┐");
  console.log("  │ PORT  │ PID      │ UYGULAMA                 │ ADRES               │");
  console.log("  ├───────┼──────────┼──────────────────────────┼─────────────────────┤\x1b[0m");
  for (const e of entries) {
    const portStr = String(e.port).padEnd(5);
    const pidStr = String(e.pid).padEnd(8);
    const procStr = e.process.slice(0, 24).padEnd(24);
    const addrStr = e.address.slice(0, 19).padEnd(19);
    console.log(
      `  │ \x1b[96m${portStr}\x1b[0m │ \x1b[93m${pidStr}\x1b[0m │ \x1b[92m${procStr}\x1b[0m │ ${addrStr} │`
    );
  }
  console.log("\x1b[95m  └───────┴──────────┴──────────────────────────┴─────────────────────┘\x1b[0m\n");
}

async function main() {
  const args = process.argv.slice(2);

  if (args.includes("--help") || args.includes("-h")) {
    banner();
    console.log("  Kullanım:");
    console.log("    node opifex_port_killer.js           # Etkileşimli mod");
    console.log("    node opifex_port_killer.js --list    # Sadece açık portları listele");
    console.log("    node opifex_port_killer.js 3000      # 3000 portunu doğrudan kapat\n");
    return;
  }

  banner();
  const entries = listListeningPorts();

  if (args.includes("--list") || args.includes("-l")) {
    printTable(entries);
    return;
  }

  const directPort = args.find((a) => /^\d+$/.test(a));
  if (directPort) {
    const portNum = Number(directPort);
    const matches = entries.filter((e) => e.port === portNum);
    if (matches.length === 0) {
      console.log(`\x1b[93m  [!] ${portNum} portunda çalışan uygulama bulunamadı.\x1b[0m`);
      return;
    }
    for (const m of matches) {
      const ok = killPid(m.pid);
      if (ok) {
        console.log(
          `\x1b[92m  [✓] Port ${m.port} kapatıldı: ${m.process} (PID: ${m.pid})\x1b[0m`
        );
      } else {
        console.log(
          `\x1b[91m  [✗] Kapatılamadı: ${m.process} (PID: ${m.pid}) — Yönetici yetkisi gerekebilir.\x1b[0m`
        );
      }
    }
    return;
  }

  printTable(entries);

  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
  });
  const ask = (q) => new Promise((r) => rl.question(q, r));

  while (true) {
    const answer = (
      await ask(
        "\x1b[96m  [>] Kapatılacak Port (veya 'r' yenile, 'q' çıkış): \x1b[0m"
      )
    )
      .trim()
      .toLowerCase();

    if (!answer || answer === "q") break;
    if (answer === "r") {
      banner();
      printTable(listListeningPorts());
      continue;
    }

    if (!/^\d+$/.test(answer)) {
      console.log("\x1b[91m  [!] Lütfen geçerli bir port numarası girin.\x1b[0m");
      continue;
    }

    const current = listListeningPorts();
    const matches = current.filter((e) => e.port === Number(answer));
    if (matches.length === 0) {
      console.log(`\x1b[93m  [!] ${answer} portunda dinleyen süreç bulunamadı.\x1b[0m`);
      continue;
    }

    for (const m of matches) {
      const ok = killPid(m.pid);
      if (ok) {
        console.log(
          `\x1b[92m  [✓] Port ${m.port} kapatıldı: ${m.process} (PID: ${m.pid})\x1b[0m`
        );
      } else {
        console.log(
          `\x1b[91m  [✗] Kapatılamadı: ${m.process} (PID: ${m.pid}) — Yönetici yetkisi gerekebilir.\x1b[0m`
        );
      }
    }
  }

  rl.close();
}

main().catch((err) => {
  console.error("\x1b[91m  [!] Hata:\x1b[0m", err.message);
  process.exit(1);
});
