/*global chrome*/

document.addEventListener('DOMContentLoaded', function () {
  chrome.tabs.query({
    active: true,
    currentWindow: true
  }, function (tabs) {
    chrome.tabs.sendMessage(tabs[0].id, {
      message: "check_if_present"
    }, function () {
      let url = new URL(tabs[0].url).origin;
      if (chrome.runtime.lastError || !url.includes("facebook.")) {
        getRating()
        initModalInteraction();
        chrome.storage.local.get([
          //False is the default value when first opening the extension
          'token'
        ], function (items) {
          if (document.getElementById('secondThing')) document.getElementById('secondThing').href = dashboard_link + items.token
          document.getElementById('idText').innerHTML += items.token
        })
        chrome.storage.sync.get([
          //False is the default value when first opening the extension
          'publications'
        ], function (items) {
          document.getElementById("ads_found_metric").innerHTML = numberWithCommas(items.publications)
        })
        chrome.storage.sync.get(['serverStatus', 'serverMessage'], function (items) {
          if (items.serverStatus) {
            alertTheUser(items.serverMessage)
          }
        })
        chrome.storage.sync.get([
          //False is the default value when first opening the extension
          'todays_publications'
        ], function (items) {
          document.getElementById("ads_found_today_metric").innerHTML = numberWithCommas(items.todays_publications)
        })
        chrome.storage.sync.get([
          //False is the default value when first opening the extension
          'advertisers'
        ], function (items) {
          document.getElementById("advertisers_found_metric").innerHTML = numberWithCommas(items.advertisers)
        })
        chrome.storage.sync.get([
          //False is the default value when first opening the extension
          'todays_advertisers'
        ], function (items) {
          document.getElementById("advertisers_found_today_metric").innerHTML = numberWithCommas(items.todays_advertisers)
        })
        chrome.storage.sync.get([
          //False is the default value when first opening the extension
          'favorites'
        ], function (items) {
          document.getElementById("favorite_ads_metric").innerHTML = numberWithCommas(items.favorites)
        })
        chrome.storage.sync.get([
          //False is the default value when first opening the extension
          'todays_favorites'
        ], function (items) {
          document.getElementById("favorite_ads_today_metric").innerHTML = numberWithCommas(items.todays_favorites)
        })
        document.getElementById("firstThing").style.display = "none"
        document.getElementById("showAdsLabel").style.display = "none"
        document.getElementById("autoScrollLabel").style.display = "none"
        return // Permission error, tab closed, etc.
      } else if (!chrome.runtime.lastError && url.includes('facebook.')) {
        getRating()
        initModalInteraction();
        chrome.storage.local.get([
          //False is the default value when first opening the extension
          'token'
        ], function (items) {
          if (document.getElementById('secondThing')) document.getElementById('secondThing').href = dashboard_link + items.token
          document.getElementById('idText').innerHTML += items.token
        })
        chrome.storage.sync.get(['serverStatus', 'serverMessage'], function (items) {
          if (items.serverStatus) {
            alertTheUser(items.serverMessage)
          }
        })
        chrome.storage.sync.get([
          //False is the default value when first opening the extension
          `${tabs[0]?.id}`
        ], function (items) {
          document.getElementById('s1').checked = items?.[`${tabs[0]?.id}`]?.s1 === 1
        })

        chrome.storage.sync.get([
          //False is the default value when first opening the extension
          `${tabs[0]?.id}`
        ], function (items) {
          document.getElementById('s2').checked = items?.[`${tabs[0]?.id}`]?.s2 === 1
          document.getElementById("firstThing").style.display = "flex"
          if (document.getElementById('secondThing')) document.getElementById("secondThing").style.display = "block"
        })

        chrome.storage.sync.get([
          //False is the default value when first opening the extension
          'publications'
        ], function (items) {
          document.getElementById("ads_found_metric").innerHTML = numberWithCommas(items.publications)
        })

        chrome.storage.sync.get([
          //False is the default value when first opening the extension
          'todays_publications'
        ], function (items) {
          document.getElementById("ads_found_today_metric").innerHTML = numberWithCommas(items.todays_publications)
        })

        chrome.storage.sync.get([
          //False is the default value when first opening the extension
          'advertisers'
        ], function (items) {
          document.getElementById("advertisers_found_metric").innerHTML = numberWithCommas(items.advertisers)
        })

        chrome.storage.sync.get([
          //False is the default value when first opening the extension
          'todays_advertisers'
        ], function (items) {
          document.getElementById("advertisers_found_today_metric").innerHTML = numberWithCommas(items.todays_advertisers)
        })

        chrome.storage.sync.get([
          //False is the default value when first opening the extension
          'favorites'
        ], function (items) {
          document.getElementById("favorite_ads_metric").innerHTML = numberWithCommas(items.favorites)
        })

        chrome.storage.sync.get([
          //False is the default value when first opening the extension
          'todays_favorites'
        ], function (items) {
          document.getElementById("favorite_ads_today_metric").innerHTML = numberWithCommas(items.todays_favorites)
        })

        document.getElementById("s1").addEventListener("click", function () {
          chrome.runtime.sendMessage({
            message: "showAds",
            id: tabs[0]?.id
          })
          chrome.storage.sync.get([
            //False is the default value when first opening the extension
            `${tabs[0]?.id}`
          ], function (items) {
            chrome.storage.sync.set({[`${tabs[0]?.id}`]: {...items?.[`${tabs[0]?.id}`], s1: items?.[`${tabs[0]?.id}`]?.s1 === 0 ? 1 : 0}})
          })
        })

        document.getElementById("s2").addEventListener("click", function () {
          chrome.runtime.sendMessage({
            message: "scroll",
            id: tabs[0]?.id
          })
          chrome.storage.sync.get([
            //False is the default value when first opening the extension
            `${tabs[0]?.id}`
          ], function (items) {
            chrome.storage.sync.set({[`${tabs[0]?.id}`]: {...items?.[`${tabs[0]?.id}`], s2: items?.[`${tabs[0]?.id}`]?.s2 === 0 ? 1 : 0}})
          })
        })
        document.getElementById("gotoFacebookLabel").style.display = "none"
        document.getElementById("button-switch").style.display = "block"
      }
    })
  })
})

