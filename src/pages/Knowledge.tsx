import { useState } from 'preact/hooks';
import { TIPS, type Tip } from '../data/tips';
import { Icon } from '../components/Icon';

const CATS: ('Todas' | Tip['category'])[] = ['Todas', 'Corpo', 'Mente', 'Sono', 'Respiração', 'Alimentação', 'Movimento', 'Natureza', 'PICS'];

export function Knowledge() {
  const [cat, setCat] = useState<(typeof CATS)[number]>('Todas');
  const list = TIPS.filter((t) => cat === 'Todas' || t.category === cat);

  return (
    <div class="page">
      <header class="page-head">
        <div>
          <h1>Aprender</h1>
          <p>Conhecimento e recursos sobre saúde, com fontes confiáveis.</p>
        </div>
      </header>

      <div class="chips-scroll" role="tablist" aria-label="Categorias">
        {CATS.map((c) => (
          <button key={c} type="button" role="tab" aria-selected={cat === c} class={`filter ${cat === c ? 'is-on' : ''}`} onClick={() => setCat(c)}>
            {c}
          </button>
        ))}
      </div>

      <div class="section">
        {list.length === 0 && <p class="muted">Novos conteúdos desta categoria chegam em breve.</p>}
        {list.map((t) => (
          <details key={t.id} class="card article">
            <summary>
              <span class="chip">{t.category}</span>
              <strong>{t.title}</strong>
            </summary>
            <p class="muted">{t.info}</p>
            <p class="tip__action">
              <Icon name="sparkle" size={18} /> {t.action}
            </p>
            <p class="tip__source">Fonte: {t.source}</p>
          </details>
        ))}
      </div>

      <section class="section">
        <h2 class="section-title">Biblioteca de aplicativos</h2>
        <div class="card">
          <h3>Em preparação</h3>
          <p class="muted small mt">
            Aplicativos de bem-estar com descrição, categoria, plataforma, preço e link oficial. Cada item vai mostrar a data em que foi conferido.
          </p>
        </div>
      </section>

      <p class="disclaimer">
        Conteúdo educativo. Não apresenta diagnósticos nem tratamentos e não substitui a orientação de profissionais de saúde.
      </p>
    </div>
  );
}
