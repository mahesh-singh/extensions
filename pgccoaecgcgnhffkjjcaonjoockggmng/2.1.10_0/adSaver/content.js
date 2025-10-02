/*global chrome*/
const star = `<svg class="star_image" width="24" height="24" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path fill-rule="evenodd" clip-rule="evenodd" d="M9.69894 3.51857C10.5613 1.4886 13.4385 1.4886 14.3009 3.51857L15.8585 7.18501L19.7068 7.50733C21.8843 7.6897 22.7964 10.3813 21.1783 11.8498L18.2354 14.5208L19.1987 18.957C19.6854 21.1983 17.1494 22.8572 15.2908 21.5134L11.9999 19.1339L8.70899 21.5134C6.85041 22.8573 4.3144 21.1983 4.8011 18.957L5.7644 14.5208L2.82143 11.8498C1.20334 10.3813 2.11542 7.6897 4.29293 7.50733L8.14133 7.18501L9.69894 3.51857ZM12.4601 4.30059C12.2876 3.8946 11.7122 3.8946 11.5397 4.30059L9.86418 8.2446C9.6466 8.75678 9.16334 9.10641 8.6088 9.15286L4.45985 9.50035C4.02435 9.53682 3.84194 10.0751 4.16555 10.3688L7.3224 13.234C7.7194 13.5943 7.89391 14.1391 7.78014 14.663L6.75555 19.3814C6.65821 19.8297 7.16541 20.1614 7.53712 19.8927L11.121 17.3013C11.6456 16.9221 12.3543 16.9221 12.8788 17.3013L16.4627 19.8927C16.8344 20.1614 17.3416 19.8297 17.2443 19.3814L16.2197 14.663C16.1059 14.1391 16.2804 13.5943 16.6774 13.234L19.8342 10.3688C20.1578 10.0751 19.9754 9.53682 19.5399 9.50035L15.391 9.15286C14.8365 9.10641 14.3532 8.75678 14.1356 8.2446L12.4601 4.30059Z" fill="#707BA0"/></svg>`;
const starActive = `<svg width="24" height="24" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path d="M10.6087 2.93784C11.1137 1.68609 12.8859 1.68609 13.3908 2.93784L15.3281 7.73995C15.3989 7.91538 15.5626 8.03585 15.7511 8.05124L20.6173 8.4483C21.9367 8.55596 22.48 10.1954 21.4859 11.0697L17.7934 14.3173C17.6568 14.4375 17.5962 14.6225 17.6353 14.8002L18.8161 20.1673C19.1111 21.508 17.5994 22.5077 16.4811 21.7115L12.2898 18.7272C12.1162 18.6036 11.8833 18.6036 11.7098 18.7272L7.51842 21.7115C6.40016 22.5077 4.88847 21.508 5.18343 20.1673L6.36421 14.8002C6.40331 14.6225 6.34275 14.4375 6.2061 14.3173L2.51346 11.0697C1.5194 10.1954 2.06266 8.55595 3.38209 8.4483L8.2484 8.05123C8.43694 8.03585 8.60066 7.91538 8.67143 7.73995L10.6087 2.93784Z" fill="#225AEA"/></svg>`;
const starLoading = `<svg width="24" height="24" viewBox="0 0 24 24" class="always-enable-animations" xmlns="http://www.w3.org/2000/svg"><style>.spinner_P7sC {transform-origin:center;animation-name:spinner_svv2!important;animation-duration:.75s;animation-iteration-count:infinite;animation-timing-function:linear}@keyframes spinner_svv2{100%{transform:rotate(360deg)}}</style><path fill="#225aea" d="M10.14,1.16a11,11,0,0,0-9,8.92A1.59,1.59,0,0,0,2.46,12,1.52,1.52,0,0,0,4.11,10.7a8,8,0,0,1,6.66-6.61A1.42,1.42,0,0,0,12,2.69h0A1.57,1.57,0,0,0,10.14,1.16Z" class="spinner_P7sC always-enable-animations"/></svg>`;

let token = null;
chrome.storage.local.get(null, function(result) {
  token = result.token;
});

let pendingStars = [];

let current_state = false;
let was_called_start = false;
let was_called_scroll = false;
let current_stateForScroll = false;
let IntervalForScroll;

let seenAds = [];
let statesOfTheAds = [];
let firstArrayOfButtons = [];
let secondArrayOfButtons = [];
let showOnlyAds = false;

