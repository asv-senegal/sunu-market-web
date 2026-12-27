/** Drapeau d'un pays (flag-icons, licence MIT). Décoratif : le nom ou l'indicatif est toujours écrit à côté. */
export const Drapeau = ({ code, className = 'w-6 h-[18px]' }: { code: string; className?: string }) => (
  <img src={`/drapeaux/${code.toLowerCase()}.svg`} alt="" width={24} height={18} loading="lazy" decoding="async" className={`shrink-0 rounded-[2px] object-cover ring-1 ring-black/10 ${/\bw-/.test(className) ? '' : 'w-6 h-[18px]'} ${className}`} />
);
