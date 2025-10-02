export class PlatformScanner {
  scanForTechnology(host, index, sendResponse) {
    if (index < platformFingerprints.length) {
      let config = platformFingerprints[index];
      let html = document.documentElement.outerHTML;

      for (let i = 0; i < config.fingerprints.length; i++) {
        if (html.includes(config.fingerprints[i])) {
          sendResponse({
            host: host,
            isEcommerceDomain: true,
            platform: config.platform,
          });
  
          return;
        }
      }
  
      requestIdleCallback(() => {
        this.scanForTechnology(host, index+1, sendResponse);
      }, { timeout: 2000 });
    } else {
      sendResponse({
        host: host,
        isEcommerceDomain: false,
      });
    }
  }
}

var platformFingerprints = [
  {
    platform: '2cshop',
    fingerprints: [
      `/static/images/2cshop_default.jpg`,
      `.m-b2ckf`,
      `j-collect`,
      `id="topShopCartNum"`,
    ],
  },
  {
    platform: '29next',
    fingerprints: [
      `store_nav-item store_nav-mobile-cart`,
    ],
  },
  {
    platform: '3dcart',
    fingerprints: [
      "_3d_items_collection",
      "/3dvisit.asp",
    ],
  },
  {
    platform: '82cart',
    fingerprints: [
      `content="82cart`,
      `content="82Cart`,
    ],
  },
  {
    platform: '91app',
    fingerprints: [
      `window.nineyi`,
      `cdn.91app.com`,
      `nineyi.shopId`,
    ],
  },
  {
    platform: 'abicart',
    fingerprints: [
      `.abicart.se/shop`,
    ],
  },
  {
    platform: 'alibabaminisite',
    fingerprints: [
      `window.__APLUS_ABRATE__`,
      `window.__BB = {mode: -1, scene: 'icbu_shop'};`,
    ],
  },
  {
    platform: 'americommerce',
    fingerprints: [
      `AC.storeDomain`,
    ],
  },
  {
    platform: 'aspdotnetstorefront',
    fingerprints: [
      `AspDotNetStorefrontControls`,
    ],
  },
  {
    platform: 'askas',
    fingerprints: [
      `href="/themes/`,
      `/** FILE: /themes/`,
      `/AIR_ibutik.fcgi`,
      `/includes/AIR_ibutik`,
      `function AIR_`,
      `air_VALUTA`,
      `data-ref="AIR_`,
    ],
  },
  {
    platform: 'atg',
    fingerprints: [
      "atg_store",
      "/atg/commerce",
      "/atg/user",
    ],
  },
  {
    platform: 'base',
    fingerprints: [
      "BASE-Theme-Name",
      "powered by BASE",
      "//thebase.in/js",
    ],
  },
  {
    platform: 'basekit',
    fingerprints: [
      `name="generator" content="BaseKit"`,
      `ecombasket__basekit`,
      `basekit_objects_ref`,
    ],
  },
  {
    platform: 'beatstars',
    fingerprints: [
      `//s3.amazonaws.com/beatstarsdata/`,
      `.beatstars.com/propage`,
      `//stream.beatstars.com/_web`,
    ],
  },
  {
    platform: 'bentoweb',
    fingerprints: [
      "//f.btwcdn.com/store-",
    ],
  },
  {
    platform: 'bigcartel',
    fingerprints: [
      "Big Cartel",
    ],
  },
  {
    platform: 'bigcommerce',
    fingerprints: [
      "bigcommerce.com",
    ],
  },
  {
    platform: 'boutir',
    fingerprints: [
      `property="og:site_name" content="Boutir"`,
      `window.BOUTIR_GA_ID`,
      `boutir.com/themes`,
    ],
  },
  {
    platform: 'cafe24',
    fingerprints: [
      `window.CAFE24`,
      `CAFE24.SKIN_CODE`,
      `var CAFE24API`,
    ],
  },
  {
    platform: 'cartx',
    fingerprints: [
      `cdn.oncartx.io`,
      `img.oncartx.io`,
    ],
  },
  {
    platform: 'cartzy',
    fingerprints: [
      `.mycartzy.com/media`,
    ],
  },
  {
    platform: 'ccvshop',
    fingerprints: [
      `/website/JavaScript/Vertoshop.js`,
      `function getVertoshop()`,
      `n.agent='plccv'`,
    ],
  },
  {
    platform: 'cityhive',
    fingerprints: [
      `window.cityHive`,
      `id="city-hive-`,
    ],
  },
  {
    platform: 'cleverbridge',
    fingerprints: [
      `id="cleverbridge_`,
      `static-cf.cleverbridge.com/js/Shop.js`,
    ],
  },
  {
    platform: 'coachannel',
    fingerprints: [
      `PGB_PUBLIC_PATH`,
    ],
  },
  {
    platform: 'coachy',
    fingerprints: [
      `href='/site/assets/pwpc/`,
      `.coachy.net`,
    ],
  },
  {
    platform: 'cococart',
    fingerprints: [
      `static.cococart.co/`,
    ],
  },
  {
    platform: 'colormeshop',
    fingerprints: [
      `//img.shop-pro.jp`,
      `.shop-pro.jp/PA`,
      `var Colorme =`,
    ],
  },
  {
    platform: 'commentsold',
    fingerprints: [
      `s3.commentsold.com`,
      `cdn.commentsold.com`,
    ],
  },
  {
    platform: 'commerce7',
    fingerprints: [
      `cdn.commerce7.com`,
    ],
  },
  {
    platform: 'commercehq',
    fingerprints: [
      `cdn.commercehq.com/commercehq-store`,
    ],
  },
  {
    platform: 'commerceup',
    fingerprints: [
      `<link rel="manifest" id="my-manifest-json" href="https://cst0dljetj.execute-api.ap-south-1.amazonaws.com`,
      `Made with ♥ by CommerceUp`,
      `script id="my-app-state" type="application/json">`,
    ],
  },
  {
    platform: 'convertize',
    fingerprints: [
      `io.convertiez.com.br`, // this appears to be a typo but appears on all their stores
      `io.convertize.com.br`, // this is the correct domain and also appears
    ],
  },
  {
    platform: 'custom',
    fingerprints: [
      `meta property="product`,
      `og:product`,
      `itemtype="http://schema.org/Product"`,
      `itemtype="http://schema.org/Offer"`,
      `"@type":"Product"`,
      `"@type":"Offer"`,
      `/cart`,
      `cart.aspx`,
      `/checkout`,
      `/basket`,
      `/my.basket`,
      `/panier`,
      `/carrello`,
      `/ShoppingCart.aspx`,
      `/shoppingbag`,
      `/sepetim`,
      `/Warenkorb`,
      `/warenkorb`,
      `/comprar-agora`,
      `shopping_cart.php`,
      `minicart_container`,
    ]
  },
  {
    platform: 'cyberbiz',
    fingerprints: [
      `'plcyberbiz'`,
      `ga('cyberbiz`,
    ],
  },
  {
    platform: 'deliverybizpro',
    fingerprints: [
      "var dbpGlobals",
    ],
  },
  {
    platform: 'demandware',
    fingerprints: [
      "/on/demandware",
    ],
  },
  {
    platform: 'digitalriver',
    fingerprints: [
      ".img.digitalriver.com",
    ],
  },
  {
    platform: 'dooca',
    fingerprints: [
      `cdn.dooca.store/`,
      `assets.dooca.store/`,
      `footer-logo-dooca`,
      `DoocaCommerce`,
      `doocacommerce`,
    ],
  },
  {
    platform: 'drupal',
    fingerprints: [
      // None: too hard to distinguish from regular drupal sites (and there are many of them). Will be caught by the custom platform (since it has cart links)
    ],
  },
  {
    platform: 'dukaan',
    fingerprints: [
      "mydukaan.s3.amazonaws.com",
      "api.mydukaan.io",
    ],
  },
  {
    platform: 'e37',
    fingerprints: [
      `name="generator" content="E37`,
      `//cdn37.se/`,
      `Triton.Application.initialize`,
    ],
  },
  {
    platform: 'easymyshop',
    fingerprints: [
      `easy-myshop.jp/c-cart"`,
    ],
  },
  {
    platform: 'easystore',
    fingerprints: [
      "easystore.co",
    ],
  },
  {
    platform: 'ecomz',
    fingerprints: [
      "ecomzTheme",
    ],
  },
  {
    platform: 'ecwid',
    fingerprints: [
      "app.ecwid.com",
      "ecwid-shopping-cart",
    ],
  },
  {
    platform: 'elevar',
    fingerprints: [
      "elevarloja",
    ],
  },
  {
    platform: 'empretienda',
    fingerprints: [
      `var estado_mayorista`,
      `var products_feed`,
    ],
  },
  {
    platform: 'epages',
    fingerprints: [
      "window.__EP =",
      "shopSlug:",
    ],
  },
  {
    platform: 'etsypattern',
    fingerprints: [
      `window.Etsy = window.Etsy || {}`,
      `window.Etsy.Context`,
      `etsystatic.com`,
    ],
  },
  {
    platform: 'expandcart',
    fingerprints: [
      "analytics.expandcart.com",
      "Common - ExpandCart Default",
      ".expandcart.com/index.php?route",
    ],
  },
  {
    platform: 'f1',
    fingerprints: [
      "var f1s =",
      "/js/jquery/f1s.js",
    ],
  },
  {
    platform: 'fastcommerce',
    fingerprints: [
      `name="generator" content="Fastcommerce"`,
      `FCLib$`,
    ],
  },
  {
    platform: 'farmacieinitalia',
    fingerprints: [
      `//static.farmacieinitalia.it/`,
    ],
  },
  {
    platform: 'fenicio',
    fingerprints: [
      `title="Powered by Fenicio`,
      `//fenicio.io?site=`,
    ],
  },
  {
    platform: 'fourthwall',
    fingerprints: [
      `var fourthwallTheme`,
      `.fourthwall.com/`,
    ],
  },
  {
    platform: 'futureshop',
    fingerprints: [
      `window._FS=window._FS||{};`,
      `src="/shop/js/webstore-vg.js`,
      `//r2.future-shop.jp/`,
      `a href="/p/cart"`,
    ],
  },
  {
    platform: 'funpinpin',
    fingerprints: [
      `atom__fpp`,
    ],
  },
  {
    platform: 'gambio',
    fingerprints: [
      `/GXModules/Gambio/`,
      `data-gambio-`,
      `window.gambio`,
      `Shopsoftware by Gambio GmbH`,
    ],
  },
  {
    platform: 'gatsby',
    fingerprints: [
      `meta name="generator" content="Gatsby`,
    ],
  },
  {
    platform: 'getshoptoday',
    fingerprints: [
      `Design by <a href="http://getshop.today/"`,
      `.single-products-box`,
    ],
  },
  {
    platform: 'goaffpro',
    fingerprints: [
      "//api.goaffpro.com/loader.js?shop",
    ],
  },
  {
    platform: 'godaddy',
    fingerprints: [
      `onlinestore.wsimg.com/assets/themes`,
      `onlinestore.godaddy.com`,
      `olsPage=cart`,
    ],
  },
  {
    platform: 'goimagine',
    fingerprints: [
      `data-cb-site="goimagine"`,
      `Powered by <a href="https://goimagine.com`,
      `class="custom-domain-checkout-link`,
    ],
  },
  {
    platform: 'grazecart',
    fingerprints: [
      "amazonaws.com/grazecart/",
      `name="generator" content="GrazeCart"`,
    ],
  },
  {
    platform: 'gumroad',
    fingerprints: [
      `assets.gumroad.com`,
    ],
  },
  {
    platform: 'haravan',
    fingerprints: [
      "Haravan.shop",
    ],
  },
  {
    platform: 'hcl',
    fingerprints: [
      "var WCS_CONFIG",
      "var WCParamJS",
      "/webapp/wcs/stores/servlet",
    ],
  },
  {
    platform: 'ideasoft',
    fingerprints: [
      `.myideasoft.com`,
      `n.agent='plideasoft'`,
      `IdeaCart.init`,
    ],
  },
  {
    platform: 'idosell',
    fingerprints: [
      `n.agent='plidosell'`,
    ],
  },
  {
    platform: 'imweb',
    fingerprints: [
      "cdn.imweb.me",
    ],
  },
  {
    platform: 'instamojo',
    fingerprints: [
      `stores.instamojo.com`,
    ],
  },
  {
    platform: 'intershop',
    fingerprints: [
      `/INTERSHOP/static/`,
      `/INTERSHOP/web/`,
    ],
  },
  {
    platform: 'irroba',
    fingerprints: [
      "IRROBA E-COMMERCE",
      ".irroba.com.br",
    ],
  },
  {
    platform: 'jet',
    fingerprints: [
      "NEOWEBV2",
      "AutoAddProductInWishListBeforeLogin",
    ],
  },
  {
    platform: 'jetshop',
    fingerprints: [
      `var JetshopData`,
      `JetShop.StoreControls`,
      `window.RWShopID`,
      `id="jetshop-branding"`,
    ],
  },
  {
    platform: 'jouweb',
    fingerprints: [
      "window.JOUWWEB.cart",
    ],
  },
  {
    platform: 'jtl',
    fingerprints: [
      `class="jtl_token"`,
      `jtl.ready`,
      `templates/Evo/js/jtl.`,
    ],
  },
  {
    platform: 'kajabi',
    fingerprints: [
      `kajabi-storefronts-production.kajabi-cdn.com`,
      `var Kajabi =`,
      `n.agent='plkajabi'`,
    ],
  },
  {
    platform: 'launchcart',
    fingerprints: [
      "LaunchCart.popup",
    ],
  },
  {
    platform: 'lightspeed',
    fingerprints: [
      "lightspeedhq.com",
    ],
  },
  {
    platform: 'linx',
    fingerprints: [
      `suite.linximpulse.net`,
      `window.coreLinxMeta`,
    ],
  },
  {
    platform: 'lnwshop',
    fingerprints: [
      "'pllnwshop'",
      `id="lnwbar-app"`,
    ],
  },
  {
    platform: 'lojaintegrada',
    fingerprints: [
      `content="Loja Integrada"`,
    ],
  },
  {
    platform: 'magazord',
    fingerprints: [
      `name="web-author" content="Magazord"`,
      `magazord-public.s3.amazonaws.com`,
      `Zord.set({`,
      `Zord.Cookie`,
      `Zord.Tracking`,
      `Zord.checkout`,
    ],
  },
  {
    platform: 'magento',
    fingerprints: [
      "Varien",
      "js/mage/",
      "skin/frontend",
      "Mage.Cookies",
      "$.mage.",
      "data-mage-init",
      "x-magento-init",
    ],
  },
  {
    platform: 'makane',
    fingerprints: [
      "const STORE_CURRENCY =",
    ],
  },
  {
    platform: 'makeshop',
    fingerprints: [
      "var makeshop",
      "var Makeshop",
    ],
  },
  {
    platform: 'makewebeasy',
    fingerprints: [
      `name="generator" content="MakeWebEasy"`,
    ],
  },
  {
    platform: 'matajer',
    fingerprints: [
      `.mapp.sa/webStore`,
    ],
  },
  {
    platform: 'meepshop',
    fingerprints: [
      "plmeepShop",
      "window.meepShopStore",
      `<body id="meepshop"`,
    ],
  },
  {
    platform: 'menufy',
    fingerprints: [
      `checkout.menufy.com`,
      `sitecontent-menufycom`,
    ],
  },
  {
    platform: 'mercado',
    fingerprints: [
      `@platform "mercadoshops"`,
      `app-mshops-`,
      `data-site="MS"`,
      `/mshops-`,
    ],
  },
  {
    platform: 'merchantpro',
    fingerprints: [
      `meta name="author" content="MerchantPro"`,
      `//s.cdnmpro.com/`,
    ],
  },
  {
    platform: 'meshop',
    fingerprints: [
      `var _Shop =`,
      `//cdn.meshopstore.com/`,
      `window["ShopCart"]`,
    ],
  },
  {
    platform: 'microweber',
    fingerprints: [
      `name="generator" content="Microweber"`,
    ],
  },
  {
    platform: 'mijnwebwinkel',
    fingerprints: [
      `name="generator" content="Mijnwebwinkel"`,
      `name="web_author" content="https://www.mijnwebwinkel.nl"`,
    ],
  },
  {
    platform: 'miva',
    fingerprints: [
      "var MivaVM",
      "mivaJS.",
    ],
  },
  {
    platform: 'moovin',
    fingerprints: [
      "moovin.com.br",
    ],
  },
  {
    platform: 'neto',
    fingerprints: [
      `/_mycart`,
      `netostatic.com`,
    ],
  },
  {
    platform: 'nhngodo',
    fingerprints: [
      `'plgodo'`,
      `var gdCurrencySymbol`,
    ],
  },
  {
    platform: 'netsuite',
    fingerprints: [
      "checkout.netsuite.com",
    ],
  },
  {
    platform: 'networksolutions',
    fingerprints: [
      "scripts/storefront.js",
      "jquery.producthistory.js",
    ],
  },
  {
    platform: 'nop',
    fingerprints: [
      "nopCommerce"
    ],
  },
  {
    platform: 'norce',
    fingerprints: [
      "window.bootShop",
      "storeapi.jetshop.io",
    ],
  },
  {
    platform: 'oddle',
    fingerprints: [
      `.oddle.me`,
    ],
  },
  {
    platform: 'odoo',
    fingerprints: [
      `meta name="generator" content="Odoo"`,
      `var odoo =`,
    ],
  },
  {
    platform: 'oemsaas',
    fingerprints: [
      `div id="oemsaas-section-`,
      `//app-api.oemsaas.shop/`,
      `//app.oemsaas.shop/`,
    ],
  },
  {
    platform: 'opencart',
    fingerprints: [
      "var ocVersion",
      "OpenCart is open source",
    ],
  },
  {
    platform: 'oracle',
    fingerprints: [
      "id=\"oracle-cc",
    ],
  },
  {
    platform: 'oxid',
    fingerprints: [
      `<!-- OXID eShop`,
    ],
  },
  {
    platform: 'plenty',
    fingerprints: [
      `"plenty-shop-cookie"`,
      `SID_PLENTY_ADMIN_`,
      `name="generator" content="plentymarkets"`,
      `cdn02.plentymarkets.com`,
    ],
  },
  {
    platform: 'prestashop',
    fingerprints: [
      "var prestashop =",
      "window.prestashop",
    ],
  },
  {
    platform: 'prom',
    fingerprints: [
      "my.prom.ua",
      "/cloud-cgi/static/uaprom-static",
    ],
  },
  {
    platform: 'qdm',
    fingerprints: [
      "plQDM",
      "var QDMPPID",
    ],
  },
  {
    platform: 'quickbutik',
    fingerprints: [
      `//storage.quickbutik.com/`,
    ],
  },
  {
    platform: 'rain',
    fingerprints: [
      "var knobby =",
      "window.cartVersion",
      "media.rainpos.com",
    ],
  },
  {
    platform: 'sage',
    fingerprints: [
      `//www.sagemember.com/we`,
      `alt="Powered by SAGE"`,
      `href="/cart.htm"`,
    ],
  },
  {
    platform: 'sap',
    fingerprints: [
      "ACC.config",
    ],
  },
  {
    platform: 'sapo',
    fingerprints: [
      `var Bizweb`,
      `window.BizwebAnalytics`,
    ],
  },
  {
    platform: 'salla',
    fingerprints: [
      "window.Salla = window.Salla",
    ],
  },
  {
    platform: 'satukz',
    fingerprints: [
      `//tracker.satu.kz`,
      `//images.satu.kz`,
      `//my.satu.kz/`,
    ],
  },
  {
    platform: 'sellerscommerce',
    fingerprints: [
      `//corp.sellerscommerce.com`,
      `//az777500.vo.msecnd.net/scassets/scripts/10.99/bundles/PROD_sc_initial.min.js`,
      `class="sci-shopping-cart"`,
    ],
  },
  {
    platform: 'sharetribe',
    fingerprints: [
      `sharetribe.imgix.net`,
    ],
  },
  {
    platform: 'shogun',
    fingerprints: [
      `"storePlatform"`,
    ],
  },
  {
    platform: 'shopage',
    fingerprints: [
      "do6lqjwiviruo.cloudfront.net",
    ],
  },
  {
    platform: 'shopbase',
    fingerprints: [
      "var sb_sdk",
      "var sb_shop",
      "shopbase_payments",
    ],
  },
  {
    platform: 'shopcada',
    fingerprints: [
      "Shopcada.settings",
    ],
  },
  {
    platform: 'shoper',
    fingerprints: [
      "n.agent='plshoper'",
    ],
  },
  {
    platform: 'shopexpress',
    fingerprints: [
      `img.shopexpress.com`,
      `id="G_cart_count_wrap"`,
    ],
  },
  {
    platform: 'shoplazza',
    fingerprints: [
      `window.SHOPLAZZA`,
    ],
  },
  {
    platform: 'shopline',
    fingerprints: [
      "static.shoplineapp.com",
      "shoplineimg.com",
    ],
  },
  {
    platform: 'shopmatic',
    fingerprints: [
      "cdn.myshopmatic.com",
    ],
  },
  {
    platform: 'shopify',
    fingerprints: [
      "var Shopify = Shopify",
      "sdks.shopifycdn.com/js-buy-sdk",
      "sdks.shopifycdn.com/buy-button",
    ],
  },
  {
    platform: 'shoprenter',
    fingerprints: [
      "cdn.shoprenter.hu",
    ],
  },
  {
    platform: 'shoptet',
    fingerprints: [
      "var shoptet",
    ],
  },
  {
    platform: 'shoptille',
    fingerprints: [
      `var currencySymbol`,
    ],
  },
  {
    platform: 'shopware',
    fingerprints: [
      ".shopware.store",
      "c2a_shopware.js",
    ],
  },
  {
    platform: 'shopyy',
    fingerprints: [
      `ymcart_currency_code`,
      `ymcart_client_country`,
      `ymcart_website_domain`,
    ],
  },
  {
    platform: 'sirclo',
    fingerprints: [
      "plsirclo",
      "/sirclo-prod-storefront/",
    ],
  },
  {
    platform: 'sixshop',
    fingerprints: [
      "window.ss2 =",
    ],
  },
  {
    platform: 'smartetailing',
    fingerprints: [
      `name="author" content="SmartEtailing`,
      `.sefiles.net/`,
    ],
  },
  {
    platform: 'spreecommerce',
    fingerprints: [
      "/spree/",
      "Spree.",
      "spree_user"
    ],
  },
  {
    platform: 'spreadshop',
    fingerprints: [
      `var sprdInitialState`,
      `symbol id="sprd-`,
    ],
  },
  {
    platform: 'sprwt',
    fingerprints: [
      `body id="sprwt"`,
      `back_sprwt`,
    ],
  },
  {
    platform: 'spring',
    fingerprints: [
      `webpackJsonpteespring-custom-storefront`,
    ],
  },
  {
    platform: 'square',
    fingerprints: [
      "isSquareSyncUser",
    ],
  },
  {
    platform: 'stackcommerce',
    fingerprints: [
      `.stackassets.com`,
      `//client.stackcommerce.io/`,
    ]
  },
  {
    platform: 'starweb',
    fingerprints: [
      `//cdn.starwebserver.se/`,
    ]
  },
  {
    platform: 'stoom',
    fingerprints: [
      `/plugins/stoom/`,
      `title="Stoom E-commerce | A Plataforma que evolui constantemente" href="https://stoom.com.br/"`,
      `br.com.stoom.kernel`,
    ]
  },
  {
    platform: 'storeberry',
    fingerprints: [
      `images.storeberry.chat`,
    ]
  },
  {
    platform: 'storehippo',
    fingerprints: [
      `cdn.storehippo.com`,
    ]
  },
  {
    platform: 'storeino',
    fingerprints: [
      `name="platform" content="Storeino"`,
      `storeino.b-cdn.net/u/`,
    ],
  },
  {
    platform: 'storesjp',
    fingerprints: [
      "ng-app=\"StoresJp",
      "STORES_JP =",
    ],
  },
  {
    platform: 'sumup',
    fingerprints: [
      "cdn.sumup.store",
      "checkout.sumupstore.com",
    ],
  },
  {
    platform: 'squarespace',
    fingerprints: [
      "squarespace-commerce",
    ],
  },
  {
    platform: 'takeaway',
    fingerprints: [
      `//static.takeaway.com/`,
      `//tags.tiqcdn.com/utag/takeaway`,
    ],
  },
  {
    platform: 'teechip',
    fingerprints: [
      `retail.reviews.teechip`,
      `"sl-retail.cart`,
    ],
  },
  {
    platform: 'thehutgroup',
    fingerprints: [
      "var THEHUT={}",
      "eum.thehut.net",
    ],
  },
  {
    platform: 'thinkific',
    fingerprints: [
      `assets.thinkific.com`,
      `ThinkificAnalytics`,
    ],
  },
  {
    platform: 'ticimax',
    fingerprints: [
      `//cdn.ticimax.com/`,
      `class='ticimax-`,
      `script id='ticimax-`,
    ],
  },
  {
    platform: 'tiendanube',
    fingerprints: [
      "d3ugyf2ht6aenh.cloudfront.net/stores",
    ],
  },
  {
    platform: 'tiu',
    fingerprints: [
      `//tracker.tiu.ru/endpoint`,
      `//my.tiu.ru/cloud-cgi`,
    ],
  },
  {
    platform: 'tokotalk',
    fingerprints: [
      "tokotalklive",
    ],
  },
  {
    platform: 'tossdown',
    fingerprints: [
      `<!-- Powered by Tossdown`,
      `tossdown.com/site`,
      `tossdown.com/api`,
      `tossdown.com/logos/`,
      `tossdown.site/assets/`,
      `//assets.tossdown.com/`,
      `//static.tossdown.com/`,
    ],
  },
  {
    platform: 'tray',
    fingerprints: [
      "var fbits",
      "Fbits.Usuario",
    ],
  },
  {
    platform: 'ueeshop',
    fingerprints: [
      "ueeshop_config",
      "ueeshop.ly200-cdn.com",
    ],
  },
  {
    platform: 'ultracommerce',
    fingerprints: [
      "slatwall.",
      "/custom/apps/slatwallcms",
    ],
  },
  {
    platform: 'unas',
    fingerprints: [
      `UNAS.shop=`,
      `UNAS.customer=`,
    ],
  },
  {
    platform: 'unicart',
    fingerprints: [
      `template.unicart.com`,
      `index.php?route=module/cart`,
      `div id="shopping-cart"`,
    ],
  },
  {
    platform: 'urastore',
    fingerprints: [
      "urastore1.s3.us-west-2.amazonaws.com/stores",
      "cdn.urastore.com/static",
    ],
  },
  {
    platform: 'vendre',
    fingerprints: [
      `name="author" content="Vendre Systems"`,
      `//     Denna butik levereras av Vendre        //`,
      `//     08-5000 70 55 eller www.vendre.se      //`,
    ],
  },
  {
    platform: 'virtuemart',
    fingerprints: [
      `com.virtuemart.com`,
      `var Virtuemart`,
    ],
  },
  {
    platform: 'viskan',
    fingerprints: [
      `//media.viskan.com/`,
      `//follow.viskanetm.com`,
      `//cdn.viskan.com`,
      `window._streamline`,
    ],
  },
  {
    platform: 'visualsoft',
    fingerprints: [
      "iglu:com.visualsoft.vsanalytics",
    ],
  },
  {
    platform: 'volusion',
    fingerprints: [
      "/a/j/volusion.js",
      "volusion.ready",
      "volusion.cart"
    ],
  },
  {
    platform: 'vnda',
    fingerprints: [
      `id='vndajs'`,
    ],
  },
  {
    platform: 'vtex',
    fingerprints: [
      `vtex-version`,
      `vtxctx =`,
      `content="vtex.`,
      `vtex-store`,
      `xmlns:vtex`,
      `VtexWorkspace=`,
    ],
  },
  {
    platform: 'vuestorefront',
    fingerprints: [
      `name="generator" content="Vue Storefront`,
    ],
  },
  {
    platform: 'waca',
    fingerprints: [
      "plwaca",
      "var payment_url =",
    ],
  },
  {
    platform: 'wbuy',
    fingerprints: [
      "//cdn.sistemawbuy.com.br",
    ],
  },
  {
    platform: 'webflow',
    fingerprints: [
      "data-node-type=\"commerce-cart",
      "__WEBFLOW_CURRENCY_SETTINGS",
    ],
  },
  {
    platform: 'weeblycommerce',
    fingerprints: [
      "_W.Commerce",
      "_W.Commerce.hasCart = true",
    ],
  },
  {
    platform: 'wikinggruppen',
    fingerprints: [
      `<!-- WIKINGGRUPPEN`,
      `WGR.cartParams`,
    ],
  },
  {
    platform: 'winedirect',
    fingerprints: [
      `name="platform" content="WineDirect Ecommerce`,
      `.vin65.com/css`,
      `vin65remote.cart.`,
    ],
  },
  {
    platform: 'wix',
    fingerprints: [
      "Wix Stores",
    ],
  },
  {
    platform: 'wizishop',
    fingerprints: [
      `var TEMPLATE_FOLDER = '/home/http/wizishop.com`,
      `var wiziblocks_list`,
      `WIZIBLOCK_ARRAY`,
      `/p/cart.html`,
      `<style>.wizi-parallax`,
      `/app-wiziloading.css`,
    ],
  },
  {
    platform: 'workarea',
    fingerprints: [
      `Platform: Workarea`,
      `sales@workarea.com`,
      `Platform: WebLinc`,
      `sales@weblinc.com`,
      `215-925-1800`,
      `workarea/storefront`,
      `weblinc/store_front`,
    ],
  },
  {
    platform: 'woocommerce',
    fingerprints: [
      "<!-- WooCommerce",
      "/plugins/woocommerce",
      "wc_add_to_cart_params",
      "wc_cart_fragments_params",
      "surecartComponents",
    ],
  },
  {
    platform: 'wuilt',
    fingerprints: [
      `wuilt-assets-v2-dev.s3.amazonaws.com`,
      `assets.wuiltsite.com`,
    ],
  },
  {
    platform: 'wx3',
    fingerprints: [
      `name='author' content='Wx3.com.br'`,
      `name=author content='Wx3 e-commerce'`,
      `rel="author" href='Wx3.com.br'`,
      `rel="publisher" href="//wx3.com.br"`,
      `rel=author href='Wx3 e-commerce'`,
      `rel=publisher href="//wx3.com.br"`,
      `name="twitter:creator" value="Wx3.com.br"`,
      `name=twitter:creator value="Wx3 e-commerce"`,
    ],
  },
  {
    platform: 'xshoppy',
    fingerprints: [
      "img.xshoppy.shop",
      "static-theme.xshoppy.shop",
    ],
  },
  {
    platform: 'yahoo',
    fingerprints: [
      "var storeCheckoutDomain",
      "store.yahoo.com/cgi-bin",
      "//lib.store.yahoo.net/lib/",
    ],
  },
  {
    platform: 'yampi',
    fingerprints: [
      "window.Yampi",
    ],
  },
  {
    platform: 'youcan',
    fingerprints: [
      ".youcan.shop/store-front",
      "window.Dotshop",
    ],
  },
  {
    platform: 'zammit',
    fingerprints: [
      `n.agent='pltzammit'`,
      `.myzammit.shop`,
    ],
  },
  {
    platform: 'zencart',
    fingerprints: [
      `index.php?main_page=shopping_cart`,
    ],
  },
  {
    platform: 'zoho',
    fingerprints: [
      `name="generator" content="Zoho Commerce`,
    ],
  },
  {
    platform: 'zid',
    fingerprints: [
      "media.zid.store",
    ],
  },
  {
    platform: 'zvendo',
    fingerprints: [
      "register.zvendo.com",
    ],
  },
  {
    platform: 'zyda',
    fingerprints: [
      "static.zyda.com/photos",
      "static.zyda.com/cgi-bin",
    ],
  },
];

