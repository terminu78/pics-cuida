import { useState } from 'preact/hooks';
import { TIPS, type Tip } from '../data/tips';
import { Icon } from '../components/Icon';
import { useStore } from '../hooks/useStore';
import { FOOD_TIPS, VOVO, vovoUrl } from '../data/vovo';

const CATS: ('Todas' | Tip['category'])[] = ['Todas', 'Corpo', 'Mente', 'Sono', 'Respiração', 'Alimentação', 'Movimento', 'Natureza', 'PICS'];

export function Knowledge() {
  const [cat, setCat] = useState<(typeof CATS)[number]>('Todas');
  const list = TIPS.filter((t) => cat === 'Todas' || t.category === cat);
  const s = useStore();
  const vovo = FOOD_TIPS.filter((t) => s.vovoSeen.includes(t.id));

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

      <section class="section" aria-labelledby="vovo-dicas">
        <h2 class="section-title" id="vovo-dicas">
          Dicas da {VOVO.name} · {vovo.length}/{FOOD_TIPS.length}
        </h2>
        <div class="card vovo-intro">
          <img src={vovoUrl('parado')} alt="" width={39} height={100} loading="lazy" decoding="async" />
          <p class="small">
            A {VOVO.name} cuida dos bichinhos da vizinhança e passa no Início uma vez por dia com uma comidinha e uma dica de alimentação. As dicas que ela já trouxe ficam guardadas aqui.
            <br />
            <em>“{VOVO.motto}”</em>
          </p>
        </div>
        {vovo.map((t) => (
          <details key={t.id} class="card article">
            <summary>
              <span class="chip">
                {t.food} {t.recipe ? 'Receita' : 'Alimentação'}
              </span>
              <strong>{t.title}</strong>
            </summary>
            <p class="muted">{t.info}</p>
            <p class="tip__action">
              <Icon name="sparkle" size={18} /> {t.action}
            </p>
            <p class="tip__source">Fonte: {t.source}</p>
          </details>
        ))}
      </section>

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
