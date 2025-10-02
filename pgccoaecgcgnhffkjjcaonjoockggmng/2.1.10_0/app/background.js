(() => {
  !function(e){var t;"object"==typeof exports?module.exports=e():"function"==typeof define&&define.amd?define(e):("undefined"!=typeof window?t=window:"undefined"!=typeof global?t=global:"undefined"!=typeof self&&(t=self),t.objectHash=e())}(function(){return function r(o,i,u){function s(n,e){if(!i[n]){if(!o[n]){var t="function"==typeof require&&require;if(!e&&t)return t(n,!0);if(a)return a(n,!0);throw new Error("Cannot find module '"+n+"'")}e=i[n]={exports:{}};o[n][0].call(e.exports,function(e){var t=o[n][1][e];return s(t||e)},e,e.exports,r,o,i,u)}return i[n].exports}for(var a="function"==typeof require&&require,e=0;e<u.length;e++)s(u[e]);return s}({1:[function(w,b,m){!function(e,n,s,c,d,h,p,g,y){"use strict";var r=w("crypto");function t(e,t){t=u(e,t);var n;return void 0===(n="passthrough"!==t.algorithm?r.createHash(t.algorithm):new l).write&&(n.write=n.update,n.end=n.update),f(t,n).dispatch(e),n.update||n.end(""),n.digest?n.digest("buffer"===t.encoding?void 0:t.encoding):(e=n.read(),"buffer"!==t.encoding?e.toString(t.encoding):e)}(m=b.exports=t).sha1=function(e){return t(e)},m.keys=function(e){return t(e,{excludeValues:!0,algorithm:"sha1",encoding:"hex"})},m.MD5=function(e){return t(e,{algorithm:"md5",encoding:"hex"})},m.keysMD5=function(e){return t(e,{algorithm:"md5",encoding:"hex",excludeValues:!0})};var o=r.getHashes?r.getHashes().slice():["sha1","md5"],i=(o.push("passthrough"),["buffer","hex","binary","base64"]);function u(e,t){var n={};if(n.algorithm=(t=t||{}).algorithm||"sha1",n.encoding=t.encoding||"hex",n.excludeValues=!!t.excludeValues,n.algorithm=n.algorithm.toLowerCase(),n.encoding=n.encoding.toLowerCase(),n.ignoreUnknown=!0===t.ignoreUnknown,n.respectType=!1!==t.respectType,n.respectFunctionNames=!1!==t.respectFunctionNames,n.respectFunctionProperties=!1!==t.respectFunctionProperties,n.unorderedArrays=!0===t.unorderedArrays,n.unorderedSets=!1!==t.unorderedSets,n.unorderedObjects=!1!==t.unorderedObjects,n.replacer=t.replacer||void 0,n.excludeKeys=t.excludeKeys||void 0,void 0===e)throw new Error("Object argument required.");for(var r=0;r<o.length;++r)o[r].toLowerCase()===n.algorithm.toLowerCase()&&(n.algorithm=o[r]);if(-1===o.indexOf(n.algorithm))throw new Error('Algorithm "'+n.algorithm+'"  not supported. supported values: '+o.join(", "));if(-1===i.indexOf(n.encoding)&&"passthrough"!==n.algorithm)throw new Error('Encoding "'+n.encoding+'"  not supported. supported values: '+i.join(", "));return n}function a(e){if("function"==typeof e)return null!=/^function\s+\w*\s*\(\s*\)\s*{\s+\[native code\]\s+}$/i.exec(Function.prototype.toString.call(e))}function f(o,t,i){i=i||[];function u(e){return t.update?t.update(e,"utf8"):t.write(e,"utf8")}return{dispatch:function(e){return this["_"+(null===(e=o.replacer?o.replacer(e):e)?"null":typeof e)](e)},_object:function(t){var n,e=Object.prototype.toString.call(t),r=/\[object (.*)\]/i.exec(e);r=(r=r?r[1]:"unknown:["+e+"]").toLowerCase();if(0<=(e=i.indexOf(t)))return this.dispatch("[CIRCULAR:"+e+"]");if(i.push(t),void 0!==s&&s.isBuffer&&s.isBuffer(t))return u("buffer:"),u(t);if("object"===r||"function"===r||"asyncfunction"===r)return e=Object.keys(t),o.unorderedObjects&&(e=e.sort()),!1===o.respectType||a(t)||e.splice(0,0,"prototype","__proto__","constructor"),o.excludeKeys&&(e=e.filter(function(e){return!o.excludeKeys(e)})),u("object:"+e.length+":"),n=this,e.forEach(function(e){n.dispatch(e),u(":"),o.excludeValues||n.dispatch(t[e]),u(",")});if(!this["_"+r]){if(o.ignoreUnknown)return u("["+r+"]");throw new Error('Unknown object type "'+r+'"')}this["_"+r](t)},_array:function(e,t){t=void 0!==t?t:!1!==o.unorderedArrays;var n=this;if(u("array:"+e.length+":"),!t||e.length<=1)return e.forEach(function(e){return n.dispatch(e)});var r=[],t=e.map(function(e){var t=new l,n=i.slice();return f(o,t,n).dispatch(e),r=r.concat(n.slice(i.length)),t.read().toString()});return i=i.concat(r),t.sort(),this._array(t,!1)},_date:function(e){return u("date:"+e.toJSON())},_symbol:function(e){return u("symbol:"+e.toString())},_error:function(e){return u("error:"+e.toString())},_boolean:function(e){return u("bool:"+e.toString())},_string:function(e){u("string:"+e.length+":"),u(e.toString())},_function:function(e){u("fn:"),a(e)?this.dispatch("[native]"):this.dispatch(e.toString()),!1!==o.respectFunctionNames&&this.dispatch("function-name:"+String(e.name)),o.respectFunctionProperties&&this._object(e)},_number:function(e){return u("number:"+e.toString())},_xml:function(e){return u("xml:"+e.toString())},_null:function(){return u("Null")},_undefined:function(){return u("Undefined")},_regexp:function(e){return u("regex:"+e.toString())},_uint8array:function(e){return u("uint8array:"),this.dispatch(Array.prototype.slice.call(e))},_uint8clampedarray:function(e){return u("uint8clampedarray:"),this.dispatch(Array.prototype.slice.call(e))},_int8array:function(e){return u("int8array:"),this.dispatch(Array.prototype.slice.call(e))},_uint16array:function(e){return u("uint16array:"),this.dispatch(Array.prototype.slice.call(e))},_int16array:function(e){return u("int16array:"),this.dispatch(Array.prototype.slice.call(e))},_uint32array:function(e){return u("uint32array:"),this.dispatch(Array.prototype.slice.call(e))},_int32array:function(e){return u("int32array:"),this.dispatch(Array.prototype.slice.call(e))},_float32array:function(e){return u("float32array:"),this.dispatch(Array.prototype.slice.call(e))},_float64array:function(e){return u("float64array:"),this.dispatch(Array.prototype.slice.call(e))},_arraybuffer:function(e){return u("arraybuffer:"),this.dispatch(new Uint8Array(e))},_url:function(e){return u("url:"+e.toString())},_map:function(e){u("map:");e=Array.from(e);return this._array(e,!1!==o.unorderedSets)},_set:function(e){u("set:");e=Array.from(e);return this._array(e,!1!==o.unorderedSets)},_file:function(e){return u("file:"),this.dispatch([e.name,e.size,e.type,e.lastModfied])},_blob:function(){if(o.ignoreUnknown)return u("[blob]");throw Error('Hashing Blob objects is currently not supported\n(see https://github.com/puleos/object-hash/issues/26)\nUse "options.replacer" or "options.ignoreUnknown"\n')},_domwindow:function(){return u("domwindow")},_bigint:function(e){return u("bigint:"+e.toString())},_process:function(){return u("process")},_timer:function(){return u("timer")},_pipe:function(){return u("pipe")},_tcp:function(){return u("tcp")},_udp:function(){return u("udp")},_tty:function(){return u("tty")},_statwatcher:function(){return u("statwatcher")},_securecontext:function(){return u("securecontext")},_connection:function(){return u("connection")},_zlib:function(){return u("zlib")},_context:function(){return u("context")},_nodescript:function(){return u("nodescript")},_httpparser:function(){return u("httpparser")},_dataview:function(){return u("dataview")},_signal:function(){return u("signal")},_fsevent:function(){return u("fsevent")},_tlswrap:function(){return u("tlswrap")}}}function l(){return{buf:"",write:function(e){this.buf+=e},end:function(e){this.buf+=e},read:function(){return this.buf}}}m.writeToStream=function(e,t,n){return void 0===n&&(n=t,t={}),f(t=u(e,t),n).dispatch(e)}}.call(this,w("lYpoI2"),"undefined"!=typeof self?self:"undefined"!=typeof window?window:{},w("buffer").Buffer,arguments[3],arguments[4],arguments[5],arguments[6],"/fake_9a5aa49d.js","/")},{buffer:3,crypto:5,lYpoI2:11}],2:[function(e,t,f){!function(e,t,n,r,o,i,u,s,a){!function(e){"use strict";var a="undefined"!=typeof Uint8Array?Uint8Array:Array,t="+".charCodeAt(0),n="/".charCodeAt(0),r="0".charCodeAt(0),o="a".charCodeAt(0),i="A".charCodeAt(0),u="-".charCodeAt(0),s="_".charCodeAt(0);function f(e){e=e.charCodeAt(0);return e===t||e===u?62:e===n||e===s?63:e<r?-1:e<r+10?e-r+26+26:e<i+26?e-i:e<o+26?e-o+26:void 0}e.toByteArray=function(e){var t,n;if(0<e.length%4)throw new Error("Invalid string. Length must be a multiple of 4");var r=e.length,r="="===e.charAt(r-2)?2:"="===e.charAt(r-1)?1:0,o=new a(3*e.length/4-r),i=0<r?e.length-4:e.length,u=0;function s(e){o[u++]=e}for(t=0;t<i;t+=4,0)s((16711680&(n=f(e.charAt(t))<<18|f(e.charAt(t+1))<<12|f(e.charAt(t+2))<<6|f(e.charAt(t+3))))>>16),s((65280&n)>>8),s(255&n);return 2==r?s(255&(n=f(e.charAt(t))<<2|f(e.charAt(t+1))>>4)):1==r&&(s((n=f(e.charAt(t))<<10|f(e.charAt(t+1))<<4|f(e.charAt(t+2))>>2)>>8&255),s(255&n)),o},e.fromByteArray=function(e){var t,n,r,o,i=e.length%3,u="";function s(e){return"ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/".charAt(e)}for(t=0,r=e.length-i;t<r;t+=3)n=(e[t]<<16)+(e[t+1]<<8)+e[t+2],u+=s((o=n)>>18&63)+s(o>>12&63)+s(o>>6&63)+s(63&o);switch(i){case 1:u=(u+=s((n=e[e.length-1])>>2))+s(n<<4&63)+"==";break;case 2:u=(u=(u+=s((n=(e[e.length-2]<<8)+e[e.length-1])>>10))+s(n>>4&63))+s(n<<2&63)+"="}return u}}(void 0===f?this.base64js={}:f)}.call(this,e("lYpoI2"),"undefined"!=typeof self?self:"undefined"!=typeof window?window:{},e("buffer").Buffer,arguments[3],arguments[4],arguments[5],arguments[6],"/node_modules/gulp-browserify/node_modules/base64-js/lib/b64.js","/node_modules/gulp-browserify/node_modules/base64-js/lib")},{buffer:3,lYpoI2:11}],3:[function(O,e,H){!function(e,n,f,r,h,p,g,y,w){var a=O("base64-js"),i=O("ieee754");function f(e,t,n){if(!(this instanceof f))return new f(e,t,n);var r,o,i,u,s=typeof e;if("base64"===t&&"string"==s)for(e=(u=e).trim?u.trim():u.replace(/^\s+|\s+$/g,"");e.length%4!=0;)e+="=";if("number"==s)r=j(e);else if("string"==s)r=f.byteLength(e,t);else{if("object"!=s)throw new Error("First argument needs to be a number, array or string.");r=j(e.length)}if(f._useTypedArrays?o=f._augment(new Uint8Array(r)):((o=this).length=r,o._isBuffer=!0),f._useTypedArrays&&"number"==typeof e.byteLength)o._set(e);else if(C(u=e)||f.isBuffer(u)||u&&"object"==typeof u&&"number"==typeof u.length)for(i=0;i<r;i++)f.isBuffer(e)?o[i]=e.readUInt8(i):o[i]=e[i];else if("string"==s)o.write(e,0,t);else if("number"==s&&!f._useTypedArrays&&!n)for(i=0;i<r;i++)o[i]=0;return o}function b(e,t,n,r){return f._charsWritten=c(function(e){for(var t=[],n=0;n<e.length;n++)t.push(255&e.charCodeAt(n));return t}(t),e,n,r)}function m(e,t,n,r){return f._charsWritten=c(function(e){for(var t,n,r=[],o=0;o<e.length;o++)n=e.charCodeAt(o),t=n>>8,n=n%256,r.push(n),r.push(t);return r}(t),e,n,r)}function v(e,t,n){var r="";n=Math.min(e.length,n);for(var o=t;o<n;o++)r+=String.fromCharCode(e[o]);return r}function o(e,t,n,r){r||(d("boolean"==typeof n,"missing or invalid endian"),d(null!=t,"missing offset"),d(t+1<e.length,"Trying to read beyond buffer length"));var o,r=e.length;if(!(r<=t))return n?(o=e[t],t+1<r&&(o|=e[t+1]<<8)):(o=e[t]<<8,t+1<r&&(o|=e[t+1])),o}function u(e,t,n,r){r||(d("boolean"==typeof n,"missing or invalid endian"),d(null!=t,"missing offset"),d(t+3<e.length,"Trying to read beyond buffer length"));var o,r=e.length;if(!(r<=t))return n?(t+2<r&&(o=e[t+2]<<16),t+1<r&&(o|=e[t+1]<<8),o|=e[t],t+3<r&&(o+=e[t+3]<<24>>>0)):(t+1<r&&(o=e[t+1]<<16),t+2<r&&(o|=e[t+2]<<8),t+3<r&&(o|=e[t+3]),o+=e[t]<<24>>>0),o}function _(e,t,n,r){if(r||(d("boolean"==typeof n,"missing or invalid endian"),d(null!=t,"missing offset"),d(t+1<e.length,"Trying to read beyond buffer length")),!(e.length<=t))return r=o(e,t,n,!0),32768&r?-1*(65535-r+1):r}function E(e,t,n,r){if(r||(d("boolean"==typeof n,"missing or invalid endian"),d(null!=t,"missing offset"),d(t+3<e.length,"Trying to read beyond buffer length")),!(e.length<=t))return r=u(e,t,n,!0),2147483648&r?-1*(4294967295-r+1):r}function I(e,t,n,r){return r||(d("boolean"==typeof n,"missing or invalid endian"),d(t+3<e.length,"Trying to read beyond buffer length")),i.read(e,t,n,23,4)}function A(e,t,n,r){return r||(d("boolean"==typeof n,"missing or invalid endian"),d(t+7<e.length,"Trying to read beyond buffer length")),i.read(e,t,n,52,8)}function s(e,t,n,r,o){o||(d(null!=t,"missing value"),d("boolean"==typeof r,"missing or invalid endian"),d(null!=n,"missing offset"),d(n+1<e.length,"trying to write beyond buffer length"),Y(t,65535));o=e.length;if(!(o<=n))for(var i=0,u=Math.min(o-n,2);i<u;i++)e[n+i]=(t&255<<8*(r?i:1-i))>>>8*(r?i:1-i)}function l(e,t,n,r,o){o||(d(null!=t,"missing value"),d("boolean"==typeof r,"missing or invalid endian"),d(null!=n,"missing offset"),d(n+3<e.length,"trying to write beyond buffer length"),Y(t,4294967295));o=e.length;if(!(o<=n))for(var i=0,u=Math.min(o-n,4);i<u;i++)e[n+i]=t>>>8*(r?i:3-i)&255}function B(e,t,n,r,o){o||(d(null!=t,"missing value"),d("boolean"==typeof r,"missing or invalid endian"),d(null!=n,"missing offset"),d(n+1<e.length,"Trying to write beyond buffer length"),F(t,32767,-32768)),e.length<=n||s(e,0<=t?t:65535+t+1,n,r,o)}function L(e,t,n,r,o){o||(d(null!=t,"missing value"),d("boolean"==typeof r,"missing or invalid endian"),d(null!=n,"missing offset"),d(n+3<e.length,"Trying to write beyond buffer length"),F(t,2147483647,-2147483648)),e.length<=n||l(e,0<=t?t:4294967295+t+1,n,r,o)}function U(e,t,n,r,o){o||(d(null!=t,"missing value"),d("boolean"==typeof r,"missing or invalid endian"),d(null!=n,"missing offset"),d(n+3<e.length,"Trying to write beyond buffer length"),D(t,34028234663852886e22,-34028234663852886e22)),e.length<=n||i.write(e,t,n,r,23,4)}function x(e,t,n,r,o){o||(d(null!=t,"missing value"),d("boolean"==typeof r,"missing or invalid endian"),d(null!=n,"missing offset"),d(n+7<e.length,"Trying to write beyond buffer length"),D(t,17976931348623157e292,-17976931348623157e292)),e.length<=n||i.write(e,t,n,r,52,8)}H.Buffer=f,H.SlowBuffer=f,H.INSPECT_MAX_BYTES=50,f.poolSize=8192,f._useTypedArrays=function(){try{var e=new ArrayBuffer(0),t=new Uint8Array(e);return t.foo=function(){return 42},42===t.foo()&&"function"==typeof t.subarray}catch(e){return!1}}(),f.isEncoding=function(e){switch(String(e).toLowerCase()){case"hex":case"utf8":case"utf-8":case"ascii":case"binary":case"base64":case"raw":case"ucs2":case"ucs-2":case"utf16le":case"utf-16le":return!0;default:return!1}},f.isBuffer=function(e){return!(null==e||!e._isBuffer)},f.byteLength=function(e,t){var n;switch(e+="",t||"utf8"){case"hex":n=e.length/2;break;case"utf8":case"utf-8":n=T(e).length;break;case"ascii":case"binary":case"raw":n=e.length;break;case"base64":n=M(e).length;break;case"ucs2":case"ucs-2":case"utf16le":case"utf-16le":n=2*e.length;break;default:throw new Error("Unknown encoding")}return n},f.concat=function(e,t){if(d(C(e),"Usage: Buffer.concat(list, [totalLength])\nlist should be an Array."),0===e.length)return new f(0);if(1===e.length)return e[0];if("number"!=typeof t)for(o=t=0;o<e.length;o++)t+=e[o].length;for(var n=new f(t),r=0,o=0;o<e.length;o++){var i=e[o];i.copy(n,r),r+=i.length}return n},f.prototype.write=function(e,t,n,r){isFinite(t)?isFinite(n)||(r=n,n=void 0):(a=r,r=t,t=n,n=a),t=Number(t)||0;var o,i,u,s,a=this.length-t;switch((!n||a<(n=Number(n)))&&(n=a),r=String(r||"utf8").toLowerCase()){case"hex":o=function(e,t,n,r){n=Number(n)||0;var o=e.length-n;(!r||o<(r=Number(r)))&&(r=o),d((o=t.length)%2==0,"Invalid hex string"),o/2<r&&(r=o/2);for(var i=0;i<r;i++){var u=parseInt(t.substr(2*i,2),16);d(!isNaN(u),"Invalid hex string"),e[n+i]=u}return f._charsWritten=2*i,i}(this,e,t,n);break;case"utf8":case"utf-8":i=this,u=t,s=n,o=f._charsWritten=c(T(e),i,u,s);break;case"ascii":case"binary":o=b(this,e,t,n);break;case"base64":i=this,u=t,s=n,o=f._charsWritten=c(M(e),i,u,s);break;case"ucs2":case"ucs-2":case"utf16le":case"utf-16le":o=m(this,e,t,n);break;default:throw new Error("Unknown encoding")}return o},f.prototype.toString=function(e,t,n){var r,o,i,u,s=this;if(e=String(e||"utf8").toLowerCase(),t=Number(t)||0,(n=void 0!==n?Number(n):s.length)===t)return"";switch(e){case"hex":r=function(e,t,n){var r=e.length;(!t||t<0)&&(t=0);(!n||n<0||r<n)&&(n=r);for(var o="",i=t;i<n;i++)o+=k(e[i]);return o}(s,t,n);break;case"utf8":case"utf-8":r=function(e,t,n){var r="",o="";n=Math.min(e.length,n);for(var i=t;i<n;i++)e[i]<=127?(r+=N(o)+String.fromCharCode(e[i]),o=""):o+="%"+e[i].toString(16);return r+N(o)}(s,t,n);break;case"ascii":case"binary":r=v(s,t,n);break;case"base64":o=s,u=n,r=0===(i=t)&&u===o.length?a.fromByteArray(o):a.fromByteArray(o.slice(i,u));break;case"ucs2":case"ucs-2":case"utf16le":case"utf-16le":r=function(e,t,n){for(var r=e.slice(t,n),o="",i=0;i<r.length;i+=2)o+=String.fromCharCode(r[i]+256*r[i+1]);return o}(s,t,n);break;default:throw new Error("Unknown encoding")}return r},f.prototype.toJSON=function(){return{type:"Buffer",data:Array.prototype.slice.call(this._arr||this,0)}},f.prototype.copy=function(e,t,n,r){if(t=t||0,(r=r||0===r?r:this.length)!==(n=n||0)&&0!==e.length&&0!==this.length){d(n<=r,"sourceEnd < sourceStart"),d(0<=t&&t<e.length,"targetStart out of bounds"),d(0<=n&&n<this.length,"sourceStart out of bounds"),d(0<=r&&r<=this.length,"sourceEnd out of bounds"),r>this.length&&(r=this.length);var o=(r=e.length-t<r-n?e.length-t+n:r)-n;if(o<100||!f._useTypedArrays)for(var i=0;i<o;i++)e[i+t]=this[i+n];else e._set(this.subarray(n,n+o),t)}},f.prototype.slice=function(e,t){var n=this.length;if(e=S(e,n,0),t=S(t,n,n),f._useTypedArrays)return f._augment(this.subarray(e,t));for(var r=t-e,o=new f(r,void 0,!0),i=0;i<r;i++)o[i]=this[i+e];return o},f.prototype.get=function(e){return console.log(".get() is deprecated. Access using array indexes instead."),this.readUInt8(e)},f.prototype.set=function(e,t){return console.log(".set() is deprecated. Access using array indexes instead."),this.writeUInt8(e,t)},f.prototype.readUInt8=function(e,t){if(t||(d(null!=e,"missing offset"),d(e<this.length,"Trying to read beyond buffer length")),!(e>=this.length))return this[e]},f.prototype.readUInt16LE=function(e,t){return o(this,e,!0,t)},f.prototype.readUInt16BE=function(e,t){return o(this,e,!1,t)},f.prototype.readUInt32LE=function(e,t){return u(this,e,!0,t)},f.prototype.readUInt32BE=function(e,t){return u(this,e,!1,t)},f.prototype.readInt8=function(e,t){if(t||(d(null!=e,"missing offset"),d(e<this.length,"Trying to read beyond buffer length")),!(e>=this.length))return 128&this[e]?-1*(255-this[e]+1):this[e]},f.prototype.readInt16LE=function(e,t){return _(this,e,!0,t)},f.prototype.readInt16BE=function(e,t){return _(this,e,!1,t)},f.prototype.readInt32LE=function(e,t){return E(this,e,!0,t)},f.prototype.readInt32BE=function(e,t){return E(this,e,!1,t)},f.prototype.readFloatLE=function(e,t){return I(this,e,!0,t)},f.prototype.readFloatBE=function(e,t){return I(this,e,!1,t)},f.prototype.readDoubleLE=function(e,t){return A(this,e,!0,t)},f.prototype.readDoubleBE=function(e,t){return A(this,e,!1,t)},f.prototype.writeUInt8=function(e,t,n){n||(d(null!=e,"missing value"),d(null!=t,"missing offset"),d(t<this.length,"trying to write beyond buffer length"),Y(e,255)),t>=this.length||(this[t]=e)},f.prototype.writeUInt16LE=function(e,t,n){s(this,e,t,!0,n)},f.prototype.writeUInt16BE=function(e,t,n){s(this,e,t,!1,n)},f.prototype.writeUInt32LE=function(e,t,n){l(this,e,t,!0,n)},f.prototype.writeUInt32BE=function(e,t,n){l(this,e,t,!1,n)},f.prototype.writeInt8=function(e,t,n){n||(d(null!=e,"missing value"),d(null!=t,"missing offset"),d(t<this.length,"Trying to write beyond buffer length"),F(e,127,-128)),t>=this.length||(0<=e?this.writeUInt8(e,t,n):this.writeUInt8(255+e+1,t,n))},f.prototype.writeInt16LE=function(e,t,n){B(this,e,t,!0,n)},f.prototype.writeInt16BE=function(e,t,n){B(this,e,t,!1,n)},f.prototype.writeInt32LE=function(e,t,n){L(this,e,t,!0,n)},f.prototype.writeInt32BE=function(e,t,n){L(this,e,t,!1,n)},f.prototype.writeFloatLE=function(e,t,n){U(this,e,t,!0,n)},f.prototype.writeFloatBE=function(e,t,n){U(this,e,t,!1,n)},f.prototype.writeDoubleLE=function(e,t,n){x(this,e,t,!0,n)},f.prototype.writeDoubleBE=function(e,t,n){x(this,e,t,!1,n)},f.prototype.fill=function(e,t,n){if(t=t||0,n=n||this.length,d("number"==typeof(e="string"==typeof(e=e||0)?e.charCodeAt(0):e)&&!isNaN(e),"value is not a number"),d(t<=n,"end < start"),n!==t&&0!==this.length){d(0<=t&&t<this.length,"start out of bounds"),d(0<=n&&n<=this.length,"end out of bounds");for(var r=t;r<n;r++)this[r]=e}},f.prototype.inspect=function(){for(var e=[],t=this.length,n=0;n<t;n++)if(e[n]=k(this[n]),n===H.INSPECT_MAX_BYTES){e[n+1]="...";break}return"<Buffer "+e.join(" ")+">"},f.prototype.toArrayBuffer=function(){if("undefined"==typeof Uint8Array)throw new Error("Buffer.toArrayBuffer not supported in this browser");if(f._useTypedArrays)return new f(this).buffer;for(var e=new Uint8Array(this.length),t=0,n=e.length;t<n;t+=1)e[t]=this[t];return e.buffer};var t=f.prototype;function S(e,t,n){return"number"!=typeof e?n:t<=(e=~~e)?t:0<=e||0<=(e+=t)?e:0}function j(e){return(e=~~Math.ceil(+e))<0?0:e}function C(e){return(Array.isArray||function(e){return"[object Array]"===Object.prototype.toString.call(e)})(e)}function k(e){return e<16?"0"+e.toString(16):e.toString(16)}function T(e){for(var t=[],n=0;n<e.length;n++){var r=e.charCodeAt(n);if(r<=127)t.push(e.charCodeAt(n));else for(var o=n,i=(55296<=r&&r<=57343&&n++,encodeURIComponent(e.slice(o,n+1)).substr(1).split("%")),u=0;u<i.length;u++)t.push(parseInt(i[u],16))}return t}function M(e){return a.toByteArray(e)}function c(e,t,n,r){for(var o=0;o<r&&!(o+n>=t.length||o>=e.length);o++)t[o+n]=e[o];return o}function N(e){try{return decodeURIComponent(e)}catch(e){return String.fromCharCode(65533)}}function Y(e,t){d("number"==typeof e,"cannot write a non-number as a number"),d(0<=e,"specified a negative value for writing an unsigned value"),d(e<=t,"value is larger than maximum value for type"),d(Math.floor(e)===e,"value has a fractional component")}function F(e,t,n){d("number"==typeof e,"cannot write a non-number as a number"),d(e<=t,"value larger than maximum allowed value"),d(n<=e,"value smaller than minimum allowed value"),d(Math.floor(e)===e,"value has a fractional component")}function D(e,t,n){d("number"==typeof e,"cannot write a non-number as a number"),d(e<=t,"value larger than maximum allowed value"),d(n<=e,"value smaller than minimum allowed value")}function d(e,t){if(!e)throw new Error(t||"Failed assertion")}f._augment=function(e){return e._isBuffer=!0,e._get=e.get,e._set=e.set,e.get=t.get,e.set=t.set,e.write=t.write,e.toString=t.toString,e.toLocaleString=t.toString,e.toJSON=t.toJSON,e.copy=t.copy,e.slice=t.slice,e.readUInt8=t.readUInt8,e.readUInt16LE=t.readUInt16LE,e.readUInt16BE=t.readUInt16BE,e.readUInt32LE=t.readUInt32LE,e.readUInt32BE=t.readUInt32BE,e.readInt8=t.readInt8,e.readInt16LE=t.readInt16LE,e.readInt16BE=t.readInt16BE,e.readInt32LE=t.readInt32LE,e.readInt32BE=t.readInt32BE,e.readFloatLE=t.readFloatLE,e.readFloatBE=t.readFloatBE,e.readDoubleLE=t.readDoubleLE,e.readDoubleBE=t.readDoubleBE,e.writeUInt8=t.writeUInt8,e.writeUInt16LE=t.writeUInt16LE,e.writeUInt16BE=t.writeUInt16BE,e.writeUInt32LE=t.writeUInt32LE,e.writeUInt32BE=t.writeUInt32BE,e.writeInt8=t.writeInt8,e.writeInt16LE=t.writeInt16LE,e.writeInt16BE=t.writeInt16BE,e.writeInt32LE=t.writeInt32LE,e.writeInt32BE=t.writeInt32BE,e.writeFloatLE=t.writeFloatLE,e.writeFloatBE=t.writeFloatBE,e.writeDoubleLE=t.writeDoubleLE,e.writeDoubleBE=t.writeDoubleBE,e.fill=t.fill,e.inspect=t.inspect,e.toArrayBuffer=t.toArrayBuffer,e}}.call(this,O("lYpoI2"),"undefined"!=typeof self?self:"undefined"!=typeof window?window:{},O("buffer").Buffer,arguments[3],arguments[4],arguments[5],arguments[6],"/node_modules/gulp-browserify/node_modules/buffer/index.js","/node_modules/gulp-browserify/node_modules/buffer")},{"base64-js":2,buffer:3,ieee754:10,lYpoI2:11}],4:[function(c,d,e){!function(e,t,a,n,r,o,i,u,s){var a=c("buffer").Buffer,f=4,l=new a(f);l.fill(0);d.exports={hash:function(e,t,n,r){for(var o=t(function(e,t){e.length%f!=0&&(n=e.length+(f-e.length%f),e=a.concat([e,l],n));for(var n,r=[],o=t?e.readInt32BE:e.readInt32LE,i=0;i<e.length;i+=f)r.push(o.call(e,i));return r}(e=a.isBuffer(e)?e:new a(e),r),8*e.length),t=r,i=new a(n),u=t?i.writeInt32BE:i.writeInt32LE,s=0;s<o.length;s++)u.call(i,o[s],4*s,!0);return i}}}.call(this,c("lYpoI2"),"undefined"!=typeof self?self:"undefined"!=typeof window?window:{},c("buffer").Buffer,arguments[3],arguments[4],arguments[5],arguments[6],"/node_modules/gulp-browserify/node_modules/crypto-browserify/helpers.js","/node_modules/gulp-browserify/node_modules/crypto-browserify")},{buffer:3,lYpoI2:11}],5:[function(v,e,_){!function(l,c,u,d,h,p,g,y,w){var u=v("buffer").Buffer,e=v("./sha"),t=v("./sha256"),n=v("./rng"),b={sha1:e,sha256:t,md5:v("./md5")},s=64,a=new u(s);function r(e,n){var r=b[e=e||"sha1"],o=[];return r||i("algorithm:",e,"is not yet supported"),{update:function(e){return u.isBuffer(e)||(e=new u(e)),o.push(e),e.length,this},digest:function(e){var t=u.concat(o),t=n?function(e,t,n){u.isBuffer(t)||(t=new u(t)),u.isBuffer(n)||(n=new u(n)),t.length>s?t=e(t):t.length<s&&(t=u.concat([t,a],s));for(var r=new u(s),o=new u(s),i=0;i<s;i++)r[i]=54^t[i],o[i]=92^t[i];return n=e(u.concat([r,n])),e(u.concat([o,n]))}(r,n,t):r(t);return o=null,e?t.toString(e):t}}}function i(){var e=[].slice.call(arguments).join(" ");throw new Error([e,"we accept pull requests","http://github.com/dominictarr/crypto-browserify"].join("\n"))}a.fill(0),_.createHash=function(e){return r(e)},_.createHmac=r,_.randomBytes=function(e,t){if(!t||!t.call)return new u(n(e));try{t.call(this,void 0,new u(n(e)))}catch(e){t(e)}};var o,f=["createCredentials","createCipher","createCipheriv","createDecipher","createDecipheriv","createSign","createVerify","createDiffieHellman","pbkdf2"],m=function(e){_[e]=function(){i("sorry,",e,"is not implemented yet")}};for(o in f)m(f[o],o)}.call(this,v("lYpoI2"),"undefined"!=typeof self?self:"undefined"!=typeof window?window:{},v("buffer").Buffer,arguments[3],arguments[4],arguments[5],arguments[6],"/node_modules/gulp-browserify/node_modules/crypto-browserify/index.js","/node_modules/gulp-browserify/node_modules/crypto-browserify")},{"./md5":6,"./rng":7,"./sha":8,"./sha256":9,buffer:3,lYpoI2:11}],6:[function(w,b,e){!function(e,r,o,i,u,a,f,l,y){var t=w("./helpers");function n(e,t){e[t>>5]|=128<<t%32,e[14+(t+64>>>9<<4)]=t;for(var n=1732584193,r=-271733879,o=-1732584194,i=271733878,u=0;u<e.length;u+=16){var s=n,a=r,f=o,l=i,n=c(n,r,o,i,e[u+0],7,-680876936),i=c(i,n,r,o,e[u+1],12,-389564586),o=c(o,i,n,r,e[u+2],17,606105819),r=c(r,o,i,n,e[u+3],22,-1044525330);n=c(n,r,o,i,e[u+4],7,-176418897),i=c(i,n,r,o,e[u+5],12,1200080426),o=c(o,i,n,r,e[u+6],17,-1473231341),r=c(r,o,i,n,e[u+7],22,-45705983),n=c(n,r,o,i,e[u+8],7,1770035416),i=c(i,n,r,o,e[u+9],12,-1958414417),o=c(o,i,n,r,e[u+10],17,-42063),r=c(r,o,i,n,e[u+11],22,-1990404162),n=c(n,r,o,i,e[u+12],7,1804603682),i=c(i,n,r,o,e[u+13],12,-40341101),o=c(o,i,n,r,e[u+14],17,-1502002290),n=d(n,r=c(r,o,i,n,e[u+15],22,1236535329),o,i,e[u+1],5,-165796510),i=d(i,n,r,o,e[u+6],9,-1069501632),o=d(o,i,n,r,e[u+11],14,643717713),r=d(r,o,i,n,e[u+0],20,-373897302),n=d(n,r,o,i,e[u+5],5,-701558691),i=d(i,n,r,o,e[u+10],9,38016083),o=d(o,i,n,r,e[u+15],14,-660478335),r=d(r,o,i,n,e[u+4],20,-405537848),n=d(n,r,o,i,e[u+9],5,568446438),i=d(i,n,r,o,e[u+14],9,-1019803690),o=d(o,i,n,r,e[u+3],14,-187363961),r=d(r,o,i,n,e[u+8],20,1163531501),n=d(n,r,o,i,e[u+13],5,-1444681467),i=d(i,n,r,o,e[u+2],9,-51403784),o=d(o,i,n,r,e[u+7],14,1735328473),n=h(n,r=d(r,o,i,n,e[u+12],20,-1926607734),o,i,e[u+5],4,-378558),i=h(i,n,r,o,e[u+8],11,-2022574463),o=h(o,i,n,r,e[u+11],16,1839030562),r=h(r,o,i,n,e[u+14],23,-35309556),n=h(n,r,o,i,e[u+1],4,-1530992060),i=h(i,n,r,o,e[u+4],11,1272893353),o=h(o,i,n,r,e[u+7],16,-155497632),r=h(r,o,i,n,e[u+10],23,-1094730640),n=h(n,r,o,i,e[u+13],4,681279174),i=h(i,n,r,o,e[u+0],11,-358537222),o=h(o,i,n,r,e[u+3],16,-722521979),r=h(r,o,i,n,e[u+6],23,76029189),n=h(n,r,o,i,e[u+9],4,-640364487),i=h(i,n,r,o,e[u+12],11,-421815835),o=h(o,i,n,r,e[u+15],16,530742520),n=p(n,r=h(r,o,i,n,e[u+2],23,-995338651),o,i,e[u+0],6,-198630844),i=p(i,n,r,o,e[u+7],10,1126891415),o=p(o,i,n,r,e[u+14],15,-1416354905),r=p(r,o,i,n,e[u+5],21,-57434055),n=p(n,r,o,i,e[u+12],6,1700485571),i=p(i,n,r,o,e[u+3],10,-1894986606),o=p(o,i,n,r,e[u+10],15,-1051523),r=p(r,o,i,n,e[u+1],21,-2054922799),n=p(n,r,o,i,e[u+8],6,1873313359),i=p(i,n,r,o,e[u+15],10,-30611744),o=p(o,i,n,r,e[u+6],15,-1560198380),r=p(r,o,i,n,e[u+13],21,1309151649),n=p(n,r,o,i,e[u+4],6,-145523070),i=p(i,n,r,o,e[u+11],10,-1120210379),o=p(o,i,n,r,e[u+2],15,718787259),r=p(r,o,i,n,e[u+9],21,-343485551),n=g(n,s),r=g(r,a),o=g(o,f),i=g(i,l)}return Array(n,r,o,i)}function s(e,t,n,r,o,i){return g((t=g(g(t,e),g(r,i)))<<o|t>>>32-o,n)}function c(e,t,n,r,o,i,u){return s(t&n|~t&r,e,t,o,i,u)}function d(e,t,n,r,o,i,u){return s(t&r|n&~r,e,t,o,i,u)}function h(e,t,n,r,o,i,u){return s(t^n^r,e,t,o,i,u)}function p(e,t,n,r,o,i,u){return s(n^(t|~r),e,t,o,i,u)}function g(e,t){var n=(65535&e)+(65535&t);return(e>>16)+(t>>16)+(n>>16)<<16|65535&n}b.exports=function(e){return t.hash(e,n,16)}}.call(this,w("lYpoI2"),"undefined"!=typeof self?self:"undefined"!=typeof window?window:{},w("buffer").Buffer,arguments[3],arguments[4],arguments[5],arguments[6],"/node_modules/gulp-browserify/node_modules/crypto-browserify/md5.js","/node_modules/gulp-browserify/node_modules/crypto-browserify")},{"./helpers":4,buffer:3,lYpoI2:11}],7:[function(e,l,t){!function(e,t,n,r,o,i,u,s,f){var a;l.exports=a||function(e){for(var t,n=new Array(e),r=0;r<e;r++)0==(3&r)&&(t=4294967296*Math.random()),n[r]=t>>>((3&r)<<3)&255;return n}}.call(this,e("lYpoI2"),"undefined"!=typeof self?self:"undefined"!=typeof window?window:{},e("buffer").Buffer,arguments[3],arguments[4],arguments[5],arguments[6],"/node_modules/gulp-browserify/node_modules/crypto-browserify/rng.js","/node_modules/gulp-browserify/node_modules/crypto-browserify")},{buffer:3,lYpoI2:11}],8:[function(c,d,e){!function(e,t,n,r,o,s,a,f,l){var i=c("./helpers");function u(l,c){l[c>>5]|=128<<24-c%32,l[15+(c+64>>9<<4)]=c;for(var e,t,n,r=Array(80),o=1732584193,i=-271733879,u=-1732584194,s=271733878,d=-1009589776,h=0;h<l.length;h+=16){for(var p=o,g=i,y=u,w=s,b=d,a=0;a<80;a++){r[a]=a<16?l[h+a]:v(r[a-3]^r[a-8]^r[a-14]^r[a-16],1);var f=m(m(v(o,5),(f=i,t=u,n=s,(e=a)<20?f&t|~f&n:!(e<40)&&e<60?f&t|f&n|t&n:f^t^n)),m(m(d,r[a]),(e=a)<20?1518500249:e<40?1859775393:e<60?-1894007588:-899497514)),d=s,s=u,u=v(i,30),i=o,o=f}o=m(o,p),i=m(i,g),u=m(u,y),s=m(s,w),d=m(d,b)}return Array(o,i,u,s,d)}function m(e,t){var n=(65535&e)+(65535&t);return(e>>16)+(t>>16)+(n>>16)<<16|65535&n}function v(e,t){return e<<t|e>>>32-t}d.exports=function(e){return i.hash(e,u,20,!0)}}.call(this,c("lYpoI2"),"undefined"!=typeof self?self:"undefined"!=typeof window?window:{},c("buffer").Buffer,arguments[3],arguments[4],arguments[5],arguments[6],"/node_modules/gulp-browserify/node_modules/crypto-browserify/sha.js","/node_modules/gulp-browserify/node_modules/crypto-browserify")},{"./helpers":4,buffer:3,lYpoI2:11}],9:[function(c,d,e){!function(e,t,n,r,u,s,a,f,l){function b(e,t){var n=(65535&e)+(65535&t);return(e>>16)+(t>>16)+(n>>16)<<16|65535&n}function o(e,l){var c,d=new Array(1116352408,1899447441,3049323471,3921009573,961987163,1508970993,2453635748,2870763221,3624381080,310598401,607225278,1426881987,1925078388,2162078206,2614888103,3248222580,3835390401,4022224774,264347078,604807628,770255983,1249150122,1555081692,1996064986,2554220882,2821834349,2952996808,3210313671,3336571891,3584528711,113926993,338241895,666307205,773529912,1294757372,1396182291,1695183700,1986661051,2177026350,2456956037,2730485921,2820302411,3259730800,3345764771,3516065817,3600352804,4094571909,275423344,430227734,506948616,659060556,883997877,958139571,1322822218,1537002063,1747873779,1955562222,2024104815,2227730452,2361852424,2428436474,2756734187,3204031479,3329325298),t=new Array(1779033703,3144134277,1013904242,2773480762,1359893119,2600822924,528734635,1541459225),n=new Array(64);e[l>>5]|=128<<24-l%32,e[15+(l+64>>9<<4)]=l;for(var r,o,h=0;h<e.length;h+=16){for(var i=t[0],u=t[1],s=t[2],p=t[3],a=t[4],g=t[5],y=t[6],w=t[7],f=0;f<64;f++)n[f]=f<16?e[f+h]:b(b(b((o=n[f-2],m(o,17)^m(o,19)^v(o,10)),n[f-7]),(o=n[f-15],m(o,7)^m(o,18)^v(o,3))),n[f-16]),c=b(b(b(b(w,m(o=a,6)^m(o,11)^m(o,25)),a&g^~a&y),d[f]),n[f]),r=b(m(r=i,2)^m(r,13)^m(r,22),i&u^i&s^u&s),w=y,y=g,g=a,a=b(p,c),p=s,s=u,u=i,i=b(c,r);t[0]=b(i,t[0]),t[1]=b(u,t[1]),t[2]=b(s,t[2]),t[3]=b(p,t[3]),t[4]=b(a,t[4]),t[5]=b(g,t[5]),t[6]=b(y,t[6]),t[7]=b(w,t[7])}return t}var i=c("./helpers"),m=function(e,t){return e>>>t|e<<32-t},v=function(e,t){return e>>>t};d.exports=function(e){return i.hash(e,o,32,!0)}}.call(this,c("lYpoI2"),"undefined"!=typeof self?self:"undefined"!=typeof window?window:{},c("buffer").Buffer,arguments[3],arguments[4],arguments[5],arguments[6],"/node_modules/gulp-browserify/node_modules/crypto-browserify/sha256.js","/node_modules/gulp-browserify/node_modules/crypto-browserify")},{"./helpers":4,buffer:3,lYpoI2:11}],10:[function(e,t,f){!function(e,t,n,r,o,i,u,s,a){f.read=function(e,t,n,r,o){var i,u,l=8*o-r-1,c=(1<<l)-1,d=c>>1,s=-7,a=n?o-1:0,f=n?-1:1,o=e[t+a];for(a+=f,i=o&(1<<-s)-1,o>>=-s,s+=l;0<s;i=256*i+e[t+a],a+=f,s-=8);for(u=i&(1<<-s)-1,i>>=-s,s+=r;0<s;u=256*u+e[t+a],a+=f,s-=8);if(0===i)i=1-d;else{if(i===c)return u?NaN:1/0*(o?-1:1);u+=Math.pow(2,r),i-=d}return(o?-1:1)*u*Math.pow(2,i-r)},f.write=function(e,t,l,n,r,c){var o,i,u=8*c-r-1,s=(1<<u)-1,a=s>>1,d=23===r?Math.pow(2,-24)-Math.pow(2,-77):0,f=n?0:c-1,h=n?1:-1,c=t<0||0===t&&1/t<0?1:0;for(t=Math.abs(t),isNaN(t)||t===1/0?(i=isNaN(t)?1:0,o=s):(o=Math.floor(Math.log(t)/Math.LN2),t*(n=Math.pow(2,-o))<1&&(o--,n*=2),2<=(t+=1<=o+a?d/n:d*Math.pow(2,1-a))*n&&(o++,n/=2),s<=o+a?(i=0,o=s):1<=o+a?(i=(t*n-1)*Math.pow(2,r),o+=a):(i=t*Math.pow(2,a-1)*Math.pow(2,r),o=0));8<=r;e[l+f]=255&i,f+=h,i/=256,r-=8);for(o=o<<r|i,u+=r;0<u;e[l+f]=255&o,f+=h,o/=256,u-=8);e[l+f-h]|=128*c}}.call(this,e("lYpoI2"),"undefined"!=typeof self?self:"undefined"!=typeof window?window:{},e("buffer").Buffer,arguments[3],arguments[4],arguments[5],arguments[6],"/node_modules/gulp-browserify/node_modules/ieee754/index.js","/node_modules/gulp-browserify/node_modules/ieee754")},{buffer:3,lYpoI2:11}],11:[function(e,h,t){!function(e,t,n,r,o,f,l,c,d){var i,u,s;function a(){}(e=h.exports={}).nextTick=(u="undefined"!=typeof window&&window.setImmediate,s="undefined"!=typeof window&&window.postMessage&&window.addEventListener,u?function(e){return window.setImmediate(e)}:s?(i=[],window.addEventListener("message",function(e){var t=e.source;t!==window&&null!==t||"process-tick"!==e.data||(e.stopPropagation(),0<i.length&&i.shift()())},!0),function(e){i.push(e),window.postMessage("process-tick","*")}):function(e){setTimeout(e,0)}),e.title="browser",e.browser=!0,e.env={},e.argv=[],e.on=a,e.addListener=a,e.once=a,e.off=a,e.removeListener=a,e.removeAllListeners=a,e.emit=a,e.binding=function(e){throw new Error("process.binding is not supported")},e.cwd=function(){return"/"},e.chdir=function(e){throw new Error("process.chdir is not supported")}}.call(this,e("lYpoI2"),"undefined"!=typeof self?self:"undefined"!=typeof window?window:{},e("buffer").Buffer,arguments[3],arguments[4],arguments[5],arguments[6],"/node_modules/gulp-browserify/node_modules/process/browser.js","/node_modules/gulp-browserify/node_modules/process")},{buffer:3,lYpoI2:11}]},{},[1])(1)});

  let token_characters = `0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz`; // list of all characters allowed in token
  let token_symbols = `^_-`; // list of all symbols allowed in token
  let token_length = 12; // user token length
  let min_token_symbols = 2; // minimal amount of symbols to include in the token
  let base = "https://api-adsaver.prod.dropship.io/api/";
  let status_check_endpoint = 'https://api-adsaver.prod.dropship.io/api/system_status/'
  let endpoint_access_token = "sdfkljsbdfgoipoasji2318743460r9edlfgjhpre896544534854368tfd34lfgkjbpfgepofdgsoidfsopdfjspodfjsidfjgphjmweorwjeoir5487623423jkdflgdkf874538953459834";
  let status_check_time_period = 300000 // time in milliseconds before every status check.
  let token = null;
  let JWT_token = null;
  let exceptionURL = ['chrome://', 'google.', 'admin', 'accounts.shopify', 'facebook.', 'app-adsaver.', 'app.dropship.io', 'dropship.dataforest.tech', 'ads.dropship.io']

  chrome.storage.local.get(null, async function (result) {
    if(result.token) { // already exists
      token = result.token
    } else {
      // check if chrome browser
      if (navigator.userAgent.includes('OPR')) {
        token = generate_a_random_token();
      } else {
        let userInfo = chrome.identity.getProfileUserInfo({accountStatus: 'ANY'});
        await userInfo?.then(data => {
          if (data?.id) token = data?.id
          else {
            token = generate_a_random_token();
          }
        });
      }
      chrome.storage.local.set({token: token});
      chrome.storage.local.set({adBlocker: false});
      fetch(`${base}ad_publications/rating/`, {
        headers: {
          "Content-Type": "application/json",
          "Extension-Token": endpoint_access_token,
          "Extension-User-Token": token,
        },
        method: "GET",
      }).then(resp => resp.json())
        .then((data) => {
          chrome.storage.local.set({ rating: data?.rating || 0 });
          chrome.runtime.sendMessage({message: 'getRateInner', rating: data?.rating || 0});
        })
        .catch(() => chrome.storage.local.set({ rating: 0}))
        .finally(() => chrome.storage.local.set({ rating: 0}))
    }
  });

  let productsMap = {}; //{[shopUrl]: {startTracking: UNIX_time, products: {...}, newDealCount: number}}
  let productIdLastHashMap = {}; //{[shopUrl]: {[productID]: [hash, updated_at]}}
  let skuLastUpdatedMap = {}; //{[shopUrl]: {[SKU]: updated_at}}

  let liveTrackingUrlList = []; //[shopUrl, shopUrl]
  let shopifyTabsList = []; //[{id: tabId, url: shopUrl}]
  let allTabs = [];

  let countRequest = 0
  let requestInterval = 2000
  let tId = null
  let isLimitExceeded = {} //{[shopUrl]: bool}

  //let existing_history_of_shop = {}
  //let productsHistory = {}

  function resetData (){
    productsMap = {};
    productIdLastHashMap = {}
    skuLastUpdatedMap = {};

    liveTrackingUrlList = []
    shopifyTabsList = []

    countRequest = 0;
    requestInterval = 2000;
    JWT_token = null
    if(tId) {
      clearTimeout(tId)
      tId = null
    }
  }

  function generate_a_random_token(){
    const chars = token_characters + token_symbols;
    const string_length = token_length;
    let randomstring = '';
    for (let i=0; i<string_length; i++) {
      let rnum = Math.floor(Math.random() * chars.length);
      randomstring += chars.substring(rnum,rnum+1);
    }
    let symbol_count = 0;
    for (let j = 0; j < randomstring.length; j++) {
      if (token_symbols.includes(randomstring[j])) {
        symbol_count += 1;
      }
    }
    if (symbol_count < min_token_symbols) {
      for(let k = token_length - min_token_symbols; k < token_length; k += 1) {
        let rnum = Math.floor(Math.random() * token_symbols.length);
        randomstring = randomstring.replace(randomstring[k], token_symbols.substring(rnum,rnum+1));
      }
    }
    return randomstring;
  }

  function hasher(product) {
    let productForHash = {
      ...product,
      'updated_at': null,
      'variants': product['variants'].map(({ updated_at, ...other }) => ({...other })),
    }
    let new_product_structure = {
      'id': product['id'],
      'created_at': product['created_at'],
      'images': product['images'].map(img => ({
        'id': img['id'],
        'src': img['src'],
        'created_at': img['created_at'],
        'updated_at': img['updated_at'],
      })),
      'handle': product['handle'],
      'title': product['title'],
      'variants': product['variants'].map(variant => (
        {
          'id': variant['id'],
          'sku': variant['sku'],
          'price': variant['price'],
        }
      )),
    };

    new_product_structure['hash'] = objectHash.sha1(productForHash);
    new_product_structure['updated_at'] = Date.parse(product['updated_at'])
    new_product_structure['variants'] = {}

    product['variants'].forEach(variant => {
      new_product_structure['variants'][Date.parse(variant['updated_at'])] = {
        'id': variant['id'],
        'sku': variant['sku'],
        'price': variant['price'],
      }
    })

    return new_product_structure;
  }

  function productsIdWithoutRepeatingDates (arr){
    if(!arr?.length) return []
    arr?.sort((a, b)=> b['update_at'] - a['update_at'])
    let target = arr[0]['update_at']
    let result = []
    let subarray = []

    arr?.forEach((el, index) => {
      if((target - el['update_at']) < 2000){
        subarray.push(el)
      }else{
        target = el['update_at']
        result.push(subarray)
        subarray = [el]
      }
      if(index === arr.length - 1 ) result.push(subarray)
    })

    return result.filter(arr => arr.length === 1).flatMap(el => (el[0].id))
  }

  function removeShopLiveTracking(shopURL, withReset){
    const index = liveTrackingUrlList.indexOf(shopURL);
    if (index > -1) liveTrackingUrlList.splice(index, 1);
    if(!liveTrackingUrlList.length && withReset) {
      resetData()
    }
  }

  const startTimerResetCountRequest = () => {
    tId = setTimeout(() => {
      if(requestInterval > 2000 && countRequest <= 40) requestInterval -= 1000;
      countRequest = 0;
      startTimerResetCountRequest()
    }, 60000)
  }

  /*chrome.action.onClicked.addListener(function(tab) {
    // Send a message to the active tab
    chrome.tabs.query({ active: true, currentWindow: true },
      async function(tabs) {
        let activeTab = tabs[0];
        let url = new URL(tab?.url).origin
        let metaData = await getStoreMeta(url);
        if (metaData?.['published_products_count']) {
          chrome.tabs.sendMessage(activeTab.id,
            {'message': 'clicked_browser_action'},
          );
        }
      });
  });*/

  const getProducts = (shopUrl, page = 1, limit = 250) => {
    countRequest += 1
    //const url = 'https://httpstat.us/429'
    const url = `${shopUrl}/products.json?page=${page}&limit=${limit}`
    return fetch(url)
      .then((response) => {
        if(response.ok) return response.json();
      })
      .then((data) => (
        data.products
        .map(hasher)
        //.filter(product => product?.variants?.[product.updated_at])
      ))
      .catch(err => err.message);
  };

  const checkTrackingStore = (url, browser_id, original_domain) => {
    const urlFetch = 'https://api.dropship.io/api/sales_tracker/live_sales_limits/?type=extension'
    return fetch(urlFetch, {
      method: 'POST', // *GET, POST, PUT, DELETE, etc.
      mode: 'cors', // no-cors, *cors, same-origin
      cache: 'no-cache', // *default, no-cache, reload, force-cache, only-if-cached
      credentials: 'same-origin', // include, *same-origin, omit
      headers: {
        'Content-Type': 'application/json',
        'Extension-Token': endpoint_access_token,
        'Extension-User-Token': token,
      ...(JWT_token && {'Authorization': `JWT ${JWT_token}`})
      },
      redirect: 'follow', // manual, *follow, error
      referrerPolicy: 'no-referrer', // no-referrer, *client
      body: JSON.stringify({url, browser_id, original_domain })
    })
      .then(response=> {
        if(response.ok) return response.json()
      })
      .then(data => data)
      .catch(() => {
        return ({
          url,
          show: false,
          deadline: null,
          allowed: 0,
          used: 0,
        })
      });
  }

  const sendCheckTrackingStore = async (shopUrl, userId, shopifyTabsList, myshopifyDomain) => {
    try {
      const result = await checkTrackingStore(shopUrl, userId, myshopifyDomain);
      const lastStatusLimitExceeded = isLimitExceeded[result.url]

      isLimitExceeded[result.url] = !result.show

      if(lastStatusLimitExceeded && result.show && liveTrackingUrlList.includes(result.url)){
        delete productsMap[result.url]
        delete productIdLastHashMap[result.url]
        delete skuLastUpdatedMap[result.url];

        getAllProductsRecursion(shopUrl, 1)
      }

      shopifyTabsList.forEach(({id})=> {
        chrome.tabs.sendMessage(id,
          { 'message': 'update_state',
            action: 'setLiveSalesLimits',
            data: {
              ...result,
              isLimitExceeded: { [shopUrl]: !result.show }
            }
          }
        ).catch(error => {
        })
      })
    } catch (error) {
    }
  };

  async function getAllProductsRecursion(shopUrl, page) {
    const idList = shopifyTabsList?.filter(el => el.url === shopUrl).map(el => el.id)
    const newProducts = await getProducts(shopUrl, page);
    if(!liveTrackingUrlList.includes(shopUrl)) {
      if (productsMap[shopUrl]) delete productsMap[shopUrl];
      if (productIdLastHashMap[shopUrl]) delete productIdLastHashMap[shopUrl];
      if (skuLastUpdatedMap[shopUrl]) delete skuLastUpdatedMap[shopUrl];
      return
    }
    //let time = Date.now()
    let newProductsMap = { ...productsMap[shopUrl]?.products };
    let onlyNewDeal = [];
    let changed = false
    let initData = false

    try {
      let arrProductsIdWithoutRepeatingDates = productsIdWithoutRepeatingDates(newProducts)
      if (!Object.values(newProductsMap).length) {
        productsMap[shopUrl] = {startTracking: Date.now(), newDealCount: 0, revenue: 0};
        productIdLastHashMap[shopUrl]= {}
        skuLastUpdatedMap[shopUrl]= {}

        newProducts.forEach((product) => {
          productIdLastHashMap[shopUrl][product.id] = [product.hash, product.updated_at];
          newProductsMap[product.id] = {[product.updated_at]: { ...product }}

          Object.entries(product.variants)
            .forEach(([updated_at, { sku }]) => {
            skuLastUpdatedMap[shopUrl][sku] = updated_at
          })
        })

        onlyNewDeal = [...newProducts]
        changed = true
        initData = true
      } else {
        [...newProducts]
          .filter(product => newProductsMap[product.id]
            ? (product?.variants?.[product.updated_at] && arrProductsIdWithoutRepeatingDates.some(id => id === product.id))
            : true)
          .forEach((product) => {
          if (!newProductsMap[product.id]) {
            productIdLastHashMap[shopUrl][product.id] = [product.hash, product.updated_at];
            newProductsMap[product.id] = {[product.updated_at]: { ...product }};

            Object.entries(product.variants)
              .forEach(([updated_at, { sku }]) => {
                skuLastUpdatedMap[shopUrl][sku] = updated_at
              })

            onlyNewDeal.push(product)
            if(product['updated_at'] > productsMap[shopUrl]?.startTracking) {
              let variantPrice = product?.variants?.[product['updated_at']]?.price || Object.values(product?.variants)[0]?.price || 0
              productsMap[shopUrl].newDealCount += 1;
              productsMap[shopUrl].revenue += Number(variantPrice);
            }
            if(!changed) changed = true
          } else {
            if (!newProductsMap[product.id][product.updated_at]) {
              if(product.hash === productIdLastHashMap[shopUrl][product.id][0]){
                let { sku, price } = product?.variants?.[product.updated_at]
                let deltaTimeSecProduct = (product.updated_at - productIdLastHashMap[shopUrl][product.id][1]) / 1000
                let deltaTimeSecSKU = (product.updated_at - (skuLastUpdatedMap[shopUrl][sku] || 0)) / 1000

                if(deltaTimeSecProduct > 90){

                  if(deltaTimeSecSKU > 180){
                    newProductsMap[product.id] = {
                      ...newProductsMap[product.id],
                      [product.updated_at]: { ...product },
                    };
                    onlyNewDeal.push(product)
                    if(product['updated_at'] > productsMap[shopUrl]?.startTracking) {
                      let variantPrice = price || Object.values(product?.variants)[0]?.price || 0
                      productsMap[shopUrl].newDealCount += 1;
                      productsMap[shopUrl].revenue += Number(variantPrice);
                    }
                    if(!changed) changed = true
                  }
                }
                productIdLastHashMap[shopUrl][product.id][1] = product.updated_at
                if(sku) skuLastUpdatedMap[shopUrl][sku] = product.updated_at;
              }else{
                productIdLastHashMap[shopUrl][product.id][0] = product.hash
              }
            }
          }
        });
      }

      if(tId && countRequest > 55){
        requestInterval += 1000;
        countRequest = 0
        clearTimeout(tId)
        startTimerResetCountRequest()
      }

      // if (liveTrackingUrlList.includes(shopUrl) && !isLimitExceeded[shopUrl]) {
      //   if (newProducts.length === 250 && page < 10) {
      //     setTimeout(() => {
      //       getAllProductsRecursion(shopUrl, page + 1);
      //     }, requestInterval);
      //   } else {
      //     setTimeout(() => {
      //       getAllProductsRecursion(shopUrl, 1);
      //     }, 15000);
      //   }
      // }

    } catch (error) {
      // setTimeout(() => {
      //   getAllProductsRecursion(shopUrl, page);
      // }, 120000);
    }

    if(changed){
      productsMap[shopUrl].products = { ...newProductsMap };
      setTimeout(() => {
        idList.forEach(id => {
          chrome.tabs.sendMessage(id,
            { message: 'update_state',
              action: 'saveProducts',
              data: {
                shopURL: shopUrl,
                initData: initData,
                data: {
                  startTracking: productsMap[shopUrl]?.startTracking,
                  newDealCount: productsMap[shopUrl]?.newDealCount,
                  revenue: productsMap[shopUrl]?.revenue,
                  products: onlyNewDeal
                }
              }
            },
          );
        })
        changed = false
        if(initData) initData = false
      }, 2000)
    }
  }

  async function getCurrentTab() {
    let queryOptions = {active: true, currentWindow: true}
    // `tab` will either be a `tabs.Tab` instance or `undefined`.
    let [tab] = await chrome.tabs.query(queryOptions)
    return tab
  }

  async function updateCurrentTab(tabId, { status }) {
    let queryOptions = { active: true, currentWindow: true };
    let [tab] = await chrome.tabs.query(queryOptions);

    let url;
    let temp = tab?.url ? new URL(tab?.url)?.pathname : ''
    let isAdmin = temp?.includes('admin')

    let activeTab = await getCurrentTab();
    chrome.tabs.sendMessage(activeTab?.id, {
      message: "checkAdBlock",
    });
    addFrame(activeTab);

    //chrome bug, not always status complete => update on open & page reload
    if (activeTab?.url?.includes('facebook.')) {
      chrome.storage.sync.get(null, items => {
        if (!items.hasOwnProperty([`${activeTab?.id}`])) chrome.storage.sync.set({[`${activeTab?.id}`]: {s2: 0, s1: 0}})
        else {
          chrome.storage.sync.set({[`${activeTab?.id}`]: {s2: 0, s1: 0}})
          chrome.tabs.sendMessage(activeTab.id, {message: 'start()', action: 'stop'})
          chrome.tabs.sendMessage(activeTab.id, {message: 'scroll()', action: 'stop'})
          chrome.runtime.sendMessage({message: 'setTheFlickerInactive'})
        }
      })
      chrome.tabs.query({}, tabs => {
        tabs.forEach(t => {
          //reset every fb tab toggles and content script functions on new fb tab and any fb tab reload
          if (t?.url.includes('facebook.') && t?.id !== activeTab?.id) {

            chrome.storage.sync.set({[`${t?.id}`]: {s2: 0, s1: 0}})
            chrome.tabs.sendMessage(t.id, {message: 'start()', action: 'stop'})
            chrome.tabs.sendMessage(t.id, {message: 'scroll()', action: 'stop'})
            chrome.runtime.sendMessage({message: 'setTheFlickerInactive'})
          }
        })
      })
    }

    if (tab?.url && (status === 'complete' || status !== 'loading') && !isAdmin) {
      url = new URL(tab?.url).origin;
      if(exceptionURL.some(el => url.includes(el)) || shopifyTabsList.some(el => el?.id  === tab?.id)) return
      if (allTabs.some(el => el?.id  === tab?.id && el?.url === url)) return
      let metaData = await getStoreMeta(url);
      if (metaData?.['published_products_count']) {
        if (allTabs.some(el => el?.id  === tab?.id)) {
          allTabs = [...allTabs.filter(el => el?.id !== tabId)];
        }
        if(!shopifyTabsList.some(el => el?.id  === tab?.id)) {
          shopifyTabsList.push({ id: tab?.id, url: url, 'myshopify_domain': metaData?.['myshopify_domain'] });
        }

        if(!liveTrackingUrlList.some(el => el === url)){
          liveTrackingUrlList.push(url)
          if(!tId) startTimerResetCountRequest()
          await sendCheckTrackingStore(url, token, shopifyTabsList, metaData?.['myshopify_domain']);
          await getAllProductsRecursion(url, 1);
        }
      } else {
        chrome.tabs.sendMessage(tab.id,
          { 'message': 'hide_extension' },
        );
        if (!allTabs.some(el => el?.id  === tab?.id)) {
          allTabs.push({ id: tab?.id, url: url});
        } else {
          if (allTabs.some(el => el?.id  === tab?.id)) {
            allTabs = allTabs.map(el => {
              if (el?.id === tab?.id) return {id: tab?.id, url: url}
              else {
                return {...el}
              }
            })
          }
        }
      }
    }
  }

  async function getStoreMeta(link) {
    if(exceptionURL.some(el => link.includes(el))) return false;
    else return await fetch(`${link}/meta.json`)
      .then(res => res.json())
      .catch(() => false);
  }

  function handleCloseTab(tabId) {
    let shopsList = Object.keys(productsMap);

    chrome.tabs.query({},
      function(tabs) {
        chrome.storage.sync.get(null, items => {
          if (items.hasOwnProperty(`${tabId}`)) chrome.storage.sync.remove(`${tabId}`)
        })
        allTabs = [...allTabs.filter(el => el?.id !== tabId)];
        if (shopifyTabsList.some(el => el?.id  === tabId)) {
          shopifyTabsList = [...shopifyTabsList.filter(el => el?.id !== tabId)];
        }
        let URLTabsIdPMap = tabs?.reduce((acc, { url, id }) => ({ ...acc, [new URL(url).origin]: id }), {});
        shopsList.forEach(shop => {
          if (!URLTabsIdPMap[shop]) {
            removeShopLiveTracking(shop, true)
            delete productsMap[shop];
            delete productIdLastHashMap[shop];
            delete skuLastUpdatedMap[shop];
            shopsList.filter(el => el !== shop).forEach(item => {
              chrome.tabs.sendMessage(URLTabsIdPMap[item],
                { 'message': 'update_state', action: 'deleteProducts', data: { shopURL: shop } },
              );
              chrome.tabs.sendMessage(URLTabsIdPMap[item],
                { 'message': 'update_state', action: 'removeMetaData', data: { shop_url: shop } },
              );
            });
          }
        });
      });
  }

  function reloadAllShopifyAndFacebookTabs (){
    chrome.tabs.query({},
      tabs => {
        if (!shopifyTabsList?.length) {
          tabs.forEach(async tab => {
            let url = new URL(tab?.url).origin
            if(!exceptionURL.some(el => url.includes(el))){
              let metaData = await getStoreMeta(url)
              if (metaData?.['published_products_count'] && !shopifyTabsList.some(el => el?.id  === tab?.id)) {
                shopifyTabsList.push({id: tab?.id, url: url, 'myshopify_domain': metaData?.['myshopify_domain']});
                chrome.tabs.reload(tab.id)
              }
            }
          })
        }else{
          shopifyTabsList.forEach(tab => chrome.tabs.reload(tab.id))
        }
        tabs.forEach(tab => {
          if(tab?.url.includes('https://www.facebook.com')) chrome.tabs.reload(tab.id)
        })
      },
    );
  }

  function statusCheck() {
    chrome.tabs.query({}, tabs => {
      if (tabs.filter(tab => tab.url.includes('facebook.')).length) {
        fetch(status_check_endpoint, {
          headers: {
            "Content-Type": "application/json",
            "Extension-Token": endpoint_access_token,
            "Extension-User-Token": token,
          },
          method: "GET",
        })
          .then(response => response.json())
          .then(data => {
            if (data.status) {
              chrome.storage.sync.set({serverStatus: true, serverMessage: data.message})
              chrome.runtime.sendMessage({message: 'serverCheck', data: {serverStatus: true, serverMessage: data.message}})
            } else {
              chrome.storage.sync.set({serverStatus: false, serverMessage: 'None'})
              chrome.runtime.sendMessage({message: 'serverCheck', data: {serverStatus: false, serverMessage: 'None'}})
            }
          })
      }
    })
  }

  chrome.tabs.onUpdated.addListener(updateCurrentTab);

  chrome.tabs.onRemoved.addListener(handleCloseTab);

  chrome.runtime.onMessageExternal.addListener(
    (request, sender, sendResponse) => {
      if (request.action === 'signInSuccess') sendResponse({status: true});
      if (request.ping) {
        sendResponse({ pong: true });
      } else {
        chrome.tabs.query({},
          function() {
            shopifyTabsList.forEach(tab => {
              chrome.tabs.sendMessage(tab.id,
                { 'message': 'update_state', ...request },
              );
            })

            if (request.action === 'signInSuccess') {
              console.log('login issue test 4', {sender, request, shopifyTabsList})
            }
            if (shopifyTabsList.some(({ id }) => id === sender.tab?.openerTabId) && request.action === 'signInSuccess') {
              console.log('signInSuccess test 2', {shopifyTabsList, sender, request})
              chrome.tabs.update(sender.tab?.openerTabId, { active: true });
            }
          });
      }
    });

  chrome.runtime.onMessage.addListener(
    async function(request, sender) {
      let { url, myshopify_domain } = shopifyTabsList?.filter(el => el?.id === sender?.tab?.id)[0] || {};
      if (request.type === 'LOGOUT') {
        JWT_token = null
        shopifyTabsList.forEach(tab => {
          chrome.tabs.sendMessage(tab.id,
            { 'message': 'update_state', action: 'clearState' },
          );
        })

        if(request.url) await sendCheckTrackingStore(request.url, token, shopifyTabsList, myshopify_domain);
      } else if (request.type === 'TOKEN') {
        JWT_token = request.data.token
        if(url) await sendCheckTrackingStore(url, token, shopifyTabsList, myshopify_domain);
      } else if (request.type === 'UPDATE_DAILY_LIMITS') {
        if(url) await sendCheckTrackingStore(url, token, shopifyTabsList, myshopify_domain);
      } else if (request.type === 'UPDATE_STORE_INFO') {
        shopifyTabsList.forEach(shopifyTab => {
          if (shopifyTab?.url === url && shopifyTab?.id !== sender?.tab?.id) {
            chrome.tabs.sendMessage(shopifyTab.id,
              { 'message': 'update_state', action: 'update_store_info', data: request?.data },
            );
          }
        });
      } else if (request.type === 'UPDATE_LIMITS') {
        shopifyTabsList.forEach(shopifyTab => {
          chrome.tabs.sendMessage(shopifyTab.id, { 'message': 'update_state', action: 'update_limits' });
        });
      } else if(request.type === 'SWITCH_CURRENCY'){
        let newShopUrl = request?.data.url

        if(url){
          let newShopifyTabsList = shopifyTabsList.map(el => el?.id === sender.tab.id ? ({...el, url: newShopUrl}) : el)

          if(url === newShopUrl){
            let sameShopUrl = shopifyTabsList.filter(el => el.url === newShopUrl)
              if(sameShopUrl.length > 1){
                newShopifyTabsList = shopifyTabsList.filter(el => (el.url !== newShopUrl) || (el.id === sender.tab.id && el.url === newShopUrl))
                sameShopUrl.filter(el => el.id !== sender.tab.id).forEach(({id})=>{
                  chrome.tabs.remove(id);
                })
              }
          }

          shopifyTabsList = [...newShopifyTabsList]

          delete productsMap[url];
          delete productIdLastHashMap[url];
          delete skuLastUpdatedMap[url];

          if(url !== newShopUrl){
            if(!liveTrackingUrlList.some(el => el === newShopUrl)){
              removeShopLiveTracking(url, false)
              liveTrackingUrlList.push(newShopUrl)
              if(!tId) startTimerResetCountRequest()
              await sendCheckTrackingStore(newShopUrl, token, newShopifyTabsList, myshopify_domain);
              await getAllProductsRecursion(newShopUrl, 1);
            }
          }
        }
      }

      const resetAllTabsAddsaver = (tid, message) => {
        chrome.tabs.sendMessage(tid, {message: message});
        chrome.tabs.query({}, tabs => {
          tabs.forEach(tab => {
            if (tab?.id !== tid && tab?.url.includes('facebook.')) {
              chrome.storage.sync.set({[`${tab?.id}`]: {s2: 0, s1: 0}})
              chrome.tabs.sendMessage(tab.id, {message: 'start()', action: 'stop'})
              chrome.tabs.sendMessage(tab.id, {message: 'scroll()', action: 'stop'})
            }
          })
        })
      }

      //adSaver code start
      //listen to popup.js actions and send them to content scripts
      if (request.message === "showAds") {
        resetAllTabsAddsaver(request.id, "start()");
      } else if (request.message === "scroll") {
        resetAllTabsAddsaver(request.id, "scroll()");
      } else if (request.message === "setTheFlickerInactive") {
        chrome.runtime.sendMessage({message: "setTheFlickerInactive"})
      } else if (request.message === 'saveRate') {
        chrome.runtime.sendMessage({message: 'saveRateInner', rating: request?.rate});
        fetch(`${base}ad_publications/rating/`, {
          headers: {
            "Content-Type": "application/json",
            "Extension-Token": endpoint_access_token,
            "Extension-User-Token": token,
          },
          method: "POST",
          body: JSON.stringify({rating: request?.rate}),
        }).then(resp => resp.json())
          .then(() => {
            chrome.storage.local.set({ rating: request?.rate || 0 });
            chrome.runtime.sendMessage({message: 'setRateInner', rating: request?.rate || 0});
          })
          .catch(() => chrome.storage.local.set({ rating: request?.rate}))
          .finally(() => chrome.storage.local.set({ rating: request?.rate || 0}))
      } else if (request.message === 'getRate') {
        fetch(`${base}ad_publications/rating/`, {
          headers: {
            "Content-Type": "application/json",
            "Extension-Token": endpoint_access_token,
            "Extension-User-Token": token,
          },
          method: "GET",
        }).then(resp => resp.json())
          .then((data) => {
            chrome.storage.local.set({ rating: data?.rating || 0 });
            chrome.runtime.sendMessage({message: 'getRateInner', rating: data?.rating || 0});
          })
          .catch(() => chrome.storage.local.set({ rating: 0}))
          .finally(() => chrome.storage.local.set({ rating: 0}))
      } else if (request.message === 'closePopup') {
        chrome.scripting.executeScript({
          target: { tabId: sender?.tab?.id },
          func: () => {
            const oldIframe = document.getElementById('194123123113');
            if (!oldIframe) {
              return;
            }
            oldIframe.style.setProperty('right', '-600px', 'important');
          }
        });
      }
    },
  );

  /*chrome.runtime.onSuspend.addListener(function() {
    // here you can perform any actions that must occur before unloading the extension
    resetData()
  });*/

  chrome.runtime.onInstalled.addListener(function(){
    resetData()
    chrome.storage.local.remove('persist:dropship_extension')
    reloadAllShopifyAndFacebookTabs()
  })

  chrome.tabs.onActivated.addListener(
    async ({tabId}) => {
      let activeTab = await getCurrentTab();
      chrome.tabs.sendMessage(tabId, {
        message: "checkAdBlock",
      });
      addFrame(activeTab);
      if(shopifyTabsList.some(el => el?.id  === tabId)){
        let { url, myshopify_domain } = shopifyTabsList?.filter(el => el?.id  === tabId)?.[0]
        await sendCheckTrackingStore(url, token, shopifyTabsList, myshopify_domain);

        if(url && !liveTrackingUrlList.some(el => el === url)){
          liveTrackingUrlList.push(url)
          if(!tId) startTimerResetCountRequest()
          await getAllProductsRecursion(url, 1)
        }
      }
    }
    )

  let requestFormData = {}

  chrome.webRequest.onBeforeRequest.addListener(
     (details) => {
      if (details.method === "POST" && !details?.requestBody?.formData?.ignore) {
        requestFormData[details.requestId] = details.requestBody.formData
      }
    },
    {urls: ["https://www.facebook.com/api/graphql/"]},
    ['requestBody']
  )

  chrome.webRequest.onBeforeSendHeaders.addListener(
    async function (details){
      const formData = requestFormData[details.requestId]
      if (details.method === "POST" && formData) {
        try {
          const variables = JSON.parse(formData.variables)
          if(variables.feedLocation && ['NEWSFEED'].includes(variables.feedLocation)){
            chrome.tabs.sendMessage(details?.tabId, {
              message: "getPost",
              data: {
                url: details.url,
                formData: formData,
                headers: [...details.requestHeaders]
              }
            });
            chrome.tabs.sendMessage(details?.tabId, {
              message: "checkAdBlock",
            });
          }
          if(requestFormData[details.requestId]) delete requestFormData[details.requestId]

        } catch (err){
        }
    }},
    {urls: ["https://www.facebook.com/api/graphql/"]},
    ['requestHeaders']
  )

  chrome.action.onClicked.addListener(async function (tab) {
    chrome.tabs.sendMessage(tab.id, {
      message: "checkAdBlock",
    });
    chrome.scripting.executeScript({
      target: { tabId: tab.id },
      func: () => {
        const oldIframe = document.getElementById('194123123113');
        if (!oldIframe) {
          return;
        }
        oldIframe.style.setProperty('right', oldIframe.style.right === '20px' ? '-600px' : '20px', 'important');
      }
    });
  });

  function addFrame(tab) {
    try {
      if (tab?.url?.includes('chrome') || tab?.pendingUrl?.includes('chrome')) {
        chrome.action.setPopup({popup: "/adSaver/empty.html"});
      } else {
        chrome.action.setPopup({popup: ""});
        chrome.scripting.executeScript({
          target: { tabId: tab?.id },
          func: () => {
            const oldIframe = document.getElementById('194123123113');

            if (oldIframe) {
              return;
            }

            const iframe = document.createElement('iframe');
            iframe.setAttribute('id', '194123123113');
            iframe.setAttribute(
              'style',
              'display: block !important;min-width: unset !important;top: 20px !important;right: -600px !important;opacity: 1 !important;width: 500px !important;height: 595px !important;z-index: 2147483650 !important;border: none !important; border-radius: 6px !important;position:fixed !important; transition: all .5s ease !important; transition-property: all!important'
            );
            iframe.setAttribute('allow', '');
            iframe.src = chrome.runtime.getURL('/adSaver/popup.html');

            document.body.appendChild(iframe);
          },
        });
      }
    } catch (e) {
    }
  }

  statusCheck()
  setInterval(statusCheck, status_check_time_period)

})();