let lastTimerId = 0;
let scroll_is_on = false;

function timestamp() {
  function pad(n) {
    return n < 10 ? '0' + n : n;
  }

  const d = new Date();
  const dash = '-';
  const colon = ':';
  return (
    d.getFullYear() +
    dash +
    pad(d.getMonth() + 1) +
    dash +
    pad(d.getDate()) +
    ' ' +
    pad(d.getHours()) +
    colon +
    pad(d.getMinutes()) +
    colon +
    pad(d.getSeconds())
  );
}

const getBrowserDatetime = () => timestamp() + ' ' + new Date().toString().match(/([A-Z]+[\+-][0-9]+)/)[1];

const getPostId = (ad) => ad?.split('subscription_target_id')?.[1]?.split('"')?.[2]?.split(',')?.[0]?.replace('"', '');

const getEveryPosts = () => {
  let allPosts = document.querySelectorAll('[data-pagelet^="FeedUnit_"], [class=x1lliihq]');
  let filteredAllPosts = [...allPosts].filter(el => el?.childNodes?.length);
  return [...filteredAllPosts];
};

/*const fakeMouseEnterEvent = new MouseEvent('mouseover', {
  bubbles: true,
  cancelable: true,
  view: window
});*/

window.addEventListener(
  'getChromeData',
  function(datas) {
    let data = JSON.parse(datas.detail);
    data.browser_datetime = getBrowserDatetime();
    fetch(ads_endpoint, {
      headers: {
        'Content-Type': 'application/json',
        'Extension-Token': endpoint_access_token,
        'Extension-User-Token': token,
      },
      method: 'POST',
      body: JSON.stringify(data),
    })
      .then((response) => response.json())
      .then((data) => {
        try {
          if (data && !data.error) {
            chrome.storage.sync.set({
              publications: data.publications,
              advertisers: data.advertisers,
              favorites: data.favorites,
              todays_publications: data.todays_publications,
              todays_advertisers: data.todays_advertisers,
              todays_favorites: data.todays_favorites,
            });
            chrome.runtime.sendMessage({
              message: 'metrics_were_updated',
            });
          }
        } catch (e) {
          //let attached = true
        }
      });
  },
  false,
);

window.addEventListener(
  'stopTheScroll',
  function() {
    clearInterval(IntervalForScroll);
    current_stateForScroll = false;
    chrome.runtime.sendMessage({ message: 'setTheFlickerInactive' });
  },
  false,
);

window.addEventListener(
  'sendFavorites',
  function(datas) {
    const data = JSON.parse(datas.detail);
    data.browser_datetime = getBrowserDatetime();
    const url = data.state === true ? favourite_posts_endpoint : favourite_posts_endpoint_unsave;

    fetch(url, {
      headers: {
        'Content-Type': 'application/json',
        'Extension-Token': endpoint_access_token,
        'Extension-User-Token': token,
      },
      method: 'POST',
      body: JSON.stringify(data),
    })
      .then((response) => response.json())
      .then((data) => {
        try {
          if (data && !data.error) {
            chrome.storage.sync.set({
              publications: data.publications,
              advertisers: data.advertisers,
              favorites: data.favorites,
              todays_publications: data.todays_publications,
              todays_advertisers: data.todays_advertisers,
              todays_favorites: data.todays_favorites,
            });
            let postId = JSON.parse(datas?.detail)?.ad_publication;
            pendingStars = pendingStars.filter(el => el !== postId);
            chrome.runtime.sendMessage({
              message: 'metrics_were_updated',
            });
          }
        } catch (e) {
          //let attached = true
        }
      });
  },
  false,
);

window.addEventListener(
  'sendPayload',
  function(datas) {
    const data = JSON.parse(datas.detail);
    data.browser_datetime = getBrowserDatetime();
    chrome.storage.local.get(['token'], function(result) {
      fetch(ads_endpoint, {
        headers: {
          'Content-Type': 'application/json',
          'Extension-Token': endpoint_access_token,
          'Extension-User-Token': result.token?.length ? result?.token : token,
        },
        method: 'POST',
        body: JSON.stringify(data),
      })
        .then((response) => response.json())
        .then((data) => {
          try {
            if (data && !data.error) {
              chrome.storage.sync.set({
                publications: data.publications,
                advertisers: data.advertisers,
                favorites: data.favorites,
                todays_publications: data.todays_publications,
                todays_advertisers: data.todays_advertisers,
                todays_favorites: data.todays_favorites,
              });
              chrome.runtime.sendMessage({
                message: 'metrics_were_updated',
              });
            }
          } catch (e) {
            //let attached = true
          }
        });
    });
  },
  false,
);

