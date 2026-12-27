import { useState } from 'react';
import order from './data/order.json';
import { STAGES, STATES, OrderState, StateId } from './statuses';

const rub = (kopecks: number) =>
  new Intl.NumberFormat('ru-RU', {
    style: 'currency',
    currency: order.currency,
  }).format(kopecks / 100);

type Item = (typeof order.items)[number];

const initialState = (): StateId => {
  const fromUrl = new URLSearchParams(location.search).get('state');
  return STATES.find((s) => s.id === fromUrl)?.id ?? 'partial';
};

export default function App() {
  const [id, setId] = useState<StateId>(initialState);
  const state = STATES.find((s) => s.id === id)!;

  const select = (next: StateId) => {
    setId(next);
    history.replaceState(null, '', `?state=${next}`);
  };

  return (
    <main>
      <nav className="demo" aria-label="Демонстрация состояний">
        <span>Демо-состояние:</span>
        {STATES.map((s) => (
          <button
            key={s.id}
            aria-pressed={s.id === id}
            onClick={() => select(s.id)}
          >
            {s.label}
          </button>
        ))}
      </nav>
      <header>
        <p>Заявка №{order.number}</p>
        <h1>{state.title}</h1>
      </header>
      <Progress state={state} />
      <div className="layout">
        <section aria-labelledby="items">
          <h2 id="items">Товары в заявке: {order.totalCount}</h2>
          <ol className="items">
            {order.items.map((item) => (
              <Position key={item.id} item={item} state={state} />
            ))}
          </ol>
        </section>
        <aside>
          <Summary state={state} />
          <div className="box">
            <h2>Плательщик</h2>
            <p>
              <b>{order.payer.name}</b>
            </p>
            <p>
              ИНН {order.payer.inn}, КПП {order.payer.kpp}
            </p>
            <p>{order.payer.address}</p>
            <p>{order.payer.email}</p>
            <p className="muted">{order.payer.note}</p>
          </div>
        </aside>
      </div>
    </main>
  );
}

function Progress({ state }: { state: OrderState }) {
  const done = state.id === 'shipped';
  return (
    <div className={state.needsAction ? 'status attention' : 'status'}>
      <ol className="stages">
        {STAGES.map((name, i) => (
          <li
            key={name}
            className={
              done || i < state.stage
                ? 'done'
                : i === state.stage
                  ? 'current'
                  : ''
            }
            aria-current={i === state.stage ? 'step' : undefined}
          >
            {name}
          </li>
        ))}
      </ol>
      <dl>
        <div>
          <dt>{state.needsAction ? 'Что сделать вам' : 'Ваше участие'}</dt>
          <dd>{state.action}</dd>
        </div>
        <div>
          <dt>Что дальше</dt>
          <dd>{state.next}</dd>
        </div>
      </dl>
    </div>
  );
}

function Position({ item, state }: { item: Item; state: OrderState }) {
  const matched = state.showOffer && item.status === 'matched';
  return (
    <li className={state.showOffer && !matched ? 'pending' : ''}>
      <p className="num">{item.id}</p>
      <div>
        <p className="muted">Вы запросили</p>
        <h3>{item.clientName}</h3>
        {matched ? (
          <>
            <p className="muted">Мы предлагаем</p>
            <p>
              {item.supplierName}{' '}
              <span className="muted" style={{ whiteSpace: 'nowrap' }}>
                арт. {item.supplierSku}
              </span>
            </p>
            <p className="muted">
              Отгрузка:{' '}
              {state.id === 'shipped' ? 'выполнена' : item.shippingEta}
            </p>
          </>
        ) : (
          <p className="wait">
            {state.id === 'received' ? 'Ждёт обработки' : 'Ожидает подбора'}
          </p>
        )}
      </div>
      <div className="price">
        {matched ? (
          <>
            <p>
              {item.quantity} {item.unit} × {rub(item.unitPriceKopecks!)}
            </p>
            <b>{rub(item.lineTotalKopecks!)}</b>
          </>
        ) : (
          <>
            <p>
              {item.quantity} {item.unit}
            </p>
            <span className="muted">Цена пока не определена</span>
          </>
        )}
      </div>
    </li>
  );
}

function Summary({ state }: { state: OrderState }) {
  const unpriced = order.totalCount - order.processedCount;
  return (
    <div className="box summary">
      <h2>Оплата</h2>
      <p className="badge">{state.payment}</p>
      {state.showOffer ? (
        <>
          <p className="muted">
            Сумма за {order.processedCount} из {order.totalCount} позиций
          </p>
          <p className="total">{rub(order.totalKopecks)}</p>
          <p>
            Позиций без цены: {unpriced}. Они не входят в сумму и счёт, поэтому
            общий итог заявки может измениться.
          </p>
          <a
            className="button"
            href={order.invoice.url}
            download={order.invoice.filename}
          >
            Скачать счёт (PDF)
          </a>
          <p className="muted">{order.invoice.note}</p>
        </>
      ) : (
        <p>Сумма и счёт появятся после подбора товаров.</p>
      )}
    </div>
  );
}
