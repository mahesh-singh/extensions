import"./_virtual_wxt-html-plugins-CASRt4Tk.js";import{i as y}from"./localeLoader-D2PL03sF.js";try{const{hash:d}=window.location,s=new URLSearchParams(d).get("lang")||"en",n=document.body,a="component-label-content",c=()=>{var e;const t=document.getElementById(a);if(t){const i=t.offsetWidth,l=t.offsetHeight,o=window.getComputedStyle(n),p=parseFloat(o.paddingLeft)||0,g=parseFloat(o.paddingRight)||0,r=parseFloat(o.paddingTop)||0,h=parseFloat(o.paddingBottom)||0,m=i+p+g,w=l+r+h;(e=window.top)==null||e.postMessage({action:"copyfy-label-resize",width:m,height:w},"*")}};window.addEventListener("message",async t=>{if(t.data&&t.data.action==="copyfy-update-text"){const e=t.data.text,{translate:i}=await y(s);n&&(n.innerHTML=`
          <div id="${a}" style="display: inline-block; white-space: nowrap;">
              <span>${i(e)}</span>
          </div>
        `,c())}}),n&&(n.innerHTML=`<div id="${a}"></div>`)}catch{}
