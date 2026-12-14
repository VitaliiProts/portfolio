import Link from 'next/link';
import { type Lang, localePath } from '@/lib/i18n';
import { site } from '@/lib/site';
import { testsHubPath } from '@/lib/tests/format';
import styles from './Privacy.module.css';

export function Privacy({ lang = 'uk' }: { lang?: Lang }) {
  const tests = localePath(lang, testsHubPath);

  if (lang === 'ru') {
    return (
      <section className={styles.privacy} id="privacy" aria-labelledby="privacy-title">
        <div className={`wrap ${styles.inner}`}>
          <div className={styles.head}>
            <p className="eyebrow">Прозрачность</p>
            <h2 id="privacy-title">
              Конфиденциальность и правила<span className="dot">.</span>
            </h2>
          </div>

          <p className={styles.text}>
            Все обращения и сессии конфиденциальны. Данные не передаю третьим лицам. Записи
            сессий не веду без вашего согласия. Можно обращаться под псевдонимом.
          </p>
          <p className={styles.text}>
            Оплата — за сутки до консультации: это время я резервирую в расписании только для вас.
            Если планы изменились, напишите мне минимум за 24 часа — перенесём или отменим без
            потерь. Позже этого момента деньги, к сожалению, не возвращаются, потому что час я уже
            не успеваю перепланировать.
          </p>
          <p className={styles.text}>
            Тесты в разделе <Link href={tests}>«Тесты»</Link> анонимны: ответы считаются в вашем
            браузере, не сохраняются и никуда не отправляются. Это скрининговые опросники, а не
            диагноз.
          </p>
          <p className={styles.text}>
            Если состояние острое и нужна немедленная помощь — линия {site.crisisLine} (бесплатно,
            круглосуточно). Я не заменяю неотложную медицинскую или психиатрическую помощь.
          </p>
        </div>
      </section>
    );
  }

  return (
    <section className={styles.privacy} id="privacy" aria-labelledby="privacy-title">
      <div className={`wrap ${styles.inner}`}>
        <div className={styles.head}>
          <p className="eyebrow">Прозорість</p>
          <h2 id="privacy-title">
            Конфіденційність і правила<span className="dot">.</span>
          </h2>
        </div>

        <p className={styles.text}>
          Усі звернення та сесії конфіденційні. Дані не передаю третім особам. Записи сесій не веду
          без вашої згоди. Можна звертатися під псевдонімом.
        </p>
        <p className={styles.text}>
          Оплата — за добу до консультації: цей час я резервую в розкладі лише для вас. Якщо плани
          змінилися, напишіть мені щонайменше за 24 години — перенесемо або скасуємо без втрат.
          Пізніше цього моменту кошти, на жаль, не повертаються, бо годину вже не встигаю
          перепланувати.
        </p>
        <p className={styles.text}>
          Тести в розділі <Link href={tests}>«Тести»</Link> анонімні: відповіді рахуються у вашому
          браузері, не зберігаються й нікуди не надсилаються. Це скринінгові опитувальники, а не
          діагноз.
        </p>
        <p className={styles.text}>
          Якщо стан гострий і потрібна негайна допомога — лінія {site.crisisLine} (безкоштовно,
          цілодобово). Я не замінюю невідкладну медичну чи психіатричну допомогу.
        </p>
      </div>
    </section>
  );
}
