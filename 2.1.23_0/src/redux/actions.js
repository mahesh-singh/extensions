export const ADD_PAGE_DATA = 'ADD_PAGE_DATA';
export const CLEAR_PAGE_DATA = 'CLEAR_PAGE_DATA';
export const UPDATE_ACCOUNT = 'UPDATE_ACCOUNT';
export const UPDATE_API_DOMAIN = 'UPDATE_API_DOMAIN';
export const UPDATE_DOMAIN = 'UPDATE_DOMAIN';
export const UPDATE_ENABLED_INTEGRATIONS = 'UPDATE_ENABLED_INTEGRATIONS';
export const UPDATE_HOST_AND_HREF = 'UPDATE_HOST_AND_HREF';
export const UPDATE_INTEGRATIONS = 'UPDATE_INTEGRATIONS';
export const UPDATE_LOADING = 'UPDATE_LOADING';
export const UPDATE_TLD1 = 'UPDATE_TLD1';



const addPageData = (key, value) => {
  return {
    type: ADD_PAGE_DATA,
    key,
    value,
  };
};

const clearPageData = () => {
  return {
    type: CLEAR_PAGE_DATA,
  };
};

const updateAccount = (account) => {
  return {
    type: UPDATE_ACCOUNT,
    account,
  };
};

const updateAPIDomain = (apiDomain) => {
  return {
    type: UPDATE_API_DOMAIN,
    apiDomain,
  };
};

const updateDomain = (domain) => {
  return {
    type: UPDATE_DOMAIN,
    domain,
  };
};

const updateEnabledIntegrations = (enabledIntegrations) => {
  return {
    type: UPDATE_ENABLED_INTEGRATIONS,
    enabledIntegrations,
  };
};

const updateHostAndHREF = (host, href) => {
  return {
    type: UPDATE_HOST_AND_HREF,
    host,
    href,
  };
};

const updateIntegrations = (integrations) => {
  return {
    type: UPDATE_INTEGRATIONS,
    integrations,
  };
};

const updateLoading = (loading) => {
  return {
    type: UPDATE_LOADING,
    loading,
  };
};

const updateTLD1 = (tld1) => {
  return {
    type: UPDATE_TLD1,
    tld1,
  };
};

export const actions = {
  addPageData,
  clearPageData,
  updateAccount,
  updateAPIDomain,
  updateDomain,
  updateEnabledIntegrations,
  updateHostAndHREF,
  updateIntegrations,
  updateLoading,
  updateTLD1,
};