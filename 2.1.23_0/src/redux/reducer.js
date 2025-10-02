import {
  ADD_PAGE_DATA,
  CLEAR_PAGE_DATA,
  UPDATE_ACCOUNT,
  UPDATE_API_DOMAIN,
  UPDATE_DOMAIN,
  UPDATE_ENABLED_INTEGRATIONS,
  UPDATE_HOST_AND_HREF,
  UPDATE_INTEGRATIONS,
  UPDATE_LOADING,
  UPDATE_TLD1,
} from './actions';

const INITIAL_STATE = {
  account: null,
  apiDomain: {},
  domain: {},
  enabledIntegrations: [],
  host: '',
  href: '',
  integrations: [],
  loading: false,
  pageData: {},
  tld1: '',
};

export const reducer = (state=INITIAL_STATE, action) => {
  switch (action.type) {
    case ADD_PAGE_DATA:
      let updated = Object.assign({}, state.pageData || {});
      updated[action.key] = action.value;

      return Object.assign({}, state, {
        pageData: updated,
      });

    case CLEAR_PAGE_DATA:
      return Object.assign({}, state, {
        pageData: {},
      });

    case UPDATE_ACCOUNT:
      return Object.assign({}, state, {
        account: action.account,
      });

    case UPDATE_API_DOMAIN:
      return Object.assign({}, state, {
        apiDomain: action.apiDomain,
      });

    case UPDATE_DOMAIN:
      return Object.assign({}, state, {
        domain: action.domain,
      });

    case UPDATE_ENABLED_INTEGRATIONS:
      return Object.assign({}, state, {
        enabledIntegrations: action.enabledIntegrations,
      });

    case UPDATE_HOST_AND_HREF:
      return Object.assign({}, state, {
        host: action.host,
        href: action.href,
      });

    case UPDATE_INTEGRATIONS:
      return Object.assign({}, state, {
        integrations: action.integrations,
      });

    case UPDATE_LOADING:
      return Object.assign({}, state, {
        loading: action.loading,
      });

    case UPDATE_TLD1:
      return Object.assign({}, state, {
        tld1: action.tld1,
      });

    default:
      return state;
  }
};