function runAutoScrollChecks() {
  if (seenAds.length > min_amount_of_posts_to_refresh) {
    window.location.reload();
  } else {
    scroll_is_on = false;
    window.dispatchEvent(new CustomEvent('stopTheScroll'));
  }
}

function resetTheTimer() {
  if (lastTimerId) {
    clearTimeout(lastTimerId);
  }
  lastTimerId = setTimeout(runAutoScrollChecks, time_to_check_for_posts);
}

function createAButton(post_id, page_id, postState, name, url) {
  try {
    let btn1 = document.createElement('button');
    statesOfTheAds.push(!postState);
    btn1.className = 'favorites_button';
    let lnght = seenAds.length;

    btn1.addEventListener('click', () => {
      if (pendingStars.includes(post_id)) return;
      pendingStars.push(post_id);

      let thing = {
        ad_publication: post_id,
        state: statesOfTheAds[lnght],
      };
      window.dispatchEvent(new CustomEvent('sendFavorites', { detail: JSON.stringify(thing) }));
      statesOfTheAds[lnght] = !statesOfTheAds[lnght];
    }, false);

    function watchChanges() {
      if (btn1.innerHTML === starLoading) return;
      btn1.innerHTML = pendingStars.includes(post_id) ?
        starLoading
        :
        !statesOfTheAds[lnght] ?
          starActive
          :
          star;
      btn1.style.cursor = pendingStars.includes(post_id) ?
        'not-allowed'
        :
        'pointer';
    }

    setInterval(watchChanges, 500);

    secondArrayOfButtons.push({ button: btn1, url: url, name: name });
    const div = document.createElement('div');
    const btn = document.createElement('a');
    btn.className = 'ad_library_button';
    div.className = 'ad_library_container';
    btn.innerHTML = 'Ad Library';
    btn.target = '_blank';
    btn.href = ad_library_link[0] + name + ad_library_link[1];
    div.appendChild(btn);
    let firstArrayOfButtonsCopy = [...firstArrayOfButtons, { button: div, url: url, name: name }];
    firstArrayOfButtons.push({ button: div, url: url, name: name });

    if (firstArrayOfButtonsCopy.length) {
      let everyPost = getEveryPosts().filter(post => !post.innerHTML.includes('ad_library_container')).reverse();
      for (const post of everyPost) {
        if (!firstArrayOfButtonsCopy.length) break;
        setTimeout(() => addButton(post, showOnlyAds, true), 500);
      }
    }
  } catch (e) {
  }
}

function addButton(post, state, isAddSeenAds) {
  firstArrayOfButtons.forEach(function(button, index) {
    try {
      if ((post.innerText?.includes(button.name) || post.innerHTML?.includes(button.url)) && !post.innerHTML.includes('ad_library_container')) {
        if (state && (post.className === 'x1lliihq' || post?.dataset?.pagelet?.includes('FeedUnit_'))) {
          post.style.height = 'auto';
          post.style.opacity = '1';
        }
        if (scroll_is_on === true) resetTheTimer();
        const border = document.createElement('div');
        border.style.width = '0px';
        border.style.height = '24px';
        border.style.margin = '0 6px 0 12px';
        border.style.borderLeft = '1px solid rgba(255,255,255,0.1)';
        const border2 = document.createElement('div');
        border2.style.width = '0px';
        border2.style.height = '24px';
        border2.style.margin = '0 12px 0 6px';
        border2.style.borderLeft = '1px solid rgba(255,255,255,0.1)';
        const final_div = document.createElement('div');
        final_div.style.display = 'flex';
        final_div.style.alignItems = 'center';
        const parent = post.querySelector('.x1cy8zhl.x78zum5.x1q0g3np.xod5an3.xz9dl7a.x1ye3gou.xn6708d');
        const child = post.querySelector('.xqcrz7y.x78zum5.x1qx5ct2.x1y1aw1k.x1sxyh0.xwib8y2.xurb0ha.xw4jnvo');
        const btn = firstArrayOfButtons[index].button;
        final_div.appendChild(btn);
        final_div.appendChild(border);
        // firstArrayOfButtons.splice(index, 1)
        const btn2 = secondArrayOfButtons[index].button;
        final_div.appendChild(btn2);
        final_div.appendChild(border2);
        // secondArrayOfButtons.splice(index, 1)
        parent.insertBefore(final_div, child);

        if (isAddSeenAds) seenAds.push(post);
      }
    } catch (e) {
    }
  });
}

