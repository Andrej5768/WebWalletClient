/** A section of a legal page: a heading, paragraphs and an optional list. */
export interface LegalSection {
  title: string;
  paragraphs?: string[];
  items?: string[];
}

export interface LegalDocument {
  title: string;
  updated: string;
  intro: string;
  sections: LegalSection[];
}

const CONTACT = 'support@andrew-dev.org';

export const privacy: Record<'uk' | 'en', LegalDocument> = {
  uk: {
    title: 'Політика конфіденційності',
    updated: 'Оновлено 25 грудня 2026 року',
    intro:
      'WebWallet — особистий некомерційний проєкт для обліку фінансів, інвестицій і податків. Тут пояснено, які дані ми зберігаємо, навіщо, де і як довго, і що ви можете з ними зробити.',
    sections: [
      {
        title: 'Які дані ми зберігаємо',
        items: [
          'Дані акаунта: адреса пошти, ім’я, прізвище (якщо вказали), мова, базова валюта. Пароль зберігається лише як криптографічний хеш.',
          'Якщо ви входите через Google — ідентифікатор вашого акаунта Google, його адресу пошти та ім’я. Пароля від Google ми не бачимо.',
          'Фінансові дані, які ви вносите або імпортуєте: рахунки, операції, категорії, бюджет, цілі, інвестиції, податкові налаштування.',
          'Токен Monobank, якщо ви підключили банк. Він зберігається зашифрованим і використовується лише для завантаження ваших операцій.',
          'Для двофакторної автентифікації — зашифрований секрет застосунку-автентифікатора та хеші резервних кодів.',
          'Технічні дані: IP-адреса під час входу тимчасово зберігається в пам’яті сервера для захисту від підбору пароля; журнали сервера містять час і адресу запитів.',
        ],
      },
      {
        title: 'Навіщо',
        paragraphs: [
          'Дані використовуються лише для того, щоб сервіс працював: показувати ваші рахунки й звіти, рахувати бюджет, податки й цілі, надсилати службові листи (підтвердження пошти, скидання пароля, видалення акаунта) і захищати акаунт.',
          'Ми не продаємо дані, не показуємо рекламу і не передаємо дані нікому для їхніх власних цілей. На сайті немає аналітики чи сторонніх трекерів; у застосунку для Android звіти про збої та статистика використання вмикаються лише з вашої згоди — див. розділ про застосунок.',
        ],
      },
      {
        title: 'Де зберігаються дані',
        paragraphs: [
          'Сервер і база даних розміщені в Google Cloud у регіоні europe-central2 (Варшава, Польща). Службові листи надсилаються через Amazon Simple Email Service у регіоні Європейського Союзу.',
        ],
      },
      {
        title: 'Дані, які ми отримуємо від Google',
        paragraphs: [
          'Якщо ви входите через Google або підключаєте Google у налаштуваннях, ми запитуємо лише базові дозволи openid, email і profile. Від Google ми отримуємо ідентифікатор вашого акаунта Google, адресу пошти, позначку про її підтвердження, ім’я та прізвище.',
          'Ці дані використовуються лише для того, щоб створити ваш акаунт WebWallet або увійти в нього, знайти акаунт із тією самою підтвердженою поштою і показати підключену пошту в налаштуваннях. Ми не отримуємо доступу до Gmail, Google Диска, контактів чи інших даних вашого акаунта Google.',
          'Ми не продаємо дані від Google, не використовуємо їх для реклами чи навчання моделей штучного інтелекту і не передаємо їх третім особам, окрім випадків, коли цього вимагає закон. Вони зберігаються в нашій базі даних (Google Cloud, Польща) і видаляються, коли ви відключаєте Google у налаштуваннях або видаляєте акаунт.',
          'Використання й передача WebWallet інформації, отриманої від API Google, відповідають Правилам використання даних користувачів сервісів Google API (Google API Services User Data Policy), зокрема вимогам щодо обмеженого використання (Limited Use).',
        ],
      },
      {
        title: 'Застосунок для Android',
        paragraphs: [
          'Застосунок WebWallet для Android працює з тим самим акаунтом і тими самими даними, що й сайт, тож усе описане в цій політиці стосується і його. Нижче — те, що є лише в застосунку.',
        ],
        items: [
          'На пристрої зберігається копія ваших рахунків, операцій і звітів, щоб застосунок швидко відкривався. Вона лежить у закритому сховищі застосунку, не потрапляє в резервні копії Android, не переноситься на інший пристрій і стирається, коли ви виходите з акаунта.',
          'Токен сесії зберігається на пристрої зашифрованим ключем зі сховища Android Keystore.',
          'Блокування застосунку: PIN зберігається лише на пристрої як хеш із сіллю й на сервер не надсилається. Відбиток пальця чи обличчя перевіряє сам Android — застосунок отримує лише результат перевірки й не має доступу до біометричних даних.',
          'Із кожним запитом застосунок надсилає на сервер свою версію, версію Android і мову інтерфейсу — щоб сервер відповідав потрібною мовою, а ми бачили, у якій версії сталася помилка.',
          'Звіти про збої та статистика використання надсилаються лише якщо ви це дозволили: застосунок питає про це після першого входу, а змінити вибір можна в розділі Налаштування → Приватність. Тоді через Google Firebase (Crashlytics і Analytics) передаються знеособлені відомості: що саме зламалося, які екрани відкривалися, модель пристрою, версії Android і застосунку та ідентифікатор встановлення. Сум, назв рахунків, операцій, адреси пошти чи імені там немає. Без вашої згоди нічого з цього не збирається; рекламний ідентифікатор не використовується.',
          'Застосунок просить лише доступ до мережі й до біометрії пристрою. До контактів, SMS, камери, місцезнаходження чи файлів він доступу не має: файл виписки ви обираєте самі в системному вікні.',
        ],
      },
      {
        title: 'Сторонні сервіси',
        items: [
          'Monobank — за вашим токеном, щоб отримувати операції ваших рахунків.',
          'Google — для входу через Google, лише якщо ви ним користуєтеся.',
          'Google Firebase — знеособлені звіти про збої та статистика використання застосунку для Android, лише з вашої згоди.',
          'Національний банк України — офіційні курси валют (без ваших даних).',
          'Постачальники ринкових даних — ціни й дивіденди цінних паперів за тікерами (без ваших даних).',
          'Amazon Simple Email Service — адреса пошти й текст службового листа.',
        ],
      },
      {
        title: 'Cookie та сховище браузера',
        paragraphs: [
          'Ми використовуємо лише технічно необхідні cookie: refresh_token — щоб ви залишалися в акаунті (до 30 днів), trusted_device — довірений пристрій, на якому не питаємо код 2FA (до 90 днів), oauth_state — на 10 хвилин під час входу через Google. Мова, тема й подібні налаштування зберігаються в сховищі вашого браузера. Рекламних чи аналітичних cookie немає.',
        ],
      },
      {
        title: 'Як довго зберігаються дані',
        paragraphs: [
          'Дані зберігаються, доки існує акаунт. Після запиту на видалення акаунт блокується, а через 14 днів видаляється разом з усіма даними. Резервні копії бази даних зберігаються до 14 днів, тож за цей час дані зникають і з них.',
        ],
      },
      {
        title: 'Ваші права',
        items: [
          'Отримати копію всіх своїх даних: Налаштування → Дані → Експорт даних.',
          'Виправити дані в налаштуваннях і на сторінках застосунку.',
          'Видалити всі фінансові дані («Почати спочатку») або весь акаунт: Налаштування → Дані.',
          'Відключити банк чи вхід через Google у будь-який момент.',
          `З будь-яким питанням щодо ваших даних пишіть на ${CONTACT}.`,
        ],
      },
      {
        title: 'Безпека',
        paragraphs: [
          'Сайт і застосунок працюють лише через HTTPS. Паролі зберігаються як хеші, токени банків і секрети 2FA — зашифрованими. Ви можете увімкнути двофакторну автентифікацію в налаштуваннях безпеки.',
        ],
      },
      {
        title: 'Зміни політики',
        paragraphs: [
          'Якщо ця політика зміниться, ми оновимо дату вгорі сторінки, а про суттєві зміни повідомимо листом.',
        ],
      },
    ],
  },
  en: {
    title: 'Privacy policy',
    updated: 'Updated on 25 December 2026',
    intro:
      'WebWallet is a personal noncommercial project for tracking finances, investments and taxes. This page explains what data we keep, why, where and for how long, and what you can do with it.',
    sections: [
      {
        title: 'What data we keep',
        items: [
          'Account data: email address, first name, last name (if given), language and base currency. The password is stored only as a cryptographic hash.',
          'If you sign in with Google: the id of your Google account, its email address and name. We never see your Google password.',
          'Finance data you enter or import: accounts, transactions, categories, budget, goals, investments, tax settings.',
          'Your Monobank token, if you connect the bank. It is stored encrypted and used only to load your transactions.',
          'For two-factor authentication: the encrypted secret of the authenticator app and the hashes of the recovery codes.',
          'Technical data: the IP address at sign-in is kept in server memory for a while to stop password guessing; server logs contain the time and address of requests.',
        ],
      },
      {
        title: 'Why',
        paragraphs: [
          'The data is used only to run the service: show your accounts and reports, calculate the budget, taxes and goals, send service emails (email confirmation, password reset, account deletion) and protect the account.',
          'We do not sell data, show ads, or give data to anyone for their own purposes. The website has no analytics or third-party trackers; in the Android app crash reports and usage statistics are turned on only with your consent — see the section about the app.',
        ],
      },
      {
        title: 'Where the data is stored',
        paragraphs: [
          'The server and the database run in Google Cloud in the europe-central2 region (Warsaw, Poland). Service emails are sent with Amazon Simple Email Service in a European Union region.',
        ],
      },
      {
        title: 'Data we receive from Google',
        paragraphs: [
          'If you sign in with Google or connect Google in the settings, we ask only for the basic openid, email and profile permissions. From Google we receive the id of your Google account, your email address, whether it is verified, and your first and last name.',
          'This data is used only to create your WebWallet account or sign you in to it, to find an account with the same verified email, and to show the connected email in the settings. We get no access to Gmail, Google Drive, contacts or any other data of your Google account.',
          'We do not sell data received from Google, do not use it for advertising or to train artificial intelligence models, and do not give it to third parties except where the law requires. It is stored in our database (Google Cloud, Poland) and deleted when you disconnect Google in the settings or delete your account.',
          'WebWallet’s use and transfer of information received from Google APIs adheres to the Google API Services User Data Policy, including the Limited Use requirements.',
        ],
      },
      {
        title: 'The Android app',
        paragraphs: [
          'The WebWallet app for Android works with the same account and the same data as the website, so everything in this policy applies to it too. Below is what exists only in the app.',
        ],
        items: [
          'A copy of your accounts, transactions and reports is kept on the device so that the app opens quickly. It lives in the private storage of the app, is excluded from Android backups, is not transferred to another device, and is erased when you sign out.',
          'The session token is stored on the device encrypted with a key from the Android Keystore.',
          'App lock: the PIN is stored only on the device as a salted hash and is never sent to the server. Your fingerprint or face is checked by Android itself — the app receives only the result of the check and has no access to biometric data.',
          'With every request the app sends its version, the Android version and the interface language to the server — so that the server answers in the right language and we can see which version an error happened in.',
          'Crash reports and usage statistics are sent only if you allowed it: the app asks after the first sign-in, and you can change the choice in Settings → Privacy. Then anonymous details go through Google Firebase (Crashlytics and Analytics): what crashed, which screens were opened, the device model, the Android and app versions, and an installation id. They contain no amounts, account names, transactions, email address or name. Without your consent none of this is collected; the advertising id is not used.',
          'The app asks only for network access and the biometrics of the device. It has no access to contacts, SMS, the camera, location or files: you pick a statement file yourself in the system dialog.',
        ],
      },
      {
        title: 'Third-party services',
        items: [
          'Monobank — with your token, to load the transactions of your accounts.',
          'Google — for sign-in with Google, only if you use it.',
          'Google Firebase — anonymous crash reports and usage statistics of the Android app, only with your consent.',
          'The National Bank of Ukraine — official exchange rates (no data of yours).',
          'Market data providers — prices and dividends of securities by ticker (no data of yours).',
          'Amazon Simple Email Service — your email address and the text of a service email.',
        ],
      },
      {
        title: 'Cookies and browser storage',
        paragraphs: [
          'We use only strictly necessary cookies: refresh_token keeps you signed in (up to 30 days), trusted_device marks a device where the 2FA code is not asked (up to 90 days), oauth_state lives 10 minutes during a Google sign-in. The language, the theme and similar preferences are kept in your browser storage. There are no advertising or analytics cookies.',
        ],
      },
      {
        title: 'How long the data is kept',
        paragraphs: [
          'The data is kept while the account exists. After you ask to delete the account, it is blocked and deleted with all its data after 14 days. Database backups are kept for up to 14 days, so the data leaves them within that time too.',
        ],
      },
      {
        title: 'Your rights',
        items: [
          'Get a copy of all your data: Settings → Data → Export data.',
          'Correct your data in the settings and the pages of the app.',
          'Delete all finance data ("Start over") or the whole account: Settings → Data.',
          'Disconnect the bank or Google sign-in at any time.',
          `For any question about your data write to ${CONTACT}.`,
        ],
      },
      {
        title: 'Security',
        paragraphs: [
          'The website and the app work only over HTTPS. Passwords are stored as hashes, bank tokens and 2FA secrets encrypted. You can turn on two-factor authentication in the security settings.',
        ],
      },
      {
        title: 'Changes',
        paragraphs: [
          'If this policy changes, we will update the date at the top, and tell you about significant changes by email.',
        ],
      },
    ],
  },
};

