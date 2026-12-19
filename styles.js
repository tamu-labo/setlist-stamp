const SLS_CSS = `
:host { display: block; margin: 0 0 16px; }
.sls-root {
  --bg: #0f0f0f; --surface: #1a1a1a; --sel: #181818; --hover: #181818;
  --line: #272727; --line-soft: #1f1f1f; --frame: #303030; --field-line: #3a3a3a; --field: #0f0f0f;
  --text: #f1f1f1; --text2: #aaaaaa; --text3: #717171;
  --accent: #3ea6ff; --warn: #f0b35a;
  --primary: #f1f1f1; --on-primary: #0f0f0f; --on-primary-sub: #606060;
  --ghost-hover: #272727; --seg-on: #3a3a3a;
  --ease: cubic-bezier(.2, 0, 0, 1);
  color-scheme: dark;
  box-sizing: border-box;
  background: var(--bg); color: var(--text);
  font-family: Roboto, "Noto Sans JP", "Yu Gothic UI", "Hiragino Sans", Meiryo, system-ui, sans-serif;
  font-size: 14px; line-height: normal; text-align: left;
}
.sls-root[data-theme="light"] {
  --bg: #f7f7f8; --surface: #ececee; --sel: #efeff1; --hover: #f0f0f2;
  --line: #e2e2e5; --line-soft: #eaeaec; --frame: #dedee2; --field-line: #cfd0d4; --field: #ffffff;
  --text: #1d1d1f; --text2: #5f6064; --text3: #86878c;
  --accent: #065fd4; --warn: #a15c00;
  --primary: #36383c; --on-primary: #ffffff; --on-primary-sub: #a9abb0;
  --ghost-hover: #e4e4e7; --seg-on: #e0e0e4;
  color-scheme: light;
}
.sls-root *, .sls-root *::before, .sls-root *::after { box-sizing: border-box; }
.sls-root.embedded { border: 1px solid var(--frame); border-radius: 12px; overflow: hidden; }
.sls-root.side { height: 100%; display: flex; flex-direction: column; }
:where(.sls-root) button { font: inherit; color: inherit; cursor: pointer; margin: 0; }
:where(.sls-root) input { font: inherit; color: var(--text); margin: 0; }
.sls-root svg { display: block; }
.sls-root [hidden] { display: none !important; }
.sls-root :focus-visible { outline: 2px solid var(--accent); outline-offset: 1px; }
.sls-root input:focus { outline: none; border-color: var(--accent) !important; }
.mono { font-family: "Roboto Mono", "Cascadia Mono", Consolas, "BIZ UDGothic", monospace; }

.ib { width: 34px; height: 34px; border: none; background: none; color: var(--text2); border-radius: 4px; display: flex; align-items: center; justify-content: center; flex-shrink: 0; padding: 0; }
.ib:hover { background: var(--ghost-hover); color: var(--text); }

.pane { display: flex; flex-direction: column; min-height: 0; }
.side .pane { flex: 1; }
.bar { height: 52px; flex-shrink: 0; padding: 0 8px 0 16px; display: flex; align-items: center; justify-content: space-between; }
.bar-l { display: flex; align-items: baseline; gap: 10px; }
.bar-r { display: flex; gap: 2px; }
.bar .ib { width: 36px; height: 36px; }
.h { font-size: 16px; font-weight: 700; }
.sub { font-size: 14px; color: var(--text2); }
.sub3 { font-size: 13px; color: var(--text3); }
.fold svg { transition: transform 200ms var(--ease); }
.collapsed .fold svg { transform: rotate(180deg); }

.body-wrap { display: grid; grid-template-rows: 1fr; border-top: 1px solid var(--line); transition: grid-template-rows 200ms var(--ease); }
.collapsed .body-wrap { grid-template-rows: 0fr; border-top-color: transparent; }
.side .body-wrap { flex: 1; min-height: 0; }
.body-clip { overflow: hidden; min-height: 0; }
.body { display: flex; flex-direction: column; min-height: 0; }
.side .body { height: 100%; }

.top { padding: 12px 16px; display: flex; flex-direction: column; gap: 10px; flex-shrink: 0; }
.add { height: 44px; border: none; border-radius: 4px; background: var(--primary); color: var(--on-primary) !important; display: flex; align-items: center; justify-content: space-between; padding: 0 14px 0 12px; }
.add-l { display: flex; align-items: center; gap: 8px; font-size: 14px; font-weight: 700; }
.add-r { display: flex; align-items: baseline; gap: 8px; }
.add-r .mono { font-size: 14px; font-weight: 500; }
.add-sub { font-size: 12px; color: var(--on-primary-sub); }
.add.ad { background: var(--surface); color: var(--text2) !important; }
.msg { margin: 0; font-size: 13px; color: var(--warn); }

.list { overflow-y: auto; border-bottom: 1px solid var(--line); max-height: 420px; }
.list .row:last-child { border-bottom: none; }
.side .list { flex: 1; min-height: 0; max-height: none; }
.hint { margin: 0; padding: 20px 16px; font-size: 13px; color: var(--text3); line-height: 1.7; }

.row { display: grid; grid-template-rows: 1fr; border-bottom: 1px solid var(--line-soft); transition: grid-template-rows 200ms var(--ease), background-color 160ms ease; }
.row.collapsed-row { grid-template-rows: 0fr; border-bottom-color: transparent; }
.row.open { background: var(--sel); }
.row-in { overflow: hidden; min-height: 0; }
.spacer { height: 28px; padding: 0 16px; display: flex; align-items: center; gap: 10px; border-bottom: 1px solid var(--line-soft); }
.spacer::before, .spacer::after { content: ""; flex: 1; border-top: 1px dashed var(--field-line); }
.spacer span { font-size: 11px; color: var(--text3); }
.spacer.manual span { color: var(--text2); }
.wrap { display: grid; transition: grid-template-rows 200ms var(--ease), opacity 160ms ease; }
.clip { overflow: hidden; min-height: 0; }
.head-wrap { grid-template-rows: 1fr; opacity: 1; }
.drawer-wrap { grid-template-rows: 0fr; opacity: 0; }
.row.open .head-wrap { grid-template-rows: 0fr; opacity: 0; }
.row.open .drawer-wrap { grid-template-rows: 1fr; opacity: 1; }

.head { min-height: 56px; padding: 10px 16px; display: grid; grid-template-columns: 76px minmax(0, 1fr); column-gap: 12px; align-items: center; cursor: pointer; }
.head:hover { background: var(--hover); }
.head:focus-visible { outline-offset: -2px; }
.tm { font-size: 14px; color: var(--accent) !important; background: none; border: none; padding: 0; text-align: left; justify-self: start; }
.tm:hover { text-decoration: underline; }
.info { display: flex; flex-direction: column; gap: 2px; min-width: 0; }
.title { font-size: 15px; font-weight: 500; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.meta { font-size: 13px; color: var(--text2); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.warn { font-size: 15px; font-weight: 500; color: var(--warn); }
.other { display: flex; align-items: center; gap: 8px; min-width: 0; }
.tag { flex-shrink: 0; height: 20px; padding: 0 6px; border: 1px solid var(--field-line); border-radius: 3px; font-size: 11px; color: var(--text2); display: flex; align-items: center; }
.other-t { font-size: 14px; color: var(--text2); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }

.drawer { padding: 12px 16px 14px; display: flex; flex-direction: column; gap: 10px; }
.drawer-top, .drawer-mid { display: flex; align-items: center; justify-content: space-between; gap: 8px; }
.acts { display: flex; gap: 2px; }
.stepper { display: flex; align-items: center; height: 34px; border: 1px solid var(--field-line); border-radius: 4px; background: var(--field); }
.stepper button { width: 34px; height: 32px; border: none; background: none; border-radius: 3px; display: flex; align-items: center; justify-content: center; padding: 0; }
.stepper button:hover { background: var(--ghost-hover); }
.stepper .val { min-width: 70px; text-align: center; font-size: 14px; font-weight: 500; color: var(--accent); }
.seg { display: flex; background: var(--field); border: 1px solid var(--field-line); border-radius: 4px; padding: 2px; }
.seg button { height: 28px; padding: 0 14px; border: none; border-radius: 3px; background: none; color: var(--text2); font-size: 13px; }
.seg button[aria-pressed="true"] { background: var(--seg-on); color: var(--text); }
.chk { display: flex; align-items: center; gap: 8px; font-size: 13px; cursor: pointer; margin-left: auto; }
.chk input { width: 16px; height: 16px; accent-color: var(--accent); cursor: pointer; }
.fields { display: flex; flex-direction: column; gap: 8px; }
.fields:empty { display: none; }
.fields input { width: 100%; height: 36px; background: var(--field); border: 1px solid var(--field-line); border-radius: 4px; font-size: 14px; padding: 0 12px; }
.fields input.main { height: 40px; font-size: 15px; }

.toast { margin: 12px; min-height: 44px; padding: 0 8px 0 14px; border-radius: 4px; background: var(--line); display: flex; align-items: center; justify-content: space-between; gap: 8px; }
.toast span { font-size: 14px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.toast button { height: 32px; padding: 0 10px; border: none; border-radius: 4px; background: none; color: var(--accent) !important; font-size: 14px; font-weight: 500; flex-shrink: 0; }
.toast button:hover { background: var(--ghost-hover); }

.export { flex-shrink: 0; border-top: 1px solid var(--line); padding: 12px 16px 16px; display: flex; flex-direction: column; gap: 10px; }
.exhead { display: flex; align-items: center; justify-content: space-between; font-size: 13px; font-weight: 500; color: var(--text2); }
.exhead button { border: none; background: none; padding: 0; color: var(--accent) !important; font-size: 13px; }
.exhead button:hover { text-decoration: underline; }
pre { margin: 0; min-height: 42px; max-height: 150px; overflow: auto; font-size: 13px; line-height: 1.7; white-space: pre-wrap; background: var(--surface); border-radius: 4px; padding: 10px 12px; color: var(--text); }
.copy { height: 40px; border: none; border-radius: 4px; background: var(--line); font-size: 14px; font-weight: 500; display: flex; align-items: center; justify-content: center; gap: 8px; }
.copy:hover { background: var(--field-line); }

.popped-box { padding: 16px; border-top: 1px solid var(--line); display: flex; align-items: center; justify-content: space-between; gap: 12px; }
.popped-box span { font-size: 14px; color: var(--text2); }
.popped-box button { height: 36px; padding: 0 14px; border: 1px solid var(--field-line); border-radius: 4px; background: none; font-size: 14px; flex-shrink: 0; }
.popped-box button:hover { background: var(--ghost-hover); }
.empty { flex: 1; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 6px; padding: 24px; text-align: center; }
.empty p { margin: 0; }

@media (prefers-reduced-motion: reduce) {
  .row, .wrap, .body-wrap, .fold svg { transition: none; }
}
`;
