/* ---------- 広告（アプリ版のみ。ブラウザでは何もしない） ---------- */
const Ads=(()=>{
  const C=window.AD_CONFIG||{};let P=null,ready=false,bannerOn=false,bannerMade=false,interReady=false,lastInter=0;
  try{if(window.Capacitor&&Capacitor.isNativePlatform&&Capacitor.isNativePlatform()&&window.capacitorStripe&&C.banner)P=window.capacitorStripe.AdMob}catch(e){}
  const prep=async()=>{if(!ready)return;try{await P.prepareInterstitial({adId:C.inter,isTesting:!!C.test});interReady=true}catch(e){interReady=false}};
  const consent=async()=>{
    try{
      const ci=await P.requestConsentInfo({});
      if(ci&&ci.isConsentFormAvailable&&ci.status==='REQUIRED')await P.showConsentForm();
      const again=await P.requestConsentInfo({});
      const b=document.getElementById('b-adpriv');
      if(b&&again&&again.privacyOptionsRequirementStatus==='REQUIRED'){b.hidden=false;b.onclick=()=>P.showPrivacyOptionsForm().catch(()=>{})}
    }catch(e){}
  };
  const init=async()=>{if(!P)return;try{await P.initialize({});await consent();ready=true;prep();banner(document.querySelector('#s-title').classList.contains('on'))}catch(e){}};
  const banner=async on=>{
    if(!ready||on===bannerOn)return;bannerOn=on;document.body.classList.toggle('adpad',on);
    try{
      if(on){if(bannerMade)await P.resumeBanner();else{await P.showBanner({adId:C.banner,adSize:'ADAPTIVE_BANNER',position:'BOTTOM_CENTER',margin:0,isTesting:!!C.test});bannerMade=true}}
      else await P.hideBanner();
    }catch(e){}
  };
  const inter=()=>new Promise(res=>{
    if(!ready||!interReady||Date.now()-lastInter<120000)return res();
    lastInter=Date.now();interReady=false;let done=false,h1=null,h2=null;
    const end=()=>{if(done)return;done=true;try{h1&&h1.remove();h2&&h2.remove()}catch(e){}prep();res()};
    Promise.all([P.addListener('interstitialAdDismissed',end),P.addListener('interstitialAdFailedToShow',end)]).then(([a,b])=>{h1=a;h2=b}).catch(()=>{});
    P.showInterstitial().catch(end);
    setTimeout(end,90000);
  });
  return{init,banner,inter};
})();
