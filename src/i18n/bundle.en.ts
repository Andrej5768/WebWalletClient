// All strings of one language: the app loads this file only for the language in use.
import goalsEn from '../goals/locales/en.json';
import importsEn from '../imports/locales/en.json';
import investmentsEn from '../investments/locales/en.json';
import invOverviewEn from '../investments/overview/locales/en.json';
import invPositionsEn from '../investments/positions/locales/en.json';
import invDividendsEn from '../investments/dividends/locales/en.json';
import invInstrumentEn from '../investments/instrument/locales/en.json';
import invOperationsEn from '../investments/operations/locales/en.json';
import landingEn from '../landing/locales/en.json';
import recurringEn from '../recurring/locales/en.json';
import reportsEn from '../reports/locales/en.json';
import settingsEn from '../settings/locales/en.json';
import taxesEn from '../taxes/locales/en.json';
import en from './en.json';

// Feature folders keep their own strings; they are merged into one namespace.
export default {
  ...en,
  ...settingsEn,
  ...importsEn,
  ...goalsEn,
  ...reportsEn,
  ...recurringEn,
  ...investmentsEn,
  ...invOverviewEn,
  ...invPositionsEn,
  ...invDividendsEn,
  ...invInstrumentEn,
  ...invOperationsEn,
  ...taxesEn,
  ...landingEn,
};
