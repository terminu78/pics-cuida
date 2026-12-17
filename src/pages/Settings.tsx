import { useState } from 'preact/hooks';
import type { ThemePref } from '../types';
import { freezeSaves, markSeen, setState, useStore } from '../hooks/useStore';
import { useEffect } from 'preact/hooks';
import { wipeAll } from '../services/storage';
import { Icon } from '../components/Icon';
import { useInstall } from '../services/pwa';

function Toggle({ label, hint, checked, onChange, star }: { label: string; hint?: string; checked: boolean; onChange: (v: boolean) => void; star?: boolean }) {
  return (
    <label class="list-row toggle-row">
      <span class="grow">
        <strong>
          {label}
          {star && <span class="new-star new-star--inline" role="img" aria-label="Novidade"><svg viewBox="0 0 24 24" width="100%" height="100%" aria-hidden="true"><path d="M12 2.5l2.7 6.1 6.6.6-5 4.4 1.5 6.5L12 16.7l-5.8 3.4 1.5-6.5-5-4.4 6.6-.6z" /></svg></span>}
        </strong>
        {hint && <span class="muted small block">{hint}</span>}
      </span>
      <input type="checkbox" role="switch" class="switch" checked={checked} onChange={(e) => onChange(e.currentTarget.checked)} />
    </label>
  );
}

function InstallCard() {
  const inst = useInstall();
  if (inst.installed) return <p class="small muted">O app está instalado neste aparelho e funciona offline.</p>;
  if (inst.canPrompt)
    return (
      <>
        <p class="small">Instale para abrir pela tela inicial, em tela cheia e sem internet.</p>
        <button type="button" class="btn btn--block mt" onClick={inst.prompt}>
          Instalar app
        </button>
      </>
    );
  if (inst.ios)
    return (
      <ol class="small steps">
        <li>Abra este endereço no <strong>Safari</strong>.</li>
        <li>Toque em <strong>Compartilhar</strong> (quadrado com seta para cima).</li>
        <li>Escolha <strong>Adicionar à Tela de Início</strong>.</li>
      </ol>
    );
  return (
    <p class="small">
      No menu do navegador (⋮), escolha <strong>Instalar app</strong> ou <strong>Adicionar à tela inicial</strong>.
    </p>
  );
}

export function Settings({ onBack }: { onBack: () => void }) {
  const s = useStore();
  const [hadStar] = useState(() => !s.seen.includes('config'));
  useEffect(() => markSeen('config'), []);
  const [confirm, setConfirm] = useState(false);
  const themes: { id: ThemePref; label: string }[] = [
    { id: 'auto', label: 'Automático' },
    { id: 'light', label: 'Claro' },
    { id: 'dark', label: 'Escuro' },
  ];

  const erase = async () => {
    freezeSaves();
    await wipeAll();
    location.reload();
  };

  return (
    <div class="page">
      <header class="page-head page-head--back">
        <button type="button" class="icon-btn" onClick={onBack} aria-label="Voltar">
          <Icon name="back" />
        </button>
        <h1 class="grow">Configurações</h1>
      </header>

      <section class="section">
        <h2 class="section-title">Aparência</h2>
        <div class="segmented" role="radiogroup" aria-label="Tema">
          {themes.map((t) => (
            <button key={t.id} type="button" role="radio" aria-checked={s.theme === t.id} class={s.theme === t.id ? 'is-on' : ''} onClick={() => setState({ theme: t.id })}>
              {t.label}
            </button>
          ))}
        </div>
        <div class="card list mt">
          <Toggle
            label="Letras maiores"
            hint="Textos e botões um pouco maiores, para ler com mais conforto."
            star={hadStar}
            checked={s.largeText}
            onChange={(v) => setState({ largeText: v })}
          />
          <Toggle label="Animações reduzidas" hint="Menos movimento na tela." checked={s.reduceMotion} onChange={(v) => setState({ reduceMotion: v })} />
          <Toggle label="Sons" hint="Sons suaves nas atividades (em breve)." checked={s.sound} onChange={(v) => setState({ sound: v })} />
          <label class="list-row">
            <span class="grow">
              <strong>Hora de descanso</strong>
              <span class="muted small block">A partir deste horário o companheiro dorme. O céu segue a hora do celular.</span>
            </span>
            <select class="select" value={s.nightStart} onChange={(e) => setState({ nightStart: Number(e.currentTarget.value) })}>
              {[17, 18, 19, 20, 21, 22, 23].map((h) => (
                <option key={h} value={h}>
                  {h}h
                </option>
              ))}
            </select>
          </label>
        </div>
      </section>

      <section class="section">
        <h2 class="section-title">Perfil</h2>
        <div class="card">
          <label class="field">
            <span class="small muted">Como podemos te chamar</span>
            <input type="text" maxLength={30} value={s.name} placeholder="Opcional" onInput={(e) => setState({ name: e.currentTarget.value.slice(0, 30) })} />
          </label>
          <p class="small muted mt">Idioma: português (Brasil).</p>
        </div>
      </section>

      <section class="section">
        <h2 class="section-title">Instalar</h2>
        <div class="card">
          <InstallCard />
        </div>
      </section>

      <section class="section">
        <h2 class="section-title">Privacidade</h2>
        <div class="card">
          <p class="small">
            O PICS Cuida não tem cadastro, não usa rastreadores e não envia seus dados para nenhum servidor. Tudo fica guardado apenas neste aparelho.
          </p>
          {!confirm ? (
            <button type="button" class="btn btn--danger btn--block mt" onClick={() => setConfirm(true)}>
              Apagar meus dados
            </button>
          ) : (
            <div class="confirm mt" role="alertdialog" aria-label="Confirmar exclusão">
              <p class="small">
                <strong>Tem certeza?</strong> Progresso, companheiro e preferências serão apagados deste aparelho. Não dá para desfazer.
              </p>
              <div class="row-gap">
                <button type="button" class="btn btn--danger" onClick={erase}>
                  Apagar tudo
                </button>
                <button type="button" class="btn btn--ghost" onClick={() => setConfirm(false)}>
                  Cancelar
                </button>
              </div>
            </div>
          )}
        </div>
      </section>
      <p class="disclaimer">PICS Cuida · versão {__APP_VERSION__}</p>
    </div>
  );
}
