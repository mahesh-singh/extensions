export class IdentifierExtractorYouTube {
  constructor(host, sendResponse) {
    this.host = host;
    this.sendResponse = sendResponse;
  }

  allDescendants(el, callback) {
    for (var i = 0; i < el.childNodes.length; i++) {
      var child = el.childNodes[i];
      let done = callback(child);
      if (done) {
        return;
      }

      this.allDescendants(child, callback);
    }
  }

  extract(isFinalRetry=false) {
    let href = window.location.href;
    let handle = window.location.pathname.replace(/^\//, '').replace(/\/$/, '');
    handle = handle.replace(/^user\//, '');
    handle = handle.replace(/^channel\//, '');
    handle = handle.replace(/^c\//, '');
    handle = handle.replace('@', '');
    handle = handle.replace(/\/videos/, '');
    handle = handle.replace(/\/streams/, '');
    handle = handle.replace(/\/playlists/, '');
    handle = handle.replace(/\/community/, '');
    handle = handle.replace(/\/about/, '');
    handle = handle.replace(/\/featured/, '');

    if (handle.includes('/')) {
      return;
    }

    let isVerified = !!document.body.querySelector('ytd-channel-name ytd-badge-supported-renderer');

    let data = {
      href: href,
      handle: handle,
      sendResponse: this.sendResponse,
      snav: isVerified,
    };
    let foundData = false;

    // Extract account name
    let el = document.body.querySelector('#channel-name #text-container');
    if (el) {
      data.snan = el.textContent.trim();
      foundData = true;
    }

    // Extract followers
    // https://www.youtube.com/user/JaguarCarsLimited
    el = document.body.querySelector('#subscriber-count');
    if (el) {
      let str = el.innerText.trim().replaceAll(' subscribers', '').trim();
      let count = this.convertCountStringToInt(str);
      if (count > 0) {
        data.snfo = count;
        foundData = true;
      }
    } else {
      el = document.body.querySelector('yt-content-metadata-view-model');
      if (el) {
        this.allDescendants(el, child => {
          if (child.textContent?.trim()?.endsWith('subscribers')) {
            let str = child.textContent.trim().replaceAll(' subscribers', '').trim();
            let count = this.convertCountStringToInt(str);
            if (count > 0) {
              data.snfo = count;
              foundData = true;
            }

            return true;
          }

          return false;
        });
      }
    }

    // Extract "not found"
    if (!data.snfo) {
      let els = Array.from(document.body.querySelectorAll('p'));
      for (let i = 0; i <= els.length; i++) {
        let el = els[i];
        if (el && el.textContent.trim() === "This page isn't available. Sorry about that.") {
          data.snnf = true;
          foundData = true;
          break;
        }
      }
    }

    // Queue delivery of social media stats, flushed via setInterval above.
    if (foundData) {
      return {
        ok: foundData,
        data: data,
      };
    }
  }

  convertCountStringToInt(input) {
    let factor = 1;
    input = input.toUpperCase();
  
    if (input.endsWith("K")) {
      factor = 1000
      input = input.slice(0, -1);
    } else if (input.endsWith("M")) {
      factor = 1000000
      input = input.slice(0, -1);
    }

    let num = parseFloat(input.replaceAll(',', '')) * factor;
    return parseInt(num);
  }
}
