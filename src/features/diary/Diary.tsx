import type { ComponentChildren } from 'preact';
import { useState } from 'preact/hooks';
import { Icon } from '../../components/Icon';
import { addEntry, deleteEntry, lock, MAX_TEXT, removePassword, setPassword, unlock, useDiary, wipeDiary, type Mood } from '../../services/diary';
import './diary.css';

export const MOODS: { v: Mood; label: string }[] = [
  { v: 1, label: 'Muito mal' },
  { v: 2, label: 'Mal' },
  { v: 3, label: 'Mais ou menos' },
  { v: 4, label: 'Bem' },
  { v: 5, label: 'Muito bem' },
];
const MOOD_COLOR = ['', '#8E9CB0', '#A9C6D5', '#EAD9A8', '#B8CDB9', '#8DB487'];

/** Rostinho do humor, desenhado em SVG: a boca vai da tristeza ao sorriso. */
export function MoodFace({ mood, size = 36 }: { mood: Mood; size?: number }) {
  const curve = [0, -5, -2.5, 0, 3, 5.5][mood];
  return (
    <svg viewBox="0 0 32 32" width={size} height={size} aria-hidden="true">
      <circle cx="16" cy="16" r="14" fill={MOOD_COLOR[mood]} />
      <circle cx="11.5" cy="13" r="1.8" fill="#2c3a44" />
      <circle cx="20.5" cy="13" r="1.8" fill="#2c3a44" />
      <path d={`M10.5 21Q16 ${21 + curve} 21.5 21`} stroke="#2c3a44" stroke-width="2" fill="none" stroke-linecap="round" />
    </svg>
  );
}

const fmt = new Intl.DateTimeFormat('pt-BR', { weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });

function Header({ onClose, extra }: { onClose: () => void; extra?: ComponentChildren }) {
  return (
    <header class="mission__top">
      <button type="button" class="icon-btn" onClick={onClose} aria-label="Fechar diário">
        <Icon name="back" />
      </button>
      <span class="small muted">Diário de humor</span>
      {extra ?? <span />}
    </header>
  );
}