function scriptsHandler() {
  let scripts = document.querySelectorAll('script:not([src])');
  scripts.forEach(function(each) {
    if (each.innerText.includes('SponsoredData') || each.innerText?.includes('CometAdsSideFeedUnit')) {
      if (each.innerText.includes('SponsoredData')) {
        const post_id = getPostId(each.innerText);
        if (post_id !== 'SPONSORED' && Boolean(post_id)) {
          const name = each?.innerText?.split(',"name":"')?.[1]?.split('\",')?.[0];
          const url = each?.innerText?.split('"profile_url":"')?.[1]?.replace(/\\/g, '')?.split('",')?.[0];
          const page_id = each?.innerText?.split('Page","id":"')?.length < 2 ?
            each?.innerText?.split('User","id":"')?.[1]?.split('"}')?.[0]?.split(',')?.[0]?.replace('"', '')
            :
            each?.innerText?.split('Page","id":"')?.[1].split('"}')?.[0]?.split(',')?.[0]?.replace('"', '');
          const thing = {
            post_id: post_id,
            page_id: page_id,
            post_raw_data: each.innerText,
            name: name,
            url: url,
          };
          createAButton(post_id, page_id, false, name, url);
          window.dispatchEvent(new CustomEvent('sendPayload', {
            detail: JSON.stringify(thing),
          }));
        }
      } else {
      //   feed side sponsored posts
      }
    }
  });
}

function defineButtons() {
  function wait_and_attach(each, state) {
    // setTimeout(() => {
    addButton(each, state, true);
    // }, 2500)
  }

  scriptsHandler();

  function runACheck() {
    let everyPost = getEveryPosts();

    everyPost.forEach(function(post) {
      //let temp = post.innerHTML
      if (showOnlyAds === true) {
        //post.innerHTML = "";
        post.style.height = '0';
        post.style.opacity = '0';
        wait_and_attach(post, true);
      } else {
        wait_and_attach(post, false);
      }
    });
  }

  const mutObserver = new MutationObserver(function(mutations) {
    mutations && mutations.forEach(function(mutation) {
      //let isAd = 0
      if (mutation.addedNodes.length < 1) return;
      if (mutation.addedNodes[0]?.innerHTML === '') return;
      let each = mutation.addedNodes[0];
      let post = each?.children?.[0]?.className === 'x78zum5 xdt5ytf' ? each?.children?.[0] : each;

      if (!post.innerHTML.includes('ad_library_container')) {
        if (showOnlyAds && (post.className === 'x1lliihq' || post?.dataset?.pagelet?.includes('FeedUnit_') || post.className === 'x78zum5 xdt5ytf')) {
          //each.innerHTML = "";
          post.style.height = '0';
          post.style.opacity = '0';
        }
        wait_and_attach(post, showOnlyAds);
      }
    });
  });

  let isStartObserver = false;

  function startObserver() {

    const feeditself = document.querySelector('.x1hc1fzr.x1unhpq9.x6o7n8i > div[role=\'feed\'] > div:not([aria-hidden])') || document.querySelector('.x1hc1fzr.x1unhpq9.x6o7n8i > div')?.lastElementChild || document.querySelector('[data-pagelet="MainFeed"] > div > div > div');

    if (!isStartObserver && feeditself && feeditself.getAttribute('role') !== 'article') {
      mutObserver.observe(feeditself, {
        childList: true,
        //subtree: true,
      });
      isStartObserver = true;
    } else {
      setTimeout(startObserver, 400);
    }
  }

  startObserver();
  runACheck();
}

window.addEventListener('load', function load() {
  window.removeEventListener('load', load, false);
  setTimeout(() => defineButtons(), 3000);
  setTimeout(() => scriptsHandler(), 3000);
}, false);

