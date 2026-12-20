"use client";

import { useState } from "react";
import order from "../data/order.json";
import "./globals.css";

type Stage = "received" | "matching" | "ready" | "invoice";

const stages: Record<Stage, { title: string; description: string }> = {
  received: {
    title: "Заявка получена",
    description: "Мы получили вашу заявку и зарегистрировали её в системе.",
  },
  matching: {
    title: "Подбираем товары",
    description:
      "Специалисты проверяют наличие и подбирают предложения поставщиков.",
  },
  ready: {
    title: "Предложение подготовлено",
    description:
      "Подбор товаров завершён. Проверьте состав и стоимость предложения.",
  },
  invoice: {
    title: "Счёт выставлен",
    description:
      "Счёт подготовлен. Вы можете скачать его и ознакомиться с документом.",
  },
};

const stageOrder: Stage[] = ["received", "matching", "ready", "invoice"];

const money = (kopecks: number) =>
  new Intl.NumberFormat("ru-RU", {
    style: "currency",
    currency: "RUB",
    maximumFractionDigits: 2,
  }).format(kopecks / 100);

export default function Home() {
  const [stage, setStage] = useState<Stage>("invoice");

  const matchedItems = order.items.filter((item) => item.status === "matched");

  const pendingItems = order.items.filter((item) => item.status === "pending");

  return (
    <main className="dashboard">
      <header className="topbar">
        <a href="#" className="brand">
          <span className="brand-mark">Т</span>
          <span>
            ТОРГОВАЯ <b>ПЛАТФОРМА</b>
          </span>
        </a>
        <div className="topbar-right">
          <span className="online-dot" />
          Личный кабинет
          <div className="avatar">П</div>
        </div>
      </header>

      <div className="page-content">
        <div className="breadcrumb">Главная / Мои заявки / №{order.number}</div>

        <section className="page-heading">
          <div>
            <div className="eyebrow">ЛИЧНЫЙ КАБИНЕТ ПОКУПАТЕЛЯ</div>
            <h1>Заявка №{order.number}</h1>
            <p>Отслеживайте обработку заявки и предложения поставщиков</p>
          </div>
          <div className="heading-badge">
            <span className="online-dot" />
            Обновлено сейчас
          </div>
        </section>

        <section className="status-card">
          <div className="status-card-top">
            <div>
              <div className="section-label">ТЕКУЩИЙ СТАТУС ЗАЯВКИ</div>
              <h2>{stages[stage].title}</h2>
              <p>{stages[stage].description}</p>
            </div>
            <div className="status-icon">✓</div>
          </div>

          <div className="timeline">
            {stageOrder.map((item, index) => {
              const currentIndex = stageOrder.indexOf(stage);
              const completed = index < currentIndex;
              const current = index === currentIndex;

              return (
                <div className="timeline-step" key={item}>
                  <div
                    className={`timeline-circle ${completed ? "completed" : ""} ${current ? "current" : ""}`}
                  >
                    {completed ? "✓" : index + 1}
                  </div>
                  <div className={`timeline-title ${current ? "active" : ""}`}>
                    {stages[item].title}
                  </div>
                  {index !== stageOrder.length - 1 && (
                    <div
                      className={`timeline-line ${completed ? "filled" : ""}`}
                    />
                  )}
                </div>
              );
            })}
          </div>

          <div className="demo-control">
            <span>Демонстрация статусов</span>
            <select
              value={stage}
              onChange={(e) => setStage(e.target.value as Stage)}
            >
              {stageOrder.map((item) => (
                <option key={item} value={item}>
                  {stages[item].title}
                </option>
              ))}
            </select>
          </div>
        </section>

        <div className="content-grid">
          <div className="main-column">
            <section className="panel">
              <div className="panel-heading">
                <div>
                  <div className="section-label">СОСТАВ ЗАЯВКИ</div>
                  <h2>Товарные позиции</h2>
                </div>
                <span className="count-badge">{order.totalCount} позиций</span>
              </div>

              <div className="items-summary">
                <div>
                  <span className="summary-number">{order.processedCount}</span>
                  <span> подобраны</span>
                </div>
                <div>
                  <span className="summary-number pending-number">
                    {pendingItems.length}
                  </span>
                  <span> ожидает подбора</span>
                </div>
              </div>

              <div className="items-list">
                {order.items.map((item) => (
                  <article
                    className="item-row"
                    key={item.sku ?? item.clientName}
                  >
                    <div className="item-number">
                      {String(order.items.indexOf(item) + 1).padStart(2, "0")}
                    </div>

                    <div className="item-info">
                      <div className="item-caption">ВАША ПОЗИЦИЯ</div>
                      <h3>{item.clientName}</h3>

                      {item.supplierName ? (
                        <>
                          <div className="supplier-link">
                            <span className="link-line" />
                            <span>Предложение поставщика</span>
                          </div>
                          <div className="supplier-name">
                            {item.supplierName}
                          </div>
                          <div className="sku">
                            Артикул: {item.sku ?? "Уточняется"}
                          </div>
                        </>
                      ) : (
                        <div className="waiting-note">
                          Поставщик ещё подбирается. Мы сообщим, когда появится
                          предложение.
                        </div>
                      )}
                    </div>

                    <div className="item-pricing">
                      <div className="item-caption">КОЛИЧЕСТВО</div>
                      <strong>
                        {item.quantity} {item.unit}
                      </strong>

                      {item.unitPriceKopecks !== null ? (
                        <>
                          <div className="item-caption price-caption">
                            ЦЕНА / СУММА
                          </div>
                          <strong>{money(item.unitPriceKopecks)}</strong>
                          <div className="line-total">
                            {money(item.lineTotalKopecks!)}
                          </div>
                          <div className="shipping">{item.shippingEta}</div>
                        </>
                      ) : (
                        <span className="pending-label">Цена уточняется</span>
                      )}
                    </div>
                  </article>
                ))}
              </div>
            </section>

            <section className="panel payer-panel">
              <div className="section-label">РЕКВИЗИТЫ ПОКУПАТЕЛЯ</div>
              <h2>{order.payer.name}</h2>
              <div className="payer-grid">
                <div>
                  <span>ИНН</span>
                  <strong>{order.payer.inn}</strong>
                </div>
                <div>
                  <span>КПП</span>
                  <strong>{order.payer.kpp}</strong>
                </div>
                <div>
                  <span>Электронная почта</span>
                  <strong>{order.payer.email}</strong>
                </div>
                <div>
                  <span>Адрес</span>
                  <strong>{order.payer.address}</strong>
                </div>
              </div>
              <div className="training-note">
                Учебные реквизиты · Не предназначены для реальных платежей
              </div>
            </section>
          </div>

          <aside className="side-column">
            <section className="total-card">
              <div className="section-label">СТОИМОСТЬ ПРЕДЛОЖЕНИЯ</div>
              <div className="total-amount">{money(order.totalKopecks)}</div>
              <div className="total-caption">
                По {matchedItems.length} подобранным позициям
              </div>

              <div className="total-divider" />

              <div className="total-row">
                <span>Всего позиций</span>
                <strong>{order.totalCount}</strong>
              </div>
              <div className="total-row">
                <span>Подобрано</span>
                <strong>{matchedItems.length}</strong>
              </div>
              <div className="total-row">
                <span>Ожидает подбора</span>
                <strong className="pending-number">
                  {pendingItems.length}
                </strong>
              </div>

              <div className="total-warning">
                Итог предварительный. Стоимость может измениться после подбора
                последней позиции.
              </div>

              <a className="download-button" href={order.invoice.url} download>
                ↓ <span>Скачать счёт PDF</span>
              </a>
              <div className="invoice-number">Счёт №{order.invoice.number}</div>
            </section>

            <section className="payment-card">
              <div className="section-label">СТАТУС ОПЛАТЫ</div>
              <div className="payment-status">
                <span className="payment-dot" />
                Не оплачено
              </div>
              <p>
                Оплата пока не поступила. После оплаты статус будет обновлён.
              </p>
              <div className="payment-separation">
                Оплата и обработка заявки — разные процессы.
              </div>
            </section>

            <section className="help-card">
              <div className="help-icon">?</div>
              <h3>Нужна помощь?</h3>
              <p>
                Если у вас есть вопросы по заявке, свяжитесь с нашим менеджером.
              </p>
              <a href={`mailto:${order.payer.email}`}>Написать нам ↗</a>
            </section>
          </aside>
        </div>

        <footer className="footer">
          <span>© 2026 Торговая платформа</span>
          <span>Демонстрационный прототип · Все данные учебные</span>
        </footer>
      </div>
    </main>
  );
}