function LockScreen({ onClose }: { onClose: () => void }) {
  const [pass, setPass] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [forgot, setForgot] = useState(false);

  const submit = async (e: Event) => {
    e.preventDefault();
    if (!pass || busy) return;
    setBusy(true);
    setError('');
    const ok = await unlock(pass);
    setBusy(false);
    if (!ok) {
      setError('Senha incorreta. Tente de novo com calma.');
      setPass('');
    }
  };

  return (
    <div class="checkin diary">
      <Header onClose={onClose} />
      <div class="diary__lock">
        <span class="diary__lock-icon" aria-hidden="true">
          <Icon name="lock" size={32} />
        </span>
        <h2>Seu diário está protegido</h2>
        {!forgot ? (
          <form onSubmit={submit} class="diary__form">
            <label class="field">
              <span>Senha do diário</span>
              <input type="password" autocomplete="current-password" value={pass} onInput={(e) => setPass(e.currentTarget.value)} maxLength={128} />
            </label>
            {error && (
              <p class="diary__error" role="alert">
                {error}
              </p>
            )}
            <button type="submit" class="btn btn--big btn--block" disabled={!pass || busy}>
              {busy ? 'Abrindo…' : 'Abrir diário'}
            </button>
            <button type="button" class="btn btn--ghost btn--block" onClick={() => setForgot(true)}>
              Esqueci a senha
            </button>
          </form>
        ) : (
          <div class="diary__form">
            <p>
              A senha não fica guardada em lugar nenhum, então não dá para recuperá-la. Essa é a proteção do seu diário.
            </p>
            <p>Se quiser, você pode apagar o diário e começar um novo. O resto do app (nível, conquistas, companheiro) continua igual.</p>
            <button
              type="button"
              class="btn btn--danger btn--block"
              onClick={() => {
                wipeDiary();
                setForgot(false);
              }}
            >
              Apagar o diário e começar de novo
            </button>
            <button type="button" class="btn btn--ghost btn--block" onClick={() => setForgot(false)}>
              Lembrei, voltar
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

function PasswordForm({ onDone }: { onDone: () => void }) {
  const [a, setA] = useState('');
  const [b, setB] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const submit = async (e: Event) => {
    e.preventDefault();
    if (a.length < 4) return setError('Use pelo menos 4 caracteres. Uma frase curta é mais segura e fácil de lembrar.');
    if (a !== b) return setError('As duas senhas não são iguais.');
    setBusy(true);
    const ok = await setPassword(a);
    setBusy(false);
    if (!ok) return setError('Não foi possível salvar. Verifique o espaço do aparelho.');
    onDone();
  };
  return (
    <form class="card diary__form" onSubmit={submit}>
      <strong>Proteger com senha</strong>
      <p class="small muted">
        Suas anotações serão embaralhadas (criptografadas) neste aparelho. Se esquecer a senha, não há como recuperar o diário.
      </p>
      <label class="field">
        <span>Nova senha</span>
        <input type="password" autocomplete="new-password" value={a} onInput={(e) => setA(e.currentTarget.value)} maxLength={128} />
      </label>
      <label class="field">
        <span>Repita a senha</span>
        <input type="password" autocomplete="new-password" value={b} onInput={(e) => setB(e.currentTarget.value)} maxLength={128} />
      </label>
      {error && (
        <p class="diary__error" role="alert">
          {error}
        </p>
      )}
      <div class="diary__row">
        <button type="button" class="btn btn--ghost" onClick={onDone}>
          Cancelar
        </button>
        <button type="submit" class="btn" disabled={busy}>
          {busy ? 'Protegendo…' : 'Salvar senha'}
        </button>
      </div>
    </form>
  );
}

export function Diary({ onClose, onSaved }: { onClose: () => void; onSaved?: () => void }) {
  const d = useDiary();
  const [mood, setMood] = useState<Mood | null>(null);
  const [text, setText] = useState('');
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [confirmDel, setConfirmDel] = useState<string | null>(null);
  const [limit, setLimit] = useState(20);

  if (d.status === 'locked') return <LockScreen onClose={onClose} />;

  const save = async () => {
    if (!mood) return;
    const ok = await addEntry(mood, text);
    if (!ok) return setError('Não foi possível salvar. Verifique o espaço do aparelho.');
    setMood(null);
    setText('');
    setError('');
    setSaved(true);
    onSaved?.();
    window.setTimeout(() => setSaved(false), 3000);
  };

  return (
    <div class="checkin diary">
      <Header
        onClose={onClose}
        extra={
          d.hasPassword ? (
            <button type="button" class="icon-btn" onClick={lock} aria-label="Trancar diário agora">
              <Icon name="lock" />
            </button>
          ) : undefined
        }
      />

      <section class="card diary__new">
        <h2>Como você está agora?</h2>
        <div class="diary__moods" role="radiogroup" aria-label="Seu humor">
          {MOODS.map((m) => (
            <button key={m.v} type="button" role="radio" aria-checked={mood === m.v} class={`diary__mood ${mood === m.v ? 'is-on' : ''}`} onClick={() => setMood(m.v)}>
              <MoodFace mood={m.v} size={40} />
              <span>{m.label}</span>
            </button>
          ))}
        </div>
        <label class="field">
          <span>Quer contar algo? (opcional)</span>
          <textarea rows={4} maxLength={MAX_TEXT} value={text} onInput={(e) => setText(e.currentTarget.value)} placeholder="Uma linha sobre o seu dia, algo bom que aconteceu…" />
        </label>
        <button type="button" class="btn btn--big btn--block" disabled={!mood} onClick={save}>
          Guardar no diário
        </button>
        {!mood && <p class="small muted center">Escolha um rostinho para guardar.</p>}
        {saved && (
          <p class="diary__ok" role="status">
            <Icon name="check" size={18} /> Guardado. Obrigado por cuidar de você.
          </p>
        )}
        {error && (
          <p class="diary__error" role="alert">
            {error}
          </p>
        )}
      </section>

      <section>
        <h2 class="section-title">Anotações</h2>
        {d.entries.length === 0 ? (
          <p class="muted small">Ainda não há anotações. Elas ficam só neste aparelho.</p>
        ) : (
          <ul class="diary__list">
            {d.entries.slice(0, limit).map((e) => (
              <li key={e.id} class="card diary__entry">
                <MoodFace mood={e.mood} size={34} />
                <div class="grow">
                  <span class="small muted">
                    {fmt.format(e.t)} · {MOODS[e.mood - 1].label}
                  </span>
                  {e.text && <p class="diary__text">{e.text}</p>}
                  {confirmDel === e.id && (
                    <div class="diary__row">
                      <span class="small">Apagar esta anotação?</span>
                      <button type="button" class="btn btn--sm btn--ghost" onClick={() => setConfirmDel(null)}>
                        Não
                      </button>
                      <button type="button" class="btn btn--sm btn--danger" onClick={() => (deleteEntry(e.id), setConfirmDel(null))}>
                        Apagar
                      </button>
                    </div>
                  )}
                </div>
                {confirmDel !== e.id && (
                  <button type="button" class="icon-btn diary__del" onClick={() => setConfirmDel(e.id)} aria-label="Apagar anotação">
                    ×
                  </button>
                )}
              </li>
            ))}
          </ul>
        )}
        {d.entries.length > limit && (
          <button type="button" class="btn btn--ghost btn--block" onClick={() => setLimit(limit + 20)}>
            Mostrar mais
          </button>
        )}
      </section>

      <section class="diary__privacy">
        <h2 class="section-title">Privacidade</h2>
        {showPass ? (
          <PasswordForm onDone={() => setShowPass(false)} />
        ) : d.hasPassword ? (
          <div class="card diary__form">
            <p class="small">
              <Icon name="lock" size={16} /> Protegido com senha. Ele se tranca sozinho quando o app fica 1 minuto em segundo plano.
            </p>
            <div class="diary__row">
              <button type="button" class="btn btn--ghost btn--sm" onClick={() => removePassword()}>
                Remover senha
              </button>
              <button type="button" class="btn btn--sm" onClick={() => setShowPass(true)}>
                Trocar senha
              </button>
            </div>
          </div>
        ) : (
          <div class="card diary__form">
            <p class="small muted">O diário fica só neste aparelho. Se outras pessoas usam o celular, você pode protegê-lo com uma senha.</p>
            <button type="button" class="btn btn--block" onClick={() => setShowPass(true)}>
              <Icon name="lock" size={18} /> Proteger com senha
            </button>
          </div>
        )}
      </section>
    </div>
  );
}