async function getCurrentTabID() {
  let queryOptions = {active: true, currentWindow: true}
  // `tab` will either be a `tabs.Tab` instance or `undefined`.
  let [tab] = await chrome.tabs.query(queryOptions)
  return tab?.id
}

chrome.runtime.onMessage.addListener(function (request) {
  let tabID = getCurrentTabID();
  if (request.message === "update_metrics" || request.message === "metrics_were_updated") {
    update_metrics()
  } else if (request.message === 'serverCheck') {
    if (request.data.serverStatus) {
      alertTheUser(request.data.serverMessage)
    }
  } else if (request.message === 'setTheFlickerInactive') {
    chrome.storage.sync.set({[`${tabID}`]: { s1: 0, s2: 0}})
    document.getElementById("s2").checked = false
    document.getElementById("s1").checked = false
  } else if (request.message === 'saveRateInner') {
    rateHandler(request?.rating || 0);
    initRate(request?.rating || 0);
  } else if (request.message === 'getRateInner') {
    rateHandler(request?.rating || 0);
    initRate(request?.rating || 0);
  } else if (request.message === 'checkAdBlockInner') {
    let modalBg = document.getElementById('modal-bg-block');
    if (request?.adBlocker) {
      if (modalBg.classList.contains('hidden')) modalBg.classList.remove('hidden');
    } else {
      modalBg.classList.add('hidden');
    }
  }else {
    document.getElementById('errorField').childNodes[1].innerHTML = 'Something went wrong.. Refresh the popup..'
  }
})

