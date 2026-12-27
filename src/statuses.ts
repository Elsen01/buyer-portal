export const STAGES = ['Заявка получена', 'Подбор товаров', 'Счёт и оплата', 'Отгрузка'];

export type StateId = 'received' | 'picking' | 'partial' | 'paid' | 'shipped';

export interface OrderState {
  id: StateId;
  label: string;          // название в демо-переключателе
  stage: number;          // индекс текущего этапа в STAGES
  title: string;          // что происходит сейчас
  next: string;           // что будет дальше
  action: string;         // что делать покупателю
  needsAction: boolean;
  payment: 'Счёт ещё не выставлен' | 'Ожидает оплаты' | 'Оплачено';
  showOffer: boolean;     // видны ли подобранные товары, цены и счёт
}

export const STATES: OrderState[] = [
  { id: 'received', label: 'Получена', stage: 0, title: 'Заявка получена',
    next: 'Менеджер начнёт подбирать товары поставщиков.',
    action: 'Ничего делать не нужно.', needsAction: false,
    payment: 'Счёт ещё не выставлен', showOffer: false },
  { id: 'picking', label: 'Подбор', stage: 1, title: 'Подбираем товары',
    next: 'Покажем товары, цены и сроки и выставим счёт.',
    action: 'Ничего делать не нужно.', needsAction: false,
    payment: 'Счёт ещё не выставлен', showOffer: false },
  { id: 'partial', label: 'Счёт на часть', stage: 2, title: 'Подобрано 9 из 10 позиций, счёт готов',
    next: 'Подберём последнюю позицию. Отгрузка подобранных товаров — после оплаты.',
    action: 'Проверьте товары и скачайте счёт. До оплаты уточните у менеджера, платить сейчас или дождаться десятой позиции.',
    needsAction: true, payment: 'Ожидает оплаты', showOffer: true },
  { id: 'paid', label: 'Оплачена', stage: 3, title: 'Оплата получена, готовим отгрузку',
    next: 'Отгрузим товары в указанные сроки. Десятую позицию согласуем отдельно.',
    action: 'Ничего делать не нужно.', needsAction: false,
    payment: 'Оплачено', showOffer: true },
  { id: 'shipped', label: 'Отгружена', stage: 3, title: '9 позиций отгружены',
    next: 'Десятая позиция ещё подбирается, по ней будет отдельное предложение.',
    action: 'Проверьте товары при получении.', needsAction: true,
    payment: 'Оплачено', showOffer: true },
];
