import './app.css';
import { mount } from 'svelte';
import App from './App.svelte';

// Yangi versiya joylanganda eski vkladka o'chirilgan qismlarni so'rasa — sahifani bir marta yangilaymiz
addEventListener('vite:preloadError', (e) => {
  try {
    const last = +sessionStorage.getItem('kl.reloadAt') || 0;
    if (Date.now() - last > 10000) {
      sessionStorage.setItem('kl.reloadAt', String(Date.now()));
      e.preventDefault();
      location.reload();
    }
  } catch (_) {}
});

const target = document.getElementById('app');
target.textContent = '';
const app = mount(App, { target });

// Service Worker: ilova va Python fayllarini keshlaydi (oflayn va sekin internet uchun)
if ('serviceWorker' in navigator && location.protocol !== 'file:') {
  addEventListener('load', () => navigator.serviceWorker.register('./sw.js').catch(() => {}));
}
export default app;
