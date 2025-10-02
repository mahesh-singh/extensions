(function () {
  'use strict';

  const storageKeySendDataToStoreLeads = 'sdtsl';
  const storageKeyServerDomain = 'sd';
  const storageKeySuppressIconStateChange = 'sisc';
  const storageKeyChromeExtensionDataCollectorKey = 'scedc';

  const defaultServerDomain = 'storeleads.app';

  function writeToChromeLocalStorage(key, value) {
    // Store the list of selected fields to show in chrome.storage.local.
    let o = {};
    o[key] = value;
    chrome.storage.local.set(o);
  }

  const constants = {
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

  async function getAPIDomain() {
    return new Promise((resolve) => {
      chrome.storage.local.get(storageKeyServerDomain, (result) => {
        switch (result[storageKeyServerDomain]) {
          case "dev.storeleads.app":
          case "staging.storeleads.app":
            resolve(result[storageKeyServerDomain]);
            break;
          default:
            resolve(defaultServerDomain);
        }
      });
    });
  }

  async function getAPIRoot() {
    return new Promise((resolve) => {
      getAPIDomain().then(domain => {
        resolve('https://' + domain + '/json/public/api/chrome/v1');
      });
    });
  }

  // @ts-nocheck

  // Notes:
  // - console.logs are visible through chrome://extensions/ (background scripts)

  // https://developer.chrome.com/docs/extensions/mv2/background_pages/
  /*
  	Extensions are event based programs used to modify or enhance the
  	Chrome browsing experience. Events are browser triggers, such
  	as navigating to a new page, removing a bookmark, or closing a
  	tab. Extensions monitor these events in their background script,
  	then react with specified instructions.

  	A background page is loaded when it is needed, and unloaded when
  	it goes idle. Some examples of events include:

  	The extension is first installed or updated to a new version.
  	The background page was listening for an event, and the event
  	is dispatched.	A content script or other extension sends
  	a message.  Another view in the extension, such as a popup,
  	calls runtime.getBackgroundPage.  Once it has been loaded, a
  	background page will stay running as long as it is performing
  	an action, such as calling a Chrome API or issuing a network
  	request. Additionally, the background page will not unload until
  	all visible views and all message ports are closed. Note that
  	opening a view does not cause the event page to load, but only
  	prevents it from closing once loaded.

  	Effective background scripts stay dormant until an event they
  	are listening for fires, react with specified instructions,
  	then unload.
  */

  chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  	const { msg } = /** @type {Object} */ request;

  	let debug = !!constants.cachedAccount?.is_admin;
  	if (debug) {
  		 console.log('background script chrome.runtime.onMessage', msg, request);
  	}

  	switch (msg) {
  		case '__GET_PAGE_DETAILS':
  			getTabInformation((host, href, data) => {
  				setIconState(host, href, data.domain, data.badge_text);

  				sendResponse({
  					host,
  					href,
  					data,
  				});
  			});
  			break;
  		case '__SEND_PRODUCT_DETAILS':
  			if (request.u?.length && request.body?.length) {
  				getAPIRoot().then(apiRoot => {
  					let url = apiRoot + '/product';
  					return fetch(url, {
  						method: 'PUT',
  						headers: {
  							'Content-Type': 'application/json'
  						},
  						credentials: 'include',
  						body: JSON.stringify({
  							u: request.u,
  							body: request.body,
  						}),
  					}).catch((e) => {
  						console.log(e);
  						// No need to throw from this endpoint since we don't want to surface errors in the UI.
  						// throw e;
  					});
  				});
  			}
  			break;
      case '__SM_CRAWL_RESULT':
        let data = request.data || {};
        if (data && data.snfo) {
          chrome.tabs.query({active: true, currentWindow: true}, (tabs) => {
            if (tabs && tabs.length) {
              let tab = tabs[0];
              getAPIRoot().then(apiRoot => {
                data.supplemental = true;
                reportSocialMediaData(tab, apiRoot, data);
              });
            }
          });
        }
        break;
  		case '__LOGOUT':
  			constants.cachedAccount = {};
  			break;
  		}

  	return true;
  });

  // https://developer.chrome.com/docs/extensions/reference/tabs/#event-onActivated
  /*
  	Fires when the active tab in a window changes. Note that the
  	tab's URL may not be set at the time this event fired, but you can
  	listen to onUpdated events so as to be notified when a URL is set.

  	This is triggered when switching to a different tab.
  */
  chrome.tabs.onActivated.addListener(() => {
  	// console.log('chrome.tabs.onActivated', new Date().getTime());

  	clearIconState();
  	getTabInformation((host, href, data) => {
  		setIconState(host, href, data.domain, data.badge_text);
  	});
  });

  // https://developer.chrome.com/docs/extensions/reference/tabs/#event-onUpdated
  // Fired when a tab is updated (ie. navigating to a new url).
  // 2022/09/09 update: now called every second (possibly due to the addition of setInterval to flush socialMediaStats)
  //                    call to clearIconState causes the icon to flash when it is cleared and then reset to previous content.
  chrome.tabs.onUpdated.addListener((tabId, changeInfo, tab) => {
  	// console.log('chrome.tabs.onUpdated', new Date().getTime());

  	// Debounce clear so that it only happens when the host changes.
  	getCurrentURLAndHost((url, host) => {
      if (tab && tab.url) {
        maybeAddUrlToAutoClose(tab.url);
      }

  		if (constants.lastHost !== host) {
  			clearIconState();
  			constants.lastHost = host;
  		}
  	});

  	getTabInformation((host, href, data) => {
  		setIconState(host, href, data.domain, data.badge_text);
  	});
  });

  /*
   * @param {String} host - the host of the active tab
   * @return {boolean}
   *
   * Determine whether an API call should be make for the given hostname.
   */
  function skipRequestForHost(host) {
  	if (host === 'localhost') {
  		return true;
  	}

  	let isIPAddressRegex = /^(25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\.(25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\.(25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\.(25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)$/;
  	if (isIPAddressRegex.test(host)) {
  		return true;
  	}

  	// Ignore common hosts that will never have data.
  	let skipHosts = {
      "admin.shopify.com": true,
      "app.apollo.io": true,
      "app.slack.com": true,
      "app2a.outreach.io": true,
      "accounts.google.com": true,
      "calendar.google.com": true,
      "console.cloud.google.com": true,
      "chrome.google.com": true,
      "cloud.google.com": true,
      "dashboard.stripe.com": true,
      "datastudio.google.com": true,
      "docs.google.com": true,
      "drive.google.com": true,
      "gmail.com": true,
      "google.com": true,
      "gorgias.gorgias.com": true,
      "mail.google.com": true,
      "meet.google.com": true,
      "paper.dropbox.com": true,
      "www.openai.com": true,
      "platform.openai.com": true,
      "www.crunchbase.com": true,
      "www.google.com": true,
      "www.notion.so": true,
      defaultServerDomain: true,
    };
  	if (skipHosts[host]) {
  		return true;
  	}

  	// Ignore common host suffixes that will never have data.
  	let skipHostSuffixes = [
      ".force.com",
      ".hubspot.com",
      ".outreach.com",
    ];
  	if (skipHostSuffixes.some(suffix => host.endsWith(suffix))) {
  		return true;
  	}

  	// Ignore invalid domains (e.g., chrome://extensions)
  	return !host.includes('.');
  }

  /**
   * @param {(elements: String, String, Object) => void} cb
   **/
  function getCurrentURLAndHost(cb) {
  	chrome.tabs.query({active: true, currentWindow: true}, (tabs) => {
  		if (tabs && tabs.length) {
  			let tab = tabs[0];
  			let url = tab.url;

  			if (url && url.length) {
  				let u;
  				try {
  					u = new URL(url);
  				} catch (e) {
  					console.log(`getCurrentURLAndHost new URL err ${e} on ${url}`);
  					return;
  				}

  				cb(url, u.hostname, {});
  			}
  		}
  	});
  }

  function encodeGetParams(p) {
  	return Object.keys(p).sort().map((k) => {
  		return [k, p[k]].map(encodeURIComponent).join('=')
  	}).join('&');
  }


  function isSocialNetworkDomain(host) {
  	let socialNetworkDomains = [
      'fb.com',
      'fb.me',
      'facebook.com',
      'instagram.com',
      'snapchat.com',
      'twitter.com',
      'youtube.com',
      'linkedin.com',
      'yelp.com',
      'x.com',
    ];

    let socialNetworkDomainsWithCCTLDs = [
      'pinterest.', // note: pinterest uses ccTLDs
      'tiktok.', // note: pinterest uses ccTLDs
    ];

  	return !!(socialNetworkDomains.find(s => host.endsWith(s)) || socialNetworkDomainsWithCCTLDs.find(s => host.includes(s)));
  }

  /**
   * @param {(elements: String, String, Object) => void} cb
   */
  function getTabInformation(cb) {
  	getCurrentURLAndHost((url, host) => {
  		// Ignore requests on odd urls (chrome://extensions/)
  		if (skipRequestForHost(host)) {
  			cb(host, url, { account: constants.cachedAccount });
  			return;
  		}

  		let isSocialNetwork = false;

  		switch (host) {
  			case 'apps.shopify.com':
  				chrome.tabs.query({active: true, currentWindow: true}, (tabs) => {
  					if (tabs && tabs.length) {
  						let tab = tabs[0];

  						getAPIRoot().then(apiRoot => {
  							chrome.tabs.sendMessage(tab.id, {
  								msg: '__ADD_CONTENT_ON_SHOPIFY_APP_STORE_APP_DETAIL_PAGE',
  							}, (data) => {
  								if (data) {
  									if (data.appIdentifier && data.appIdentifier.length) {
  										// Fetch app data.
  										let url = apiRoot + '/app/1.' + data.appIdentifier;
  										fetch(url, {
  											method: 'GET',
  											headers: { 'Content-Type': 'application/json' },
  											credentials: 'include',
  										}).then(response => response.json())
  										.then(responseData => {
  											chrome.tabs.sendMessage(tab.id, {
  												msg: '__ADD_SHOPIFY_APP_DATA',
  												data: responseData,
  											});
  										}).catch((e) => console.log(e));
  									}

  									if (data.reviewData && data.reviewData.length) {
  										data.reviewData.forEach(reviewData => {
  											// Fetch domain data by sitename.
  											let url = apiRoot + '/domain-by-site-name/' + encodeURI(reviewData.siteName);
  											url += '?' + encodeGetParams({ fields: '*,apps' });
  											fetch(url, {
  												method: 'GET',
  												headers: { 'Content-Type': 'application/json' },
  												credentials: 'include',
  											}).then(response => response.json())
  											.then(responseData => {
  												chrome.tabs.sendMessage(tab.id, {
  													msg: '__ADD_REVIEW_DATA',
  													siteName: reviewData.siteName,
  													data: responseData,
  												});
  											}).catch((e) => console.log(e));
  										});
  									}
  								}
  							});

  							chrome.tabs.sendMessage(tab.id, {
  								msg: '__FIND_SHOPIFY_APP_STORE_APP_SUMMARY_CARDS',
  							}, (data) => {
  								if (data) {
  									if (data && data.cards && data.cards.length) {
  										data.cards.forEach(card => {
  											let url = apiRoot + '/app/1.' + card.appIdentifier;
  											url += '?' + encodeGetParams({ summary: 'true' });

  											fetch(url, {
  												method: 'GET',
  												headers: { 'Content-Type': 'application/json' },
  												credentials: 'include',
  											}).then(response => response.json())
  											.then(responseData => {
  												chrome.tabs.sendMessage(tab.id, {
  													msg: '__ADD_SHOPIFY_APP_SUMMARY_CARD_DATA',
  													data: responseData,
  													card: card,
  												});
  											}).catch((e) => console.log(e));
  										});
  									}
  								}
  							});
  						});
  					}
  				});

  				break;
  			default:
  				isSocialNetwork = isSocialNetworkDomain(host);
  		}

  		// On social media sites, immediately send __IS_SOCIAL_MEDIA_PROFILE to skip the debounce logic below which may suppress the message.
  		let pagePath;
  		if (isSocialNetwork) {
  			chrome.tabs.query({active: true, currentWindow: true}, (tabs) => {
          if (tabs && tabs.length) {
            let tab = tabs[0];
   
            chrome.storage.sync.get(storageKeySendDataToStoreLeads, (result) => {
              let val = result[storageKeySendDataToStoreLeads];
              let sendDataToStoreLeads = (typeof(val) === 'boolean') ? val : true;
   
              if (sendDataToStoreLeads) {
  							maybeAddUrlToAutoClose(tab.url);

                getAPIRoot().then(apiRoot => {
                  setTimeout(() => {
                    chrome.tabs.sendMessage(tab.id, {
                      msg: "__IS_SOCIAL_MEDIA_PROFILE",
                    }, (data) => {
                      if (data && (data.snfo || data.snnf || data.rfq)) {
                        reportSocialMediaData(tab, apiRoot, data);
   
                        chrome.storage.local.get(storageKeyChromeExtensionDataCollectorKey, (result) => {
                          let val = result[storageKeyChromeExtensionDataCollectorKey];
                          let enabled = (typeof(val) === 'boolean') ? val : true;
   
                          if (enabled) {
                            chrome.action.setBadgeText({text: '✓'});
                            chrome.action.setBadgeBackgroundColor({color: '#a5d6a7'});
   
                            // console.log('__IS_SOCIAL_MEDIA_PROFILE', data);
   
                            // If the link contains #autoclose=true, then close the tab after data is sent to Store Leads.
                            ifShouldAutoCloseURL(tab.url, () => {
                              chrome.tabs.remove(tab.id, () => {});
                            });
                          }
                        });
  										}
                    });
                  }, 250);
                });
              }
            });
          }
        });

  			// Set the page path on social media networks so that we can retrieve details for domains linked to the social media account.
  			// e.g., https://www.facebook.com/harborfreight
  			try {
  				let pageURL = new URL(url);
  				pagePath = pageURL.pathname;
  			} catch (e) {
  				console.log(`getCurrentURLAndHost new URL err ${e} on ${url}`);
  				return;
  			}
  		}

  		// Initialize a few variables that may have been garbage collected when the service worker went to sleep.
  		if (typeof(constants.cachedAccount) !== 'object') {
  			constants.cachedAccount = {};
  		}

  		if (typeof(constants.cachedAccount) !== 'object') {
  			constants.cachedAccount = {};
  		}

  		if (typeof(constants.inflightRequests) !== 'object') {
  			constants.inflightRequests = {};
  		}

  		// Debounce frequent requests for the same domain.
  		// Do not debounce requests on social networks since the page path changes frequently and we need the path to
  		// identify the account being looked at which, in turn, identifies the ecommerce store associated with the account.
  		let debounceKey = isSocialNetwork ? host + pagePath : host;
  		let ts = new Date().getTime();

  		let maxCacheAge = 7500;
  		if (constants.dataCacheByDomain && constants.dataCacheByDomain[debounceKey]) {
  			// Do not allow requests for data for the same domain more than once every 5 seconds.
  			let o = constants.dataCacheByDomain[debounceKey];
  			if (o.ts && ((ts - o.ts) < maxCacheAge)) {
  				cb(host, url, o.data);
  				return;
  			} else {
  				delete(constants.dataCacheByDomain[debounceKey]);
  			}
  		}

  		if (constants.inflightRequests[debounceKey]) {
  			// console.log('skipping due to inflight request for debounceKey', debounceKey);
  			return;
  		}

  		// Fetch domain details from the Store Leads API.
  		constants.inflightRequests[debounceKey] = true;
  		return getAPIRoot().then(apiRoot => {
  			let fetchURL = `${apiRoot}/domain/${host}`;
  			// On social network sites, send the page path so that we can identify the specific social network
  			// account and then use that information on the server to return matching data (ie. the ecommerce
  			// store associated with that account).
  			if (isSocialNetwork) {
  				fetchURL += '?' + encodeGetParams({ path: pagePath });
  			}

  			return fetch(fetchURL, {
  				method: 'GET',
  				headers: {
  					'Content-Type': 'application/json'
  				},
  				credentials: 'include',
  			}).then((response) => {
  				constants.inflightRequests[debounceKey] = false;

  				if (response.status === 429) {
  					return response.json();
  				} else if (response.status >= 400) {
  					// TODO: show broken icon state.
  					return {};
  				}

  				return response.json();
  			}).then((data) => {
  				constants.cachedAccount = data.account;
  				!!constants.cachedAccount?.is_admin;

  				// If the response does not include a domain (or an error), then the domain is
  				// not in the Store Leads database. If the extension has not opted out of sending
  				// missing domain data to Store Leads, then send a message to the content script
  				// to see if the domain is an ecommerce site.
  				if (data?.domain?.name?.length && !data?.error?.length) {
  					chrome.storage.sync.get(storageKeySendDataToStoreLeads, (result) => {
  						let val = result[storageKeySendDataToStoreLeads];
  						let sendDataToStoreLeads = (typeof(val) === 'boolean') ? val : true;

  						if (sendDataToStoreLeads) {
  							chrome.tabs.query({active: true, currentWindow: true}, (tabs) => {
  								if (tabs && tabs.length) {
  									let tab = tabs[0];

  									// If we sent the event too quickly, the content script may not have
  									// set up the event handler yet, so delay a short time.
  									// Note: setTimeout removed since it does not work in service workers.
  									chrome.tabs.sendMessage(tab.id, {
  										msg: "__IS_ECOMMERCE_DOMAIN",
  									}, (data) => {
  										if (data) {
  											// If this is an ecommerce domain, then create a MissingDomain record
  											// so that the domain will be included in the next data update.
  											if (data.isEcommerceDomain) {
  												// Send hostname to Store Leads.
  												fetch(`${apiRoot}/missing-domain`, {
  													method: 'POST',
  													headers: { 'Content-Type': 'application/json' },
  													credentials: 'include',
  													body: JSON.stringify({
  														name: data.host,
  														platform: data.platform,
  													}),
  												}).catch((e) => console.log(e));
  											}
  										}
  									});
  								}
  							});
  						}
  					});
  				}

  				// Short-term cache of result for debouncing purposes.
  				if (data.domain && Object.keys(data.domain).length) {
  					let newTS = new Date().getTime();
  					constants.dataCacheByDomain[debounceKey] = {
  						ts: newTS,
  						data: data,
  					};

  					// Flush old cache entries.
  					for (const [key, entry] of Object.entries(constants.dataCacheByDomain)) {
  						if ((newTS - entry.ts) >= maxCacheAge) {
  							delete(constants.dataCacheByDomain[key]);
  						}
  					}
  				}
  				cb(host, url, data);
  			})
  			.catch(() => constants.inflightRequests[debounceKey] = false);
  		});
  	});
  }

  /**
   * @param {String} host - the host of the active tab
   * @param {String} href - the href of the active tab
   * 
   * Changes icon state to "disabled" (grayscale) when we don't have relevant info to display for a tab.
   */
  function setIconState(host='', href='', domain={}, badgeText='') {
  	// console.log('setIconState', host, href, account, domain)

  	const domainMatch = (domain && domain.name && domain.name.length);
  	const suffix = domainMatch ? '' : '_without';

  	chrome.action.setIcon({
  		path: `../meta_assets/icon${suffix}.png`
  	});

  	chrome.storage.local.get(storageKeySuppressIconStateChange, (result) => {
  		let changeIconState = true;

  		let val = result[storageKeySuppressIconStateChange];
  		if (typeof(val) === 'boolean') {
  			changeIconState = !val;
  		}

  		if (changeIconState) {
  			if (badgeText?.length) {
  				chrome.action.setBadgeText({text: badgeText});
  				chrome.action.setBadgeBackgroundColor({color: '#696969'});
  			} else {
  				chrome.action.setBadgeText({text: ''});
  			}
  		}
  	});
  }

  function clearIconState() {
  	chrome.action.setIcon({
  		path: `../meta_assets/icon_without.png`,
  	});
  	chrome.action.setBadgeText({text: ''});
  }


  function reportSocialMediaData(tab, apiRoot, data) {
    // Send to Store Leads.
    fetch(`${apiRoot}/social-media`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify(data),
    }).then(response => response.json()).then(data => {
      if (data && data.next?.url?.length) {
        chrome.tabs.sendMessage(tab.id, {
          msg: "__SM_CRAWL",
          data: data.next,
        });
      }
    }).catch((e) => console.log(e));
   }
   
   function maybeAddUrlToAutoClose(url) {
    let autoClose = url.includes('#autoclose=true');
    if (!autoClose) {
      return
    }
   
    url = url.replace('#autoclose=true', '');
   
    let key = 'urlstoautoclose';
    chrome.storage.local.get(key, (result) => {
      let urlMap = result[key] || {};
      urlMap[url] = Date.now();
   
      writeToChromeLocalStorage(key, urlMap);
    });
   }
   
   function ifShouldAutoCloseURL(url, callback) {
    url = url.replace('#autoclose=true', '');
   
    let key = 'urlstoautoclose';
    chrome.storage.local.get(key, (result) => {
      let urlMap = result[key] || {};
      let ts = urlMap[url];
   
      if (!ts) {
        return;
      }
   
      let threshold = 5 * 60000; // 5 minutes
      let now = Date.now();
      if ((now - ts) < threshold) {
        callback();
      }
   
      // Now, iterate over all keys and remove old ones.
      let changed = false;
      for (const [key, value] of Object.entries(urlMap)) {
        if ((now - value) > threshold) {
          delete(urlMap[key]);
          changed = true;
        }
      }
   
      if (changed) {
        writeToChromeLocalStorage(key, urlMap);
      }
    });
  }

})();
