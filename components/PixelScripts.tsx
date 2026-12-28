import Script from "next/script";

export default function PixelScripts({ metaPixelId, tiktokPixelId }: { metaPixelId?: string; tiktokPixelId?: string }) {
  return (
    <>
      {metaPixelId && (
        <>
          <Script id="meta-pixel" strategy="afterInteractive">{`
!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?
n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;
n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;
t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}
(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');
fbq('init','${metaPixelId.replace(/'/g, "")}');fbq('track','PageView');
          `}</Script>
          <noscript><img height="1" width="1" style={{display:"none"}} alt="" src={`https://www.facebook.com/tr?id=${encodeURIComponent(metaPixelId)}&ev=PageView&noscript=1`} /></noscript>
        </>
      )}
      {tiktokPixelId && (
        <Script id="tiktok-pixel" strategy="afterInteractive">{`
!function(w,d,t){w.TiktokAnalyticsObject=t;var tt=w[t]=w[t]||[];tt.methods=["page","track","identify","instances","debug","on","off","once","ready","alias","group","enableCookie","disableCookie","holdOn","revoke","pageUnblock","respectDNT","setTimeout","setUserMatchEnabled","setUserMatchEnabled"];tt.setAndDefer=function(t,e){t[e]=function(){t[e].apply(t,arguments)}};for(var i=0;i<tt.methods.length;i++)tt.setAndDefer(tt,tt.methods[i]);tt.load=function(e,n){var r="https://analytics.tiktok.com/i18n/pixel/events.js";tt._i=tt._i||{};tt._i[e]=[];tt._i[e]._u=r;tt._t=tt._t||{};tt._t[e]=+new Date;tt._o=n||{};var s=d.createElement("script");s.type="text/javascript";s.async=!0;s.src=r;n&&d.getElementsByTagName("head")[0].appendChild(s)};tt.load('${tiktokPixelId.replace(/'/g, "")}');tt.page()}(window,document,'ttq');
        `}</Script>
      )}
    </>
  );
}
