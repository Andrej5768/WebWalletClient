// All strings of one language: the app loads this file only for the language in use.
import goalsUk from '../goals/locales/uk.json';
import importsUk from '../imports/locales/uk.json';
import investmentsUk from '../investments/locales/uk.json';
import invOverviewUk from '../investments/overview/locales/uk.json';
import invPositionsUk from '../investments/positions/locales/uk.json';
import invDividendsUk from '../investments/dividends/locales/uk.json';
import invInstrumentUk from '../investments/instrument/locales/uk.json';
import invOperationsUk from '../investments/operations/locales/uk.json';
import landingUk from '../landing/locales/uk.json';
import recurringUk from '../recurring/locales/uk.json';
import reportsUk from '../reports/locales/uk.json';
import taxesUk from '../taxes/locales/uk.json';
import settingsUk from '../settings/locales/uk.json';
import uk from './uk.json';

// Feature folders keep their own strings; they are merged into one namespace.
export default {
  ...uk,
  ...settingsUk,
  ...importsUk,
  ...goalsUk,
  ...reportsUk,
  ...recurringUk,
  ...investmentsUk,
  ...invOverviewUk,
  ...invPositionsUk,
  ...invDividendsUk,
  ...invInstrumentUk,
  ...invOperationsUk,
  ...taxesUk,
  ...landingUk,
};
