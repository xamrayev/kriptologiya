<script>
  // Yengil Python muharriri: textarea + rang berish qatlami (tashqi kutubxonasiz, ~0 KB trafik)
  let { value = $bindable(''), onrun = null, rows = 10, readonly = false } = $props();
  let ta;
  let pre;
  let gut;

  const KW = new Set('False None True and as assert async await break class continue def del elif else except finally for from global if import in is lambda nonlocal not or pass raise return try while with yield'.split(' '));
  const BI = new Set('print len range str int float list dict set tuple ord chr enumerate zip sorted sum min max abs pow divmod isinstance map filter any all open round bytes bytearray hex bin format reversed super type input'.split(' '));

  function esc(s) {
    return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }
  const RE = /(#[^\n]*)|([rbfRBF]{0,2}(?:"""[\s\S]*?(?:"""|$)|'''[\s\S]*?(?:'''|$)|"(?:\\.|[^"\\\n])*"?|'(?:\\.|[^'\\\n])*'?))|(\b\d+(?:\.\d+)?\b)|([A-Za-z_][A-Za-z0-9_]*)/g;
  function highlight(src) {
    let out = '';
    let last = 0;
    let prevDef = false;
    src.replace(RE, (m, com, str, num, id, idx) => {
      out += esc(src.slice(last, idx));
      last = idx + m.length;
      if (com) out += `<span class="c">${esc(m)}</span>`;
      else if (str) out += `<span class="s">${esc(m)}</span>`;
      else if (num) out += `<span class="n">${m}</span>`;
      else if (KW.has(m)) out += `<span class="k">${m}</span>`;
      else if (prevDef) out += `<span class="f">${m}</span>`;
      else if (BI.has(m)) out += `<span class="b">${m}</span>`;
      else out += m;
      prevDef = id && (m === 'def' || m === 'class');
      return m;
    });
    out += esc(src.slice(last));
    return out + '\n';
  }
  let html = $derived(highlight(value));
  let lines = $derived(value.split('\n').length);

  function sync() {
    if (pre && ta) {
      pre.scrollTop = ta.scrollTop;
      pre.scrollLeft = ta.scrollLeft;
      if (gut) gut.scrollTop = ta.scrollTop;
    }
  }
  function keydown(e) {
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
      e.preventDefault();
      onrun?.();
      return;
    }
    if (e.key === 'Tab' && !readonly) {
      e.preventDefault();
      const s = ta.selectionStart, en = ta.selectionEnd;
      if (e.shiftKey) {
        const ls = value.lastIndexOf('\n', s - 1) + 1;
        if (value.slice(ls, ls + 4) === '    ') {
          value = value.slice(0, ls) + value.slice(ls + 4);
          requestAnimationFrame(() => ta.setSelectionRange(Math.max(ls, s - 4), Math.max(ls, en - 4)));
        }
        return;
      }
      value = value.slice(0, s) + '    ' + value.slice(en);
      requestAnimationFrame(() => ta.setSelectionRange(s + 4, s + 4));
    }
    if (e.key === 'Enter' && !e.shiftKey && !readonly) {
      // avtomatik chekinish
      const s = ta.selectionStart;
      const ls = value.lastIndexOf('\n', s - 1) + 1;
      const line = value.slice(ls, s);
      let ind = line.match(/^ */)[0];
      if (/:\s*$/.test(line)) ind += '    ';
      e.preventDefault();
      value = value.slice(0, s) + '\n' + ind + value.slice(ta.selectionEnd);
      requestAnimationFrame(() => {
        ta.setSelectionRange(s + 1 + ind.length, s + 1 + ind.length);
      });
    }
  }
</script>

<div class="ed" style="height: calc({Math.min(Math.max(rows, lines), 22)} * 1.5em + 1.2em)">
  <div class="gutter" bind:this={gut} aria-hidden="true">{#each Array(lines) as _, i}<div>{i + 1}</div>{/each}</div>
  <div class="area">
    <pre bind:this={pre} aria-hidden="true">{@html html}</pre>
    <textarea
      bind:this={ta}
      bind:value
      onscroll={sync}
      onkeydown={keydown}
      spellcheck="false"
      autocapitalize="off"
      autocomplete="off"
      {readonly}
      aria-label="Python kodi"
    ></textarea>
  </div>
</div>

<style>
  .ed {
    display: flex;
    background: var(--code-bg);
    color: var(--code-text);
    border-radius: 8px 8px 0 0;
    font-family: var(--mono);
    font-size: 0.9rem;
    line-height: 1.5;
    overflow: hidden;
  }
  .gutter {
    padding: 0.6em 0.5em;
    color: #5c6b7a;
    text-align: right;
    user-select: none;
    min-width: 2.6em;
    border-right: 1px solid #1e2a36;
    overflow: hidden;
  }
  .area { position: relative; flex: 1; min-width: 0; }
  pre, textarea {
    margin: 0;
    padding: 0.6em 0.8em;
    font: inherit;
    line-height: inherit;
    white-space: pre;
    tab-size: 4;
    position: absolute;
    inset: 0;
    overflow: auto;
    border: 0;
    border-radius: 0;
  }
  pre { pointer-events: none; overflow: hidden; }
  textarea {
    background: transparent;
    color: transparent;
    caret-color: #fff;
    resize: none;
    outline: none;
  }
  textarea::selection { background: rgba(90, 162, 238, 0.35); }
  pre :global(.k) { color: #ff7b72; }
  pre :global(.s) { color: #a5d6ff; }
  pre :global(.c) { color: #8b949e; font-style: italic; }
  pre :global(.n) { color: #79c0ff; }
  pre :global(.f) { color: #d2a8ff; }
  pre :global(.b) { color: #ffa657; }
</style>
