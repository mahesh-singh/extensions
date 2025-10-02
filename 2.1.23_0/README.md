> ## Chrome extension
>
> This chrome extension shows Store Leads data for each page visited by the browser.

## Instructions

- Write code
- Run `npm run build`
- Go to [chrome://extensions/](chrome://extensions/)
- Toggle 'Developer mode' in top right corner
- Click 'Load unpacked' in top left corner
- Select the root folder of this project

If you are implementing and want to test repeatedly:

- Install [Extensions Reloader](https://chrome.google.com/webstore/detail/extensions-reloader/fimgfedafeadlieiabdeeaodndnlbhid)
- Running `npm run start` will rebuild on each change in the `src` folder, and trigger a reload of the extension.
- Refresh your current tab

## CI and Release process

* Run `npm run build` and `npm run zip` to create a zip in case content needs to be checked.
  * The zip can be tested in chrome using the `load packed extension` button in [chrome://extensions/](chrome://extensions/)
  * Don't forget to bump version in `package.json` and `manifest.json`.
  * The archive (found in release/current.zip) can then be used for upload in the Chrome Store.
    https://chrome.google.com/webstore/devconsole (using tyler@storeleads.app)