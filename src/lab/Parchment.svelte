<script>
  // Qadimiy yozuv materiali ko'rinishi: ostracon (sopol), scroll (o'ram), leather (charm lenta), paper, parchment
  let { text, material = 'parchment', title = '', solved = false, highlight = false } = $props();
</script>

<figure class="p {material}" class:solved class:highlight>
  {#if title}<figcaption>{title}</figcaption>{/if}
  <div class="txt">{text}</div>
  {#if solved}<div class="seal" aria-label="O'qildi">✓</div>{/if}
</figure>

<style>
  .p {
    position: relative;
    margin: 0.6rem 0;
    padding: 1.2rem 1.5rem;
    color: #3b2a17;
    font-family: Georgia, 'Times New Roman', 'Noto Serif', serif;
    font-size: 1.08rem;
    line-height: 1.75;
    letter-spacing: 0.06em;
    word-break: break-word;
    background:
      radial-gradient(ellipse at 20% 15%, rgba(255, 255, 255, 0.35), transparent 55%),
      radial-gradient(ellipse at 85% 90%, rgba(120, 70, 20, 0.22), transparent 60%),
      linear-gradient(180deg, #f1dfb6, #e5c98f);
    box-shadow: inset 0 0 40px rgba(110, 70, 20, 0.35), 0 3px 10px rgba(0, 0, 0, 0.18);
    border-radius: 4px;
  }
  figcaption { font-family: system-ui, sans-serif; font-size: 0.72rem; text-transform: uppercase; letter-spacing: 0.1em; color: #7a5a2e; margin-bottom: 0.4rem; }
  .txt { white-space: pre-wrap; }
  .scroll { border-radius: 2px; border-left: 14px solid #b48a4f; border-right: 14px solid #b48a4f; }
  .ostracon {
    background: radial-gradient(ellipse at 30% 30%, #e7a774, #b8693a 75%);
    color: #2a160a;
    border-radius: 42% 58% 47% 53% / 18% 22% 78% 82%;
    padding: 1.6rem 2rem;
    box-shadow: inset 0 0 30px rgba(60, 20, 0, 0.45), 0 3px 10px rgba(0, 0, 0, 0.25);
  }
  .leather {
    background: repeating-linear-gradient(90deg, #8a5a32 0 3px, #7c4f2b 3px 6px);
    color: #f6e3c4;
    font-family: var(--mono);
    letter-spacing: 0.25em;
    border-top: 3px dashed #c99b66;
    border-bottom: 3px dashed #c99b66;
    border-radius: 0;
  }
  .leather figcaption { color: #e7c99a; }
  .paper { background: repeating-linear-gradient(180deg, #f7f0de 0 1.7rem, #d9cfb8 1.7rem calc(1.7rem + 1px)), #f7f0de; font-style: italic; }
  .solved { outline: 3px solid #2f7d4a; }
  .highlight { color: #14361f; }
  .seal { position: absolute; right: -10px; top: -14px; width: 46px; height: 46px; border-radius: 50%; background: radial-gradient(circle at 35% 35%, #d9443a, #8e1a14); color: #fff; display: grid; place-items: center; font-size: 1.4rem; box-shadow: 0 2px 6px rgba(0, 0, 0, 0.35); }
</style>
