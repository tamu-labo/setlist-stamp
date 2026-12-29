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
  --fs-1: 12px; --fs-2: 13px; --fs-3: 14px; --fs-4: 16px;
  --h-1: 28px; --h-2: 36px; --h-3: 44px;
  --r-1: 4px; --r-3: 12px;
  color-scheme: dark;
  box-sizing: border-box;
  background: var(--bg); color: var(--text);
  font-family: Roboto, "Noto Sans JP", "Yu Gothic UI", "Hiragino Sans", Meiryo, system-ui, sans-serif;
  font-size: var(--fs-3); line-height: normal; text-align: left;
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
.sls-root.embedded { border: 1px solid var(--frame); border-radius: var(--r-3); overflow: hidden; }
.sls-root.side { height: 100%; display: flex; flex-direction: column; }
:where(.sls-root) button { font: inherit; color: inherit; cursor: pointer; margin: 0; }
:where(.sls-root) input { font: inherit; color: var(--text); margin: 0; }
.sls-root svg { display: block; }
.sls-root [hidden] { display: none !important; }
.sls-root :focus-visible { outline: 2px solid var(--accent); outline-offset: 1px; }
.sls-root input:focus { outline: none; border-color: var(--accent) !important; }
.mono { font-family: "Roboto Mono", "Cascadia Mono", Consolas, "BIZ UDGothic", monospace; }

.ib { width: var(--h-2); height: var(--h-2); border: none; background: none; color: var(--text2); border-radius: var(--r-1); display: flex; align-items: center; justify-content: center; flex-shrink: 0; padding: 0; }
.ib:hover { background: var(--ghost-hover); color: var(--text); }

