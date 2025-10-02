import { defaultServerDomain } from './state-mixin.js';

export const constants = {
  // Note: these variables can't be relied on in service workers since they will be cleared when the service work is killed.
  //       Use storage APIs instead: https://developer.chrome.com/docs/extensions/mv3/migrating_to_service_workers/#state
  dataCacheByDomain: {},
  cachedAccount: {},
  inflightRequests: {},
  lastHost: '',
  features: {
    accessAllPlatforms: 'faap',
    accessExternalRanks: 'faer',
    accessRevenueEstimates: 'fare',
    admin: 'fadmin',
    affiliateAccess: 'faffiliate',
    apiAccess: 'fapi',
    apiPreview: 'fapipreview',
    debugData: 'fdd',
    domainChangeLog: 'fdcl',
    domainSource: 'fdsource',
    export: 'fe',
    exportApps: 'feapps',
    exportToMachineLearning: 'feml',
    enterpriseAccount: 'fea',
    facetOnAppName: 'fan',
    facetOnCategory: 'fcategory',
    facetOnCountryCode: 'fcc',
    facetOnCreatedAtYYYYMM: 'fcat',
    facetOnCreatedAtYYYYMMDD: 'fcatyyyymmdd',
    facetOnDomainFeatures: 'fdf',
    facetOnDomainState: 'fds',
    facetOnDomainTLD: 'ftld',
    facetOnIdentifierType: 'fit',
    facetOnLanguage: 'flang',
    facetOnLists: 'flist',
    facetOnMonthlyAppSpend: 'fmas',
    facetOnPhoneCountryCode: 'fpcc',
    facetOnPlans: 'fplan',
    facetOnProducts: 'fproduct',
    facetOnProductImageCounts: 'fpic',
    facetOnTechnology: 'ftech',
    facetOnThemeVersion: 'ftv',
    facetOnThemeName: 'ftn',
    facetOnThemeVendorName: 'ftvn',
    facetOnThemeStyle: 'fts',
    facetOnDatabaseCreatedAtYYYYMM: 'fdcat',
    facetOnDomainType: 'fmys',
    facetOnVendorCount: 'fvc',
    getDomain: 'fgd',
    hubSpotEnrichment: 'fhe',
    hubSpotCustomSchemas: 'fhcs',
    limitedNonDefaultSearches: 'flnds',
    nonDefaultSearches: 'fnds',
    notes: 'fnotes',
    notifications: 'fnotifications',
    outreachEnrichment: 'foe',
    paginate: 'fpage',
    salesforceEnrichment: 'fse',
    searchCountResetsPeriodically: 'fscrp',
    unlimitedSearches: 'fus',
    unredacted: 'fun',
    watchInstalls: 'fwatchinst',
  },
  identifierTypes: [
    {
      name: 'twitter',
      label: 'Twitter',
      value: '1',
    },
    {
      name: 'facebook',
      label: 'Facebook',
      value: '2',
    },
    {
      name: 'instagram',
      label: 'Instagram',
      value: '3',
    },
    {
      name: 'email',
      label: 'Email',
      value: '4',
    },
    {
      name: 'snapchat',
      label: 'Snapchat',
      value: '5',
    },
    {
      name: 'pinterest',
      label: 'Pinterest',
      value: '6',
    },
    {
      name: 'phone',
      label: 'Phone',
      value: '7',
    },
    {
      name: 'youtube',
      label: 'YouTube',
      value: '8',
    },
    {
      name: 'linkedin',
      label: 'LinkedIn',
      value: '9',
    },
    {
      name: 'tiktok',
      label: 'TikTok',
      value: '10',
    },
    {
      name: 'facebookgroup',
      label: 'Facebook Group',
      value: '11',
    },
    {
      name: 'yelp',
      label: 'Yelp',
      value: '12',
    },
    {
      name: 'whatsapp',
      label: 'WhatsApp',
      value: '13',
    },
    {
      name: 'discord',
      label: 'Discord',
      value: '14',
    },
    {
      name: 'soundcloud',
      label: 'SoundCloud',
      value: '15',
    },
    {
      name: 'applemusic',
      label: 'Apple Music',
      value: '16',
    },
  ],
  identifierTypesByName: {},
  identifierTypesByValue: {},
  identifierTypesEnum: {},

  // Note: state values are returned as strings. We index the state as a string in bleve otherwise faceting
  //       on the state field is encoded incorrectly. This means that the enum values here must be represented
  //       as the same type (string) otherwise we do not correctly check the checkbox in the option-group when
  //       a facet is selected.
  states: [
    {
      name: 'invalid',
      label: 'Unknown',
      value: '0',
    },
    {
      name: 'active',
      label: 'Active',
      value: '1',
    },
    {
      name: 'inactive',
      label: 'Inactive',
      value: '2',
    },
    {
      name: 'password',
      label: 'Password Protected',
      value: '3',
    },
    {
      name: 'redirect',
      label: 'Redirects',
      value: '4',
    },
    {
      name: 'demo',
      label: 'Demo',
      value: '5',
    },
    {
      name: 'duplicate',
      label: 'Duplicate',
      value: '6',
    },
  ],
  statesByName: {},
  statesByValue: {},
  statesEnum: {},

  // Note: state values are returned as strings. We index the state as a string in bleve otherwise faceting
  //       on the state field is encoded incorrectly. This means that the enum values here must be represented
  //       as the same type (string) otherwise we do not correctly check the checkbox in the option-group when
  //       a facet is selected.
  appStates: [
    {
      name: 'invalid',
      label: 'Unknown',
      value: '0',
    },
    {
      name: 'active',
      label: 'Active',
      value: '1',
    },
    {
      name: 'inactive',
      label: 'Inactive',
      value: '2',
    },
  ],
  appStatesByName: {},
  appStatesByValue: {},
  appStatesEnum: {},

  upsellReasons: {
    maxSearchesExceeded: 1,
    pagination: 2,
    maxListsExceeded: 3,
    unknown: 4,
    maxNotesExceeded: 5,
    nonDefaultSearch: 6,
  }
};

for (let i=0; i<constants.identifierTypes.length; i++) {
  let it = constants.identifierTypes[i];
  constants.identifierTypesByName[it.name] = it;
  constants.identifierTypesByValue[it.value] = it;
  constants.identifierTypesEnum[it.name] = it.value;
}

for (let i=0; i<constants.states.length; i++) {
  let it = constants.states[i];
  constants.statesByName[it.name] = it;
  constants.statesByValue[it.value] = it;
  constants.statesEnum[it.name] = it.value;
}

for (let i=0; i<constants.appStates.length; i++) {
  let it = constants.appStates[i];
  constants.appStatesByName[it.name] = it;
  constants.appStatesByValue[it.value] = it;
  constants.appStatesEnum[it.name] = it.value;
}

export const getIdentifierTypeByName = (name) => {
  return constants.identifierTypesByName[String(name)];
};

export const getIdentifierTypeByValue = (value) => {
  return constants.identifierTypesByValue[String(value)];
};

export const getStateByValue = (value) => {
  return constants.statesByValue[String(value)];
};

export const getAppStateByValue = (value) => {
  return constants.appStatesByValue[String(value)];
};