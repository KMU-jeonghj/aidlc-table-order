// `bun run dev`: API 서버와 Vite 개발 화면을 함께 켠다.
// `bun run --parallel`은 Windows에서 Ctrl+C를 눌러도 끝나지 않아 쓰지 않는다.
// 두 프로세스가 같은 콘솔을 쓰므로 Ctrl+C는 양쪽에 함께 전달된다.

const commands = [
  ['--watch', 'src/server/index.ts'],
  ['--bun', 'vite'],
];

const children = commands.map((args) =>
  Bun.spawn([process.execPath, ...args], {
    stdin: 'inherit',
    stdout: 'inherit',
    stderr: 'inherit',
  }),
);

// 한쪽만 남아 있으면 앱이 동작하지 않으므로 하나가 끝나면 나머지도 끝낸다.
const exitCode = await Promise.race(children.map((child) => child.exited));
for (const child of children) {
  child.kill();
}
await Promise.all(children.map((child) => child.exited));
process.exit(exitCode);
