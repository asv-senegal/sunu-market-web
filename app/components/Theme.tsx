// Thème clair ou sombre : celui de l'appareil par défaut, puis le choix du visiteur, gardé sur son appareil
import { useTr } from '~/lib/i18n';
import { useEffect, useState } from 'react';
import { Moon, Sun } from 'lucide-react';

// Exécuté dans l'en-tête de la page, avant le premier affichage : pas d'éclair blanc en mode sombre
export const THEME_HEAD_SCRIPT = `(function(){var d=document.documentElement,m=matchMedia('(prefers-color-scheme: dark)');
function a(){var t=null;try{t=localStorage.getItem('tsena-theme')}catch(e){}d.dataset.theme=t==='dark'||t==='light'?t:(m.matches?'dark':'light')}
a();m.addEventListener('change',a)})();`;

export function ThemeButton({ className = '', label = false }: { className?: string; label?: boolean }) {
  const { tr } = useTr();
  const [dark, setDark] = useState(false);
  useEffect(() => { setDark(document.documentElement.dataset.theme === 'dark'); }, []);
  const toggle = () => {
    const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
    document.documentElement.dataset.theme = next;
    try { localStorage.setItem('tsena-theme', next); } catch { /* navigation privée */ }
    setDark(next === 'dark');
  };
  const Icon = dark ? Sun : Moon;
  const text = dark ? tr('Passer en mode clair') : tr('Passer en mode sombre');
  return (
    <button type="button" onClick={toggle} aria-label={text} title={text}
      className={className || 'size-11 rounded-full flex items-center justify-center text-ink-2 hover:bg-sable transition-colors'}>
      <Icon className="size-5" />{label && (dark ? tr('Mode Clair') : tr('Mode Sombre'))}
    </button>
  );
}