export const terms: Record<'uk' | 'en', LegalDocument> = {
  uk: {
    title: 'Умови використання',
    updated: 'Оновлено 20 жовтня 2026 року',
    intro:
      'Користуючись WebWallet, ви погоджуєтеся з цими умовами. Будь ласка, прочитайте їх і нашу політику конфіденційності.',
    sections: [
      {
        title: 'Про сервіс',
        paragraphs: [
          'WebWallet — особистий некомерційний проєкт. Сервіс надається безкоштовно і «як є»: ми стараємося, щоб він працював і зберігав дані, але не гарантуємо безперервної роботи й можемо змінювати чи припинити його.',
        ],
      },
      {
        title: 'Ваш акаунт',
        items: [
          'Вказуйте справжню адресу пошти: на неї приходять службові листи.',
          'Ви відповідаєте за збереження пароля, резервних кодів і доступу до пошти. Радимо увімкнути двофакторну автентифікацію.',
          'Один акаунт — для однієї людини.',
        ],
      },
      {
        title: 'Не фінансова порада',
        paragraphs: [
          'Звіти, прогнози, розрахунки податків, FIRE і FYM — це орієнтири для планування на основі ваших даних, а не фінансова, податкова чи юридична консультація. Перевіряйте важливі рішення й декларації з фахівцем; за подання декларацій і сплату податків відповідаєте ви.',
        ],
      },
      {
        title: 'Ваші дані',
        paragraphs: [
          'Дані, які ви вносите, належать вам. Ви дозволяєте нам зберігати й обробляти їх лише для роботи сервісу, як описано в політиці конфіденційності. Ви можете будь-коли експортувати або видалити їх.',
        ],
      },
      {
        title: 'Заборонено',
        items: [
          'Намагатися отримати доступ до чужих акаунтів чи даних.',
          'Перевантажувати сервіс, шукати й використовувати вразливості, обходити обмеження.',
          'Використовувати сервіс для незаконної діяльності.',
        ],
      },
      {
        title: 'Вихідний код',
        paragraphs: [
          'Код проєкту опубліковано лише для ознайомлення. Усі права захищені: запускати, копіювати, змінювати й поширювати його без письмового дозволу автора не можна.',
        ],
      },
      {
        title: 'Відповідальність',
        paragraphs: [
          'Наскільки це дозволяє закон, ми не відповідаємо за збитки, пов’язані з використанням сервісу, перервами в роботі, втратою даних або рішеннями, ухваленими на основі розрахунків застосунку. Регулярно робіть експорт своїх даних.',
        ],
      },
      {
        title: 'Припинення',
        paragraphs: [
          'Ви можете видалити акаунт будь-коли в налаштуваннях. Ми можемо заблокувати акаунт, який порушує ці умови.',
        ],
      },
      {
        title: 'Зміни умов і контакти',
        paragraphs: [
          `Про суттєві зміни умов ми повідомимо листом. Ці умови регулюються законодавством України. Питання — на ${CONTACT}.`,
        ],
      },
    ],
  },
  en: {
    title: 'Terms of service',
    updated: 'Updated on 20 October 2026',
    intro: 'By using WebWallet you agree to these terms. Please read them and our privacy policy.',
    sections: [
      {
        title: 'The service',
        paragraphs: [
          'WebWallet is a personal noncommercial project. The service is free and provided "as is": we do our best to keep it running and your data safe, but we do not guarantee uninterrupted operation and may change or stop the service.',
        ],
      },
      {
        title: 'Your account',
        items: [
          'Use a real email address: service emails are sent to it.',
          'You are responsible for your password, recovery codes and access to your email. We recommend turning on two-factor authentication.',
          'One account is for one person.',
        ],
      },
      {
        title: 'Not financial advice',
        paragraphs: [
          'Reports, forecasts, tax calculations, FIRE and FYM are guides for planning based on your data, not financial, tax or legal advice. Check important decisions and declarations with a professional; filing declarations and paying taxes is your responsibility.',
        ],
      },
      {
        title: 'Your data',
        paragraphs: [
          'The data you enter belongs to you. You allow us to store and process it only to run the service, as the privacy policy describes. You can export or delete it at any time.',
        ],
      },
      {
        title: 'Not allowed',
        items: [
          'Trying to access other people’s accounts or data.',
          'Overloading the service, looking for and using vulnerabilities, getting around limits.',
          'Using the service for anything illegal.',
        ],
      },
      {
        title: 'Source code',
        paragraphs: [
          'The source code of the project is published for reference only. All rights reserved: running, copying, modifying or distributing it requires written permission from the author.',
        ],
      },
      {
        title: 'Liability',
        paragraphs: [
          'As far as the law allows, we are not liable for losses related to using the service, interruptions, loss of data or decisions made on the calculations of the app. Export your data regularly.',
        ],
      },
      {
        title: 'Termination',
        paragraphs: [
          'You can delete your account at any time in the settings. We may block an account that breaks these terms.',
        ],
      },
      {
        title: 'Changes and contact',
        paragraphs: [
          `We will tell you about significant changes to these terms by email. These terms are governed by the law of Ukraine. Questions go to ${CONTACT}.`,
        ],
      },
    ],
  },
};