function update_metrics() {
  chrome.storage.sync.get([
    //False is the default value when first opening the extension
    'publications'
  ], function (items) {
    document.getElementById("ads_found_metric").innerHTML = numberWithCommas(items.publications)
  })

  chrome.storage.sync.get([
    //False is the default value when first opening the extension
    'todays_publications'
  ], function (items) {
    document.getElementById("ads_found_today_metric").innerHTML = numberWithCommas(items.todays_publications)
  })

  chrome.storage.sync.get([
    //False is the default value when first opening the extension
    'advertisers'
  ], function (items) {
    document.getElementById("advertisers_found_metric").innerHTML = numberWithCommas(items.advertisers)
  })

  chrome.storage.sync.get([
    //False is the default value when first opening the extension
    'todays_advertisers'
  ], function (items) {
    document.getElementById("advertisers_found_today_metric").innerHTML = numberWithCommas(items.todays_advertisers)
  })

  chrome.storage.sync.get([
    //False is the default value when first opening the extension
    'favorites'
  ], function (items) {
    document.getElementById("favorite_ads_metric").innerHTML = numberWithCommas(items.favorites)

  })

  chrome.storage.sync.get([
    //False is the default value when first opening the extension
    'todays_favorites'
  ], function (items) {
    document.getElementById("favorite_ads_today_metric").innerHTML = numberWithCommas(items.todays_favorites)
  })
}

function alertTheUser(message) {
  const alertText = document.getElementById('errorFieldText')
  document.getElementsByTagName('body')[0].style.minHeight = '632px'
  document.getElementById('errorField').style.display = 'flex'
  if(alertText){
    alertText.innerHTML = message
  }
}

function numberWithCommas(x = 0) {
  return x?.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",")
}

function getRating() {
  chrome.runtime.sendMessage({
    message: "getRate",
  });
}

function rateHandler(rate=0) {
  let starsWrapper = document.getElementById('stars-wrapper');
  let id;
  starsWrapper.addEventListener('mouseover', e => {
      if (e?.target !== e?.currentTarget) {
        if (e?.target?.tagName?.toLowerCase() === 'svg') {
          id = e?.target?.parentNode?.dataset?.id || id;
        } else if (e?.target?.tagName?.toLowerCase() === 'path') {
          id = e?.target?.parentNode?.parentNode?.dataset?.id || id;
        } else {
          id = e?.target.dataset.id || id;
        }
      }
      initRate(id);
  });
  starsWrapper.addEventListener('mouseleave', e => {
    initRate(rate);
  });
}

function initRate(rate = 0) {
  let stars = document.getElementById('stars-wrapper').children;
  [...stars].forEach(star => {
    if (star.dataset.id <= rate) star.classList.add('active');
    else star.classList.remove('active');
  });
}

function initModalInteraction() {
  let stars = document.querySelectorAll('span.star');
  let closeModal = document.getElementById('close_modal');
  let doneBtn = document.getElementById('thank_you_btn');
  let doneBlockBtn = document.getElementById('thank_you_btn-block');
  let closeBlockModal = document.getElementById('close_modal-block');
  closeModal.addEventListener('click', () => {
    toggleModal();
  });
  doneBtn.addEventListener('click', () => {
    toggleModal();
  });
  doneBlockBtn.addEventListener('click', () => {
    toggleBlockModal();
    setTimeout(() => {
      chrome.runtime.sendMessage({
        message: "closePopup",
      });
    }, 300)
  });
  closeBlockModal.addEventListener('click', () => {
    toggleBlockModal();
    setTimeout(() => {
      chrome.runtime.sendMessage({
        message: "closePopup",
      });
    }, 300)
  });
  stars.forEach(star => {
    star.addEventListener('click', () => {
      chrome.runtime.sendMessage({
        message: "saveRate",
        rate: star?.dataset?.id
      });
      if (star?.dataset?.id === '5') {
        window.open('https://chromewebstore.google.com/detail/dropship-product-research/pgccoaecgcgnhffkjjcaonjoockggmng/reviews', '_blank');
      } else {
        toggleModal();
      }
    })
  })
}

function toggleModal() {
  let modalBg = document.getElementById('modal-bg');
  modalBg.classList.toggle('hidden');
}

function toggleBlockModal() {
  let modalBg = document.getElementById('modal-bg-block');
  modalBg.classList.toggle('hidden');
}
