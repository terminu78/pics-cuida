import { useState } from 'preact/hooks';
import type { CompanionId } from '../types';
import { setState } from '../hooks/useStore';
import { getPeriod, useNow } from '../hooks/useEnvironment';
import { getState } from '../hooks/useStore';
import { Landscape } from '../components/Landscape';
import { Logo } from '../components/Logo';
import { CompanionPicker } from './CompanionPicker';
import { Companion } from '../features/pet/Companion';

/** Primeira visita: boas-vindas, escolha do companheiro e nome (opcional). Sem cadastro. */
export function Onboarding() {
  const [step, setStep] = useState(0);
  const [pick, setPick] = useState<CompanionId>('preguica');
  const [name, setName] = useState('');
  const period = getPeriod(useNow(), getState().nightStart);

  if (step === 0)
    return (
      <div class="onb">
        <Landscape period={period} class="onb__land">
          <div class="onb__pet">
            <Companion id="preguica" height={96} talk={false} />
          </div>
        </Landscape>
        <div class="onb__panel">
          <Logo size={44} slogan />
          <p class="muted">
            Uma plataforma de saúde integrativa para cultivar pequenos hábitos, aprender sobre saúde e cuidar de você, no seu ritmo.
          </p>
          <button type="button" class="btn btn--block" onClick={() => setStep(1)}>
            Começar
          </button>
          <p class="small muted center">Sem cadastro. Seus dados ficam só neste aparelho.</p>
        </div>
      </div>
    );

  if (step === 1)
    return (
      <div class="page onb-step">
        <p class="chip">Passo 1 de 2</p>
        <h1>Escolha quem vai te acompanhar</h1>
        <p class="muted">Seu companheiro de jornada. Dá para trocar depois, sem perder nada.</p>
        <CompanionPicker value={pick} onChange={setPick} />
        <div class="onb-step__footer">
          <button type="button" class="btn btn--block" onClick={() => setStep(2)}>
            Continuar
          </button>
        </div>
      </div>
    );

  const finish = () => setState({ companion: pick, name: name.trim().slice(0, 30) });

  return (
    <div class="page onb-step">
      <p class="chip">Passo 2 de 2</p>
      <h1>Como podemos te chamar?</h1>
      <p class="muted">Opcional. Usamos só para a saudação, e o nome não sai do seu aparelho.</p>
      <label class="field">
        <span class="sr-only">Seu nome ou apelido</span>
        <input
          type="text"
          inputMode="text"
          autoComplete="given-name"
          maxLength={30}
          placeholder="Nome ou apelido"
          value={name}
          onInput={(e) => setName(e.currentTarget.value)}
          onKeyDown={(e) => e.key === 'Enter' && finish()}
        />
      </label>
      <div class="onb-step__footer">
        <button type="button" class="btn btn--block" onClick={finish}>
          {name.trim() ? 'Entrar' : 'Pular e entrar'}
        </button>
        <button type="button" class="btn btn--ghost btn--block" onClick={() => setStep(1)}>
          Voltar
        </button>
      </div>
    </div>
  );
}