/** How to delete an account: the page Google Play links from the listing of the Android app. */
export const deletion: Record<'uk' | 'en', LegalDocument> = {
  uk: {
    title: 'Видалення акаунта й даних WebWallet',
    updated: 'Оновлено 25 грудня 2026 року',
    intro:
      'Тут описано, як видалити акаунт WebWallet разом з усіма даними або лише самі дані — на сайті чи в застосунку для Android — і що саме буде видалено.',
    sections: [
      {
        title: 'Як видалити акаунт',
        items: [
          'Увійдіть в акаунт на сайті wallet.andrew-dev.org або в застосунку WebWallet для Android.',
          'Відкрийте Налаштування → Дані й натисніть «Видалити акаунт».',
          'Підтвердьте паролем (або адресою пошти, якщо входите лише через Google) і кодом двофакторної автентифікації, якщо вона увімкнена.',
          'Акаунт одразу блокується, ви виходите на всіх пристроях, а на пошту приходить лист із посиланням, щоб скасувати видалення.',
        ],
      },
      {
        title: 'Якщо увійти не вдається',
        paragraphs: [
          `Напишіть на ${CONTACT} з адреси пошти, на яку зареєстровано акаунт, — ми видалимо його за вашим запитом.`,
        ],
      },
      {
        title: 'Що буде видалено',
        items: [
          'Дані акаунта: адреса пошти, ім’я, пароль (його хеш), налаштування, зв’язок з акаунтом Google.',
          'Усі фінансові дані: рахунки, операції, категорії, бюджет, цілі, інвестиції, податкові налаштування, імпортовані виписки.',
          'Токен Monobank і секрети двофакторної автентифікації.',
          'Копія даних у застосунку для Android стирається з пристрою, щойно ви виходите з акаунта.',
        ],
      },
      {
        title: 'Коли',
        paragraphs: [
          'Дані стираються назавжди через 14 днів після запиту. До того видалення можна скасувати: за посиланням у листі або увійшовши знову. У резервних копіях бази даних видалені дані залишаються ще до 14 днів, після чого зникають і звідти.',
          'Нічого іншого після видалення ми не зберігаємо. Журнали сервера містять лише час і адресу запитів, без ваших фінансових даних.',
        ],
      },
      {
        title: 'Видалити лише дані, без акаунта',
        paragraphs: [
          'Щоб стерти фінансові дані й залишити акаунт, увійдіть на сайті або в застосунку, відкрийте Налаштування → Дані, натисніть «Почати спочатку» й підтвердьте дію.',
        ],
        items: [
          'Видаляються одразу й без можливості відновлення: рахунки, операції, конверти бюджету, отримувачі, теги та підключення банків. Категорії й правила можна залишити — про це спитає вікно підтвердження.',
          'Залишаються: акаунт, адреса пошти, пароль і налаштування.',
          'У резервних копіях бази даних видалені дані залишаються ще до 14 днів.',
          'Перед видаленням можна зберегти копію: Налаштування → Дані → Експорт даних.',
        ],
      },
    ],
  },
  en: {
    title: 'Deleting a WebWallet account and its data',
    updated: 'Updated on 25 December 2026',
    intro:
      'This page explains how to delete a WebWallet account with all its data, or only the data — on the website or in the Android app — and what exactly is deleted.',
    sections: [
      {
        title: 'How to delete the account',
        items: [
          'Sign in on the website wallet.andrew-dev.org or in the WebWallet app for Android.',
          'Open Settings → Data and press "Delete account".',
          'Confirm with your password (or your email address, if you only sign in with Google) and the two-factor code, if two-factor authentication is on.',
          'The account is blocked at once, you are signed out on all devices, and an email arrives with a link to cancel the deletion.',
        ],
      },
      {
        title: 'If you cannot sign in',
        paragraphs: [
          `Write to ${CONTACT} from the email address the account is registered with, and we will delete it at your request.`,
        ],
      },
      {
        title: 'What is deleted',
        items: [
          'Account data: email address, name, password (its hash), settings, the link to your Google account.',
          'All finance data: accounts, transactions, categories, budget, goals, investments, tax settings, imported statements.',
          'The Monobank token and the two-factor authentication secrets.',
          'The copy of the data in the Android app is erased from the device as soon as you are signed out.',
        ],
      },
      {
        title: 'When',
        paragraphs: [
          'The data is erased for good 14 days after the request. Until then you can cancel: with the link in the email or by signing in again. Deleted data stays in database backups for up to 14 more days and then leaves them too.',
          'We keep nothing else after the deletion. Server logs contain only the time and address of requests, none of your finance data.',
        ],
      },
      {
        title: 'Deleting only the data, not the account',
        paragraphs: [
          'To erase the finance data and keep the account, sign in on the website or in the app, open Settings → Data, press "Start over" and confirm.',
        ],
        items: [
          'Deleted at once and for good: accounts, transactions, budget envelopes, payees, tags and bank connections. You can keep the categories and rules — the confirmation asks about it.',
          'Kept: the account, the email address, the password and the settings.',
          'Deleted data stays in database backups for up to 14 more days.',
          'You can save a copy first: Settings → Data → Export data.',
        ],
      },
    ],
  },
};