.pane { display: flex; flex-direction: column; min-height: 0; }
.side .pane { flex: 1; }
.bar { height: 48px; flex-shrink: 0; padding: 0 8px 0 16px; display: flex; align-items: center; justify-content: space-between; container-type: inline-size; }
.bar-l { display: flex; align-items: baseline; gap: 8px; min-width: 0; }
.bar-l > * { white-space: nowrap; }
.bar-l > .h { flex-shrink: 0; }
.bar-l > .sub { min-width: 0; overflow: hidden; text-overflow: ellipsis; }
.bar-l > .sub3 { flex-shrink: 0; }
@container (max-width: 340px) { .bar-l > .sub3 { display: none; } }
.bar-r { display: flex; gap: 4px; flex-shrink: 0; }
.h { font-size: var(--fs-4); font-weight: 700; }
.vt { margin: -4px 0 0; padding: 0 16px 12px; font-size: var(--fs-2); color: var(--text2); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.sub { font-size: var(--fs-3); color: var(--text2); }
.sub3 { font-size: var(--fs-2); color: var(--text3); }
.fold svg { transition: transform 200ms var(--ease); }
.collapsed .fold svg { transform: rotate(180deg); }

.body-wrap { display: grid; grid-template-rows: 1fr; border-top: 1px solid var(--line); transition: grid-template-rows 200ms var(--ease); }
.collapsed .body-wrap { grid-template-rows: 0fr; border-top-color: transparent; }
.side .body-wrap { flex: 1; min-height: 0; }
.body-clip { overflow: hidden; min-height: 0; }
.body { display: flex; flex-direction: column; min-height: 0; }
.side .body { height: 100%; }

.top { padding: 12px 16px; display: flex; flex-direction: column; gap: 12px; flex-shrink: 0; }
.add { height: var(--h-3); border: none; border-radius: var(--r-1); background: var(--primary); color: var(--on-primary) !important; display: flex; align-items: center; justify-content: space-between; padding: 0 16px 0 12px; }
.add-l { display: flex; align-items: center; gap: 8px; font-size: var(--fs-3); font-weight: 700; }
.add-l .mono { font-weight: 500; }
.add-sub { font-size: var(--fs-1); color: var(--on-primary-sub); }
.add.ad { background: var(--surface); color: var(--text2) !important; }
.msg { margin: 0; font-size: var(--fs-2); color: var(--warn); }

.list { overflow-y: auto; border-bottom: 1px solid var(--line); max-height: 420px; }
.list .row:last-child { border-bottom: none; }
.side .list { flex: 1; min-height: 0; max-height: none; }
.hint { margin: 0; padding: 24px 16px; font-size: var(--fs-2); color: var(--text3); line-height: 1.7; }

.row { position: relative; display: grid; grid-template-rows: 1fr; border-bottom: 1px solid var(--line-soft); transition: grid-template-rows 200ms var(--ease), background-color 160ms ease; }
.row.collapsed-row { grid-template-rows: 0fr; border-bottom-color: transparent; }
.row.open { background: var(--sel); }
.row-in { overflow: hidden; min-height: 0; }
.spacer { height: 32px; padding: 0 16px; display: flex; align-items: center; gap: 12px; border-bottom: 1px solid var(--line-soft); }
.spacer::before, .spacer::after { content: ""; flex: 1; border-top: 1px dashed var(--field-line); }
.spacer span { font-size: var(--fs-1); color: var(--text3); }
.spacer.manual span { color: var(--text2); }
.sp-c { display: flex; align-items: center; gap: 4px; }
.sp-c .ib { width: var(--h-1); height: var(--h-1); }
.gap-add { position: absolute; left: 0; right: 0; top: -8px; height: 16px; z-index: 2; border: none; background: none; padding: 0; display: flex; align-items: center; justify-content: center; opacity: 0; transition: opacity 120ms ease; }
.gap-add::before { content: ""; position: absolute; left: 16px; right: 16px; top: 50%; border-top: 1px dashed var(--accent); }
.gap-add span { position: relative; padding: 0 8px; background: var(--bg); color: var(--accent); font-size: var(--fs-1); line-height: 16px; }
.gap-add:hover, .gap-add:focus-visible { opacity: 1; }
.wrap { display: grid; }
.clip { overflow: hidden; min-height: 0; }
.drawer-wrap, .row.open .head-wrap { display: none; }
.row.open .drawer-wrap { display: grid; }

.head { min-height: 56px; padding: 12px 16px; display: grid; grid-template-columns: 76px minmax(0, 1fr); column-gap: 12px; align-items: center; cursor: pointer; }
.head:hover { background: var(--hover); }
.head:focus-visible { outline-offset: -2px; }
.tm { font-size: var(--fs-3); color: var(--accent) !important; background: none; border: none; padding: 0; text-align: left; justify-self: start; }
.tm:hover { text-decoration: underline; }
.info { display: grid; grid-template-columns: 24px minmax(0, 1fr); gap: 4px 0; align-items: baseline; min-width: 0; }
.info .meta { grid-column: 2; }
.no { font-size: var(--fs-2); color: var(--text3); font-variant-numeric: tabular-nums; }
.title { font-size: var(--fs-3); font-weight: 500; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.meta { font-size: var(--fs-2); color: var(--text2); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.warn { font-size: var(--fs-3); font-weight: 500; color: var(--warn); }
.other-t { font-size: var(--fs-3); color: var(--text2); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }

.drawer { padding: 12px 16px 16px; display: flex; flex-direction: column; gap: 12px; container-type: inline-size; }
.drawer-top, .drawer-mid { display: flex; align-items: center; justify-content: space-between; gap: 8px; }
.dt-l { display: flex; align-items: center; gap: 8px; }
.acts { display: flex; gap: 4px; }
.stepper { display: flex; align-items: center; height: var(--h-2); border: 1px solid var(--field-line); border-radius: var(--r-1); background: var(--field); }
.stepper button { height: 100%; aspect-ratio: 1; border: none; background: none; border-radius: var(--r-1); display: flex; align-items: center; justify-content: center; padding: 0; }
.stepper button:hover { background: var(--ghost-hover); }
.stepper .val { width: 72px; height: 100%; padding: 0; border: none; border-radius: var(--r-1); background: none; text-align: center; font-size: var(--fs-3); font-weight: 500; color: var(--accent); }
.stepper .val:focus { outline: 1px solid var(--accent); outline-offset: -1px; }
.play { height: var(--h-2); padding: 0 12px 0 8px; border: 1px solid var(--field-line); border-radius: var(--r-1); background: none; display: flex; align-items: center; gap: 4px; font-size: var(--fs-2); white-space: nowrap; flex-shrink: 0; }
.play:hover { background: var(--ghost-hover); }
.seg { display: flex; height: var(--h-2); background: var(--field); border: 1px solid var(--field-line); border-radius: var(--r-1); padding: 2px; }
.seg button { height: 100%; padding: 0 12px; border: none; border-radius: var(--r-1); background: none; color: var(--text2); font-size: var(--fs-2); }
.seg button[aria-pressed="true"] { color: var(--text); }
.seg[data-slide] { position: relative; }
.seg[data-slide] button { position: relative; z-index: 1; transition: color 200ms ease; }
.seg-ind { position: absolute; top: 2px; bottom: 2px; left: 0; border-radius: var(--r-1); background: var(--seg-on); opacity: 0; pointer-events: none; }
.seg-anim .seg-ind { transition: transform 200ms cubic-bezier(.2, 0, 0, 1), width 200ms cubic-bezier(.2, 0, 0, 1); }
@media (prefers-reduced-motion: reduce) { .seg-anim .seg-ind, .seg[data-slide] button { transition: none; } }
.fields { display: flex; flex-direction: column; gap: 8px; }
.fields:empty { display: none; }
.fields input { width: 100%; height: var(--h-2); background: var(--field); border: 1px solid var(--field-line); border-radius: var(--r-1); font-size: var(--fs-3); padding: 0 12px; }

.toast { margin: 12px; min-height: var(--h-3); padding: 0 4px 0 16px; border-radius: var(--r-1); background: var(--line); display: flex; align-items: center; justify-content: space-between; gap: 8px; }
.toast > span { display: flex; min-width: 0; font-size: var(--fs-3); }
.toast > span span { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.toast .tail { flex-shrink: 0; }
.toast button { height: var(--h-2); padding: 0 12px; border: none; border-radius: var(--r-1); background: none; color: var(--accent) !important; font-size: var(--fs-3); font-weight: 500; flex-shrink: 0; }
.toast button:hover { background: var(--ghost-hover); }

.export { flex-shrink: 0; border-top: 1px solid var(--line); padding: 12px 16px 16px; display: flex; flex-direction: column; gap: 12px; }
.exhead { display: flex; align-items: center; justify-content: space-between; font-size: var(--fs-2); font-weight: 500; color: var(--text2); }
.exhead button { border: none; background: none; padding: 0; color: var(--accent) !important; font-size: var(--fs-2); }
.exhead button:hover { text-decoration: underline; }
pre { margin: 0; min-height: var(--h-3); max-height: 152px; overflow: auto; font-size: var(--fs-2); line-height: 1.7; white-space: pre-wrap; background: var(--surface); border-radius: var(--r-1); padding: 12px; color: var(--text); }
.copy { height: var(--h-3); border: none; border-radius: var(--r-1); background: var(--line); font-size: var(--fs-3); font-weight: 500; display: flex; align-items: center; justify-content: center; gap: 8px; }
.copy:hover { background: var(--field-line); }

.popped-box { padding: 16px; border-top: 1px solid var(--line); display: flex; align-items: center; justify-content: space-between; gap: 12px; }
.popped-box span { font-size: var(--fs-3); color: var(--text2); }
.popped-box button { height: var(--h-2); padding: 0 12px; border: 1px solid var(--field-line); border-radius: var(--r-1); background: none; font-size: var(--fs-3); flex-shrink: 0; }
.popped-box button:hover { background: var(--ghost-hover); }
.empty { flex: 1; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 8px; padding: 24px; text-align: center; }
.empty p { margin: 0; text-wrap: balance; }

.compact .head { min-height: 36px; padding: 6px 16px; }
.compact .info { display: flex; align-items: baseline; }
.compact .info .no { width: 24px; flex-shrink: 0; }
.compact .info .title, .compact .info .warn { flex: 0 1 auto; min-width: 0; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.compact .info .meta { flex: 1 1 0; min-width: 0; margin-left: 12px; }
.compact .spacer { height: 24px; }
.compact .top { padding: 8px 16px; }
.compact .add { height: var(--h-2); }
@container (max-width: 340px) {
  .play { width: var(--h-2); padding: 0; justify-content: center; }
  .play span { display: none; }
}

/* 押している間だけ少し縮める。::after は、縮んだぶん端が外れてクリックが抜けるのを防ぐ */
@media (prefers-reduced-motion: no-preference) {
  :is(.ib, .add, .play, .copy, .stepper button, .toast button, .popped-box button) { transition: transform 100ms var(--ease); }
  :is(.ib, .add, .play, .copy, .stepper button, .toast button, .popped-box button):active:not(:disabled) { transform: scale(.97); }
  :is(.ib, .stepper button):active:not(:disabled) { transform: scale(.9); }
  :is(.ib, .add, .play, .copy, .stepper button, .toast button, .popped-box button):active:not(:disabled)::after { content: ""; position: absolute; inset: -6%; }
}

@media (prefers-reduced-motion: reduce) {
  .row, .body-wrap, .fold svg { transition: none; }
}
`;
