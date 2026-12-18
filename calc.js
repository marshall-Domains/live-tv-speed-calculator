/*! BIS IPTV speed & data calculator v1.0.0 — runs fully in the browser; nothing typed here is sent anywhere. */
(function () {
  'use strict';

  // Per-stream bitrates in Mbps for LIVE TV. Live channels are encoded in real time and use more
  // bitrate than on-demand services for the same picture (Netflix: HD 3, Full HD 5, 4K 15 Mbps;
  // YouTube: 720p 2.5, 1080p 5, 4K 20 Mbps). Values below are our planning assumptions.
  var RATE = {
    h264: { sd: 2.5, hd: 4, fhd: 6, uhd: 20 },
    hevc: { sd: 1.5, hd: 2.5, fhd: 4, uhd: 15 }
  };
  var HEADROOM = 1.5;           // live streams keep only a few seconds of buffer
  var LINK = { ethernet: 1, wifi5: 0.6, powerline: 0.5, wifi24: 0.35 }; // share of broadband speed that typically reaches the TV
  var OTHER = { calls: 3, phones: 3, gaming: 1 }; // Mbps per simultaneous activity
  var DOWNLOAD_RESERVE = 10;
  var GB_PER_MBPS_HOUR = 0.45;  // 1 Mbps for one hour = 3,600 Mb = 450 MB

  function $(root, sel) { return root.querySelector(sel); }
  function num(root, name, min, max) {
    var el = root.querySelector('[name="' + name + '"]');
    if (!el) return 0;
    var v = parseFloat(String(el.value).replace(',', '.'));
    if (!isFinite(v)) v = 0;
    v = Math.min(max, Math.max(min, v));
    return v;
  }
  function val(root, name) {
    var el = root.querySelector('[name="' + name + '"]:checked') || root.querySelector('select[name="' + name + '"]');
    return el ? el.value : '';
  }
  function fmt(n, d) { return Number(n).toLocaleString('en-GB', { maximumFractionDigits: d || 0, minimumFractionDigits: 0 }); }
  function ceilTo(n, step) { return Math.ceil(n / step) * step; }
  function setText(root, sel, t) { var el = root.querySelector(sel); if (el) el.textContent = t; }

  function compute(root) {
    var codec = val(root, 'codec') === 'hevc' ? 'hevc' : 'h264';
    var r = RATE[codec];
    var tv = { sd: num(root, 'sd', 0, 10), hd: num(root, 'hd', 0, 10), fhd: num(root, 'fhd', 0, 10), uhd: num(root, 'uhd', 0, 10) };
    var streams = tv.sd + tv.hd + tv.fhd + tv.uhd;
    var tvMbps = tv.sd * r.sd + tv.hd * r.hd + tv.fhd * r.fhd + tv.uhd * r.uhd;
    var biggest = tv.uhd ? r.uhd : tv.fhd ? r.fhd : tv.hd ? r.hd : tv.sd ? r.sd : 0;
    var other = num(root, 'calls', 0, 10) * OTHER.calls + num(root, 'phones', 0, 10) * OTHER.phones + num(root, 'gaming', 0, 10) * OTHER.gaming;
    if (val(root, 'downloads') === 'yes') other += DOWNLOAD_RESERVE;
    var minimum = tvMbps * HEADROOM + other;
    var recommended = minimum > 0 ? Math.max(10, ceilTo(minimum * 1.3, 5)) : 0;
    var link = val(root, 'link') || 'wifi5';
    var measured = num(root, 'measured', 0, 10000);
    var hours = num(root, 'hours', 0, 240); // total screen-hours per day, all screens added together
    var avgMbps = streams ? tvMbps / streams : 0;
    var monthlyGB = avgMbps * GB_PER_MBPS_HOUR * hours * 30;
    return { codec: codec, tv: tv, streams: streams, tvMbps: tvMbps, biggest: biggest, other: other, minimum: minimum,
      recommended: recommended, link: link, measured: measured, hours: hours, avgMbps: avgMbps, monthlyGB: monthlyGB };
  }

  function verdict(c) {
    if (!c.streams) return { cls: 'idle', title: 'Add at least one TV or device', text: 'Set how many screens watch live TV at the same time to see your result.' };
    if (!c.measured) return { cls: 'info', title: 'Aim for at least ' + fmt(c.recommended) + ' Mbps download',
      text: 'Run a speed test on the device you watch on (or one in the same room), then enter the download figure above to check your connection.' };
    var atTv = c.measured * LINK[c.link];
    var perTvNeed = c.biggest * HEADROOM;
    if (c.measured >= c.recommended && atTv >= perTvNeed) return { cls: 'ok', title: 'Your connection looks ready',
      text: fmt(c.measured) + ' Mbps covers the ' + fmt(c.recommended) + ' Mbps we recommend for this setup, with room to spare.' };
    if (c.measured >= c.minimum && atTv >= c.biggest) return { cls: 'warn', title: 'It should work, but it is tight',
      text: 'You have enough for the streams themselves (' + fmt(Math.ceil(c.minimum)) + ' Mbps) but little spare. Expect occasional buffering at busy times or when someone starts a big download.' };
    return { cls: 'bad', title: 'Likely to buffer as it stands',
      text: 'This setup needs about ' + fmt(Math.ceil(c.minimum)) + ' Mbps and your test shows ' + fmt(c.measured) + ' Mbps' + (atTv < c.biggest ? ', and the link to the TV loses a lot of that speed' : '') + '. See the fixes below before you pay for anything.' };
  }

  function tips(c) {
    var t = [];
    if (!c.streams) return t;
    if (c.link === 'wifi24') t.push('2.4 GHz Wi-Fi is the slowest link to a TV. Switch the TV or stick to the 5 GHz network, or use an Ethernet cable if the router is close.');
    if (c.link === 'wifi5') t.push('On 5 GHz Wi-Fi, keep the router in the open and within a room or two of the TV. Walls and floors cut speed quickly.');
    if (c.link === 'powerline') t.push('Powerline adapters vary with your wiring. Plug them straight into wall sockets, not extension leads.');
    if (c.tv.uhd && c.codec === 'h264') t.push('4K channels are almost always sent in HEVC (H.265). Check that your TV or stick decodes HEVC, otherwise 4K may not play at all.');
    if (c.tv.uhd) t.push('If 4K stutters, try the Full HD version of the channel first. It needs roughly a third of the bandwidth.');
    if (c.streams >= 3) t.push('With ' + fmt(c.streams) + ' screens at once, make sure your subscription allows that many connections. Each screen counts as one.');
    if (c.other >= 10) t.push('Big downloads, game updates and cloud backups take bandwidth from live TV. Schedule them overnight if you can.');
    if (c.measured && c.measured < c.recommended) t.push('Test again with a cable plugged into the router. If that result is fine, the problem is your Wi-Fi rather than your broadband.');
    if (c.monthlyGB > 500) t.push('About ' + fmt(c.monthlyGB) + ' GB a month is a lot of data. Check that your broadband package has no usage cap.');
    if (t.length < 2) t.push('Restart the router and the streaming device once a week. It clears memory and often fixes slow starts.');
    return t.slice(0, 5);
  }

  function render(root) {
    var c = compute(root);
    var v = verdict(c);
    setText(root, '[data-out="streams"]', fmt(c.tvMbps, 1) + ' Mbps');
    setText(root, '[data-out="minimum"]', c.streams ? fmt(Math.ceil(c.minimum)) + ' Mbps' : '–');
    setText(root, '[data-out="recommended"]', c.streams ? fmt(c.recommended) + ' Mbps' : '–');
    setText(root, '[data-out="data"]', c.streams && c.hours ? fmt(c.monthlyGB) + ' GB' : '–');
    setText(root, '[data-out="dataday"]', c.streams && c.hours ? fmt(c.avgMbps * GB_PER_MBPS_HOUR * c.hours, 1) + ' GB a day' : 'enter viewing hours');
    var box = $(root, '[data-out="verdict"]');
    box.className = 'bis-sc__verdict bis-sc__verdict--' + v.cls;
    setText(root, '[data-out="vtitle"]', v.title);
    setText(root, '[data-out="vtext"]', v.text);
    var ul = $(root, '[data-out="tips"]');
    while (ul.firstChild) ul.removeChild(ul.firstChild);
    tips(c).forEach(function (s) { var li = document.createElement('li'); li.textContent = s; ul.appendChild(li); });
    $(root, '[data-out="tipswrap"]').hidden = !ul.firstChild;
    return c;
  }

  function track(c, v) {
    // window.gtag only exists after the visitor accepted analytics (consent mu-plugin); otherwise nothing is sent.
    if (typeof window.gtag !== 'function') return;
    window.gtag('event', 'tool_calculate', {
      tool_name: 'iptv_speed_calculator', screens: c.streams, codec: c.codec, link_type: c.link,
      has_measured: c.measured ? 'yes' : 'no', verdict: v, transport_type: 'beacon'
    });
  }

  function init(root) {
    var timer, sent = false;
    root.addEventListener('input', function () {
      var c = render(root);
      clearTimeout(timer);
      timer = setTimeout(function () { if (!sent && c.streams) { sent = true; track(c, verdict(c).cls); } }, 1500);
    });
    root.addEventListener('change', function () { render(root); });
    root.addEventListener('submit', function (e) { e.preventDefault(); var c = render(root); track(c, verdict(c).cls); var out = $(root, '.bis-sc__results'); if (out && out.scrollIntoView) out.scrollIntoView({ behavior: 'smooth', block: 'start' }); });
    root.addEventListener('click', function (e) {
      var b = e.target.closest && e.target.closest('[data-step]');
      if (!b) return;
      var input = root.querySelector('[name="' + b.getAttribute('data-target') + '"]');
      if (!input) return;
      var n = Math.min(10, Math.max(0, (parseInt(input.value, 10) || 0) + parseInt(b.getAttribute('data-step'), 10)));
      input.value = n;
      input.dispatchEvent(new Event('input', { bubbles: true }));
    });
    root.querySelectorAll('a[data-cta]').forEach(function (a) {
      a.addEventListener('click', function () {
        if (typeof window.gtag === 'function') window.gtag('event', 'tool_cta_click', { tool_name: 'iptv_speed_calculator', cta: a.getAttribute('data-cta'), transport_type: 'beacon' });
      });
    });
    render(root);
  }

  function boot() { document.querySelectorAll('.bis-sc').forEach(init); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