chrome.runtime.onMessage.addListener(function(request, sender, sendResponse) {
  if (request.message === 'start()') {
    sendResponse({ status: true });
    if (request?.action && request?.action === 'stop') {
      current_state = false;
      was_called_start = true;
    } else current_state = !current_state;
    if (current_state === true && !was_called_start) {
      was_called_start = true;
      start();
    } else {
      was_called_start = false;
      current_stateForScroll = false;
      seenAds = [];
      showOnlyAds = false;

      if (!request.hasOwnProperty('action') && request?.action !== 'stop') window.location.reload();
    }
  } else if (request.message === 'scroll()') {
    sendResponse({ status: true });
    if (request?.action && request?.action === 'stop') {
      current_stateForScroll = false;
      was_called_scroll = true;
    } else current_stateForScroll = !current_stateForScroll;
    if (current_stateForScroll === true && !was_called_scroll) {
      was_called_scroll = true;
      scroll_is_on = true;
      IntervalForScroll && clearInterval(IntervalForScroll);

      IntervalForScroll = setInterval(function() {
        let top = window.pageYOffset || document.documentElement.scrollTop;
        let containerScrollHeight = document.documentElement.offsetHeight || document.documentElement.scrollHeight;
        if (containerScrollHeight - top > 600 || document.documentElement.scrollTop === 0) {
          let nexTop = top + getRandomInt(400) + 200;
          top = (nexTop < containerScrollHeight) ? nexTop : containerScrollHeight;
        }
        scrollY(top);
      }, 1500);
    } else {
      was_called_scroll = false;
      clearInterval(IntervalForScroll);
      scroll_is_on = false;
    }
  } else if (request.message === 'check_if_present') {
    sendResponse({ message: 'im_here' });
  } else if (request.message === 'getPost') {
    const { url, formData } = request.data;
    const headers = request.data.headers || [];
    const postData = new FormData();
    for (let key in formData) {
      if (formData.hasOwnProperty(key)) {
        let value = formData[key];
        postData.append(key, value);
      }
    }
    postData.append('ignore', 'true');

    const newHeaders = new Headers();
    headers.forEach(({ name, value }) => name !== 'Content-Type' && newHeaders.append(name, value));

    const requestOptions = {
      method: 'POST',
      headers: newHeaders,
      body: postData,
    };

    fetch(url, requestOptions)
      .then(function(response) {
        if (response.ok) {
          return response.text();
        } else {
          throw new Error('Network error: ' + response.status);
        }
      })
      .then(function(data) {
        let ads = data.split('\n');

        try {
          let countAds = 0;
          setTimeout(() => scriptsHandler(), 3000);
          ads.forEach(function(_ad) {
            try {
              let ad = JSON.parse(_ad);

              if (ad.label === 'CometNewsFeed_viewerConnection$stream$CometNewsFeed_viewer_news_feed' || (ad['data']?.['viewer']?.['news_feed']?.['edges']?.[0]?.['node']?.['comet_sections']?.['content']?.['story']?.['sponsored_data'] !== null && Boolean(ad['data']?.['viewer']?.['news_feed']?.['edges']?.[0]?.['node']?.['comet_sections']?.['content']?.['story']?.['sponsored_data']))) {
                if ((ad.data?.['node']?.['comet_sections']?.['content']?.['story']?.['sponsored_data'] !== null && Boolean(ad.data?.['node']?.['comet_sections']?.['content']?.['story']?.['sponsored_data']))
                  || (ad['data']?.['viewer']?.['news_feed']?.['edges']?.[0]?.['node']?.['comet_sections']?.['content']?.['story']?.['sponsored_data'] !== null && Boolean(ad['data']?.['viewer']?.['news_feed']?.['edges']?.[0]?.['node']?.['comet_sections']?.['content']?.['story']?.['sponsored_data']))
                  || (ad.data?.sponsored_auction_distance > 0 && Boolean(ad.data?.['node']?.['comet_sections']?.['content']?.['story']?.['lbl_sp_data']))
                  || Boolean(ad.data?.node?.data_spon_lbl)
                  || Boolean(ad.data?.['node']?.['comet_sections']?.['content']?.['story']?.['data_spon_lbl'])
                ) {
                  if (ad.data?.['node']?.['comet_sections']?.['content']?.['story']?.['sponsored_data'] !== null && Boolean(ad.data?.['node']?.['comet_sections']?.['content']?.['story']?.['sponsored_data'])) {
                    //label type of ad
                    let post_id = ad?.data?.node?.comet_sections?.feedback?.story?.story_ufi_container?.story?.post_id;
                    let {
                      id,
                      name,
                    } = ad?.data?.node?.comet_sections?.context_layout?.story?.comet_sections?.actor_photo?.story?.actors?.[0] || ad?.data?.node?.comet_sections?.content?.story?.actors?.[0];
                    let url = ad?.data?.node?.comet_sections?.context_layout?.story?.comet_sections?.actor_photo?.story?.actors?.[0]?.profile_url || ad?.data?.node?.comet_sections?.content?.story?.actors?.[0]?.url;
                    createAButton(
                      post_id.toString(),
                      id.toString(),
                      false,
                      name.toString(),
                      url.toString(),
                    );
                    let thing = {
                      post_id: post_id,
                      page_id: id,
                      name: name,
                      url: url,
                      post_raw_data: JSON.stringify(ad),
                    };
                    countAds += 1;
                    window.dispatchEvent(new CustomEvent('getChromeData', { detail: JSON.stringify(thing) }));
                  } else if (ad['data']?.['viewer']?.['news_feed']?.['edges']?.[0]?.['node']?.['comet_sections']?.['content']?.['story']?.['sponsored_data'] !== null && Boolean(ad['data']?.['viewer']?.['news_feed']?.['edges']?.[0]?.['node']?.['comet_sections']?.['content']?.['story']?.['sponsored_data'])) {
                    let post_id = ad['data']?.['viewer']?.['news_feed']?.['edges']?.[0]?.['node']?.comet_sections?.feedback?.story?.story_ufi_container?.story?.post_id;
                    let {
                      id,
                      name,
                      url,
                    } = ad['data']['viewer']['news_feed']['edges'][0]['node']['comet_sections']['context_layout']['story']['comet_sections']['actor_photo']['story']['actors'][0];

                    createAButton(
                      post_id.toString(),
                      id.toString(),
                      false,
                      name.toString(),
                      url.toString(),
                    );
                    let thing = {
                      post_id: post_id,
                      page_id: id,
                      name: name,
                      url: url,
                      post_raw_data: JSON.stringify(ad),
                    };
                    countAds += 1;
                    window.dispatchEvent(new CustomEvent('getChromeData', { detail: JSON.stringify(thing) }));
                  } else if ((ad.data?.sponsored_auction_distance > 0 && Boolean(ad.data?.['node']?.['comet_sections']?.['content']?.['story']?.['lbl_sp_data']))) {
                    let post_id = ad?.data?.node?.comet_sections?.content?.story?.post_id || ad?.data?.node?.comet_sections?.feedback?.story?.story_ufi_container?.story?.post_id;
                    let {
                      id,
                      name,
                      url,
                    } = ad?.data?.node?.comet_sections?.context_layout?.story?.comet_sections?.actor_photo?.story?.actors?.[0] || ad?.data?.node?.comet_sections?.content?.story?.actors?.[0];

                    createAButton(
                      post_id.toString(),
                      id.toString(),
                      false,
                      name.toString(),
                      url.toString(),
                    );
                    let thing = {
                      post_id: post_id,
                      page_id: id,
                      name: name,
                      url: url,
                      post_raw_data: JSON.stringify(ad),
                    };
                    countAds += 1;
                    window.dispatchEvent(new CustomEvent('getChromeData', { detail: JSON.stringify(thing) }));
                  } else if (Boolean(ad.data?.node?.data_spon_lbl) || Boolean(ad.data?.['node']?.['comet_sections']?.['content']?.['story']?.['data_spon_lbl'])) {
                    let post_id = ad?.data?.node?.comet_sections?.content?.story?.post_id || ad?.data?.node?.comet_sections?.feedback?.story?.story_ufi_container?.story?.post_id;
                    let {
                      id,
                      name,
                      url,
                    } = ad?.data?.node?.comet_sections?.context_layout?.story?.comet_sections?.actor_photo?.story?.actors?.[0] || ad?.data?.node?.comet_sections?.content?.story?.actors?.[0];

                    createAButton(
                      post_id.toString(),
                      id.toString(),
                      false,
                      name.toString(),
                      url.toString(),
                    );
                    let thing = {
                      post_id: post_id,
                      page_id: id,
                      name: name,
                      url: url,
                      post_raw_data: JSON.stringify(ad),
                    };
                    countAds += 1;
                    window.dispatchEvent(new CustomEvent('getChromeData', { detail: JSON.stringify(thing) }));
                  }
                }
              } else {
                if (ad?.['data']?.['viewer']?.['news_feed']?.['edges']?.[0]?.sponsored_auction_distance) {
                  let post_id = ad['data']?.['viewer']?.['news_feed']?.['edges']?.[0]?.['node']?.comet_sections?.feedback?.story?.story_ufi_container?.story?.post_id;
                  let {
                    id,
                    name,
                    url,
                  } = ad['data']['viewer']['news_feed']['edges'][0]['node']['comet_sections']['context_layout']['story']['comet_sections']['actor_photo']['story']['actors'][0];

                  let thing = {
                    post_id: post_id,
                    page_id: id,
                    name: name,
                    url: url,
                    post_raw_data: JSON.stringify(ad),
                  };

                  createAButton(
                    post_id.toString(),
                    id.toString(),
                    false,
                    name.toString(),
                    url.toString(),
                  );
                  countAds += 1;
                  window.dispatchEvent(new CustomEvent('getChromeData', { detail: JSON.stringify(thing) }));
                } else {
                  /* new structure search sponsored post on Watch Page */
                  let post_id = ad?.data?.node?.comet_sections?.feedback?.story?.feedback_context?.feedback_target_with_context?.ufi_renderer?.feedback?.subscription_target_id || ad?.data?.node?.comet_sections?.feedback?.story?.feedback_context?.feedback_target_with_context?.ufi_renderer?.feedback?.comet_ufi_summary_and_actions_renderer?.feedback?.subscription_target_id;
                  let {
                    id,
                    name,
                  } = ad?.data?.node?.comet_sections?.context_layout?.story?.comet_sections?.actor_photo?.story?.actors?.[0] || ad?.data?.node?.comet_sections?.content?.story?.actors?.[0];
                  let url = ad?.data?.node?.comet_sections?.context_layout?.story?.comet_sections?.actor_photo?.story?.actors?.[0]?.profile_url || ad?.data?.node?.comet_sections?.content?.story?.actors?.[0]?.url;

                  if ((ad.data?.['node']?.['comet_sections']?.['content']?.['story']?.['sponsored_data'] !== null || ad['data']?.['viewer']?.['news_feed']?.['edges']?.[0]?.['node']?.['comet_sections']?.['content']?.['story']?.['sponsored_data'] !== null) && post_id && id && name && url) {

                    let thing = {
                      post_id: post_id,
                      page_id: id,
                      name: name,
                      url: url,
                      post_raw_data: JSON.stringify(ad),
                    };

                    createAButton(
                      post_id.toString(),
                      id.toString(),
                      false,
                      name.toString(),
                      url.toString(),
                    );
                    countAds += 1;
                    window.dispatchEvent(new CustomEvent('getChromeData', { detail: JSON.stringify(thing) }));

                  }
                }
              }
            } catch (err) {
            }
          });
        } catch (err) {
        }
      })
      .catch(function(err) {
      });
  } else if (request.message === 'checkAdBlock') {
    const REQUEST_URL = 'https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js';
    const REQUEST_CONFIG = {
      method: 'HEAD',
      mode: 'no-cors',
    };
    fetch(REQUEST_URL, REQUEST_CONFIG)
      .then((response) => {
        chrome.storage.local.set({ adBlocker: response.redirected || false });
        chrome.runtime.sendMessage({ message: 'checkAdBlockInner', adBlocker: response.redirected || false });
      })
      .catch(() => {
        chrome.storage.local.set({ adBlocker: true });
        chrome.runtime.sendMessage({ message: 'checkAdBlockInner', adBlocker: true });
      });
  }
});

function clear_the_page() {
  let everyPost = getEveryPosts();
  everyPost.forEach(function(post) {
    if (post.innerHTML.includes('ad_library_container')) return;
    addButton(post, false);
    try {
      if (!post.innerHTML.includes('ad_library_container')) {
        post.style.height = '0';
        post.style.opacity = '0';
      }
    } catch (e) {
    }
  });
}

function start() {
  showOnlyAds = true;
  scrollY(0);
  clear_the_page();
}

function scrollY(whereTo) {
  window.scrollTo({ left: 0, top: whereTo, behavior: 'smooth' });
}

function getRandomInt(max) {
  return Math.floor(Math.random() * max);
}
