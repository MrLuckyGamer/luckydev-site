/*/////////////////////////////////////////////////////////////////////////////////////////////////

    Copyright (c) 2020 - 2026 - Lucky :: Special for Lucky Developments.
    https://old.luckydev.xyz/

    Title: Personal Development Website for use by Lucky
    Format: HTML5 + JavaScript

    https://github.com/MrLuckyGamer/luckydev-site/blob/main/LICENSE.md

/////////////////////////////////////////////////////////////////////////////////////////////////*/

(function(){
  const $ = (id) => document.getElementById(id);

  /* ---------- state ---------- */
  let currentType = 'url';
  let logoDataUrl = null;
  let currentFrame = 'none';

  /* ---------- content-type switching ---------- */
  const forms = ['url','text','email','call','sms','whatsapp','wifi','vcard'];
  document.querySelectorAll('#type-grid .type-btn').forEach(btn=>{
    btn.addEventListener('click', ()=>{
      document.querySelectorAll('#type-grid .type-btn').forEach(b=>b.classList.remove('active'));
      btn.classList.add('active');
      currentType = btn.dataset.type;
      forms.forEach(f=>{ $('form-'+f).style.display = (f===currentType) ? 'block' : 'none'; });
      renderQR();
    });
  });

  /* ---------- helpers to build QR payload ---------- */
  function escVCard(s){ return (s||'').replace(/([,;])/g,'\\$1'); }

  function buildData(){
    switch(currentType){
      case 'url':
        return $('url-value').value.trim() || 'https://old.luckydev.xyz/';
      case 'text':
        return $('text-value').value || ' ';
      case 'email': {
        const to = $('email-to').value.trim();
        const subj = encodeURIComponent($('email-subject').value || '');
        const body = encodeURIComponent($('email-body').value || '');
        let url = 'mailto:' + to;
        const params = [];
        if (subj) params.push('subject=' + subj);
        if (body) params.push('body=' + body);
        if (params.length) url += '?' + params.join('&');
        return url;
      }
      case 'call':
        return 'tel:' + $('call-value').value.trim().replace(/\s+/g,'');
      case 'sms': {
        const num = $('sms-number').value.trim().replace(/\s+/g,'');
        const body = $('sms-body').value;
        return 'sms:' + num + (body ? ('?body=' + encodeURIComponent(body)) : '');
      }
      case 'whatsapp': {
        const num = $('wa-number').value.trim().replace(/[^\d]/g,'');
        const body = $('wa-body').value;
        return 'https://wa.me/' + num + (body ? ('?text=' + encodeURIComponent(body)) : '');
      }
      case 'wifi': {
        const ssid = escVCard($('wifi-ssid').value);
        const pass = escVCard($('wifi-pass').value);
        const enc = $('wifi-enc').value;
        const hidden = $('wifi-hidden').checked ? 'true' : 'false';
        if (enc === 'nopass') return `WIFI:T:nopass;S:${ssid};H:${hidden};;`;
        return `WIFI:T:${enc};S:${ssid};P:${pass};H:${hidden};;`;
      }
      case 'vcard': {
        const first = $('vc-first').value, last = $('vc-last').value;
        const phone = $('vc-phone').value, email = $('vc-email').value;
        const org = $('vc-org').value, url = $('vc-url').value;
        let v = 'BEGIN:VCARD\nVERSION:3.0\n';
        v += `N:${escVCard(last)};${escVCard(first)};;;\n`;
        v += `FN:${escVCard((first+' '+last).trim())}\n`;
        if (org) v += `ORG:${escVCard(org)}\n`;
        if (phone) v += `TEL;TYPE=CELL:${phone.trim()}\n`;
        if (email) v += `EMAIL:${email.trim()}\n`;
        if (url) v += `URL:${url.trim()}\n`;
        v += 'END:VCARD';
        return v;
      }
      default:
        return 'https://old.luckydev.xyz/';
    }
  }

  /* re-render on any input change */
  document.querySelectorAll('#form-url, #form-text, #form-email, #form-call, #form-sms, #form-whatsapp, #form-wifi, #form-vcard')
    .forEach(f => f.addEventListener('input', renderQR));
  document.querySelectorAll('#form-wifi select, #form-wifi input[type=checkbox]').forEach(el=>el.addEventListener('change', renderQR));

  /* ---------- dot style ---------- */
  let dotType = 'square';
  document.querySelectorAll('#dot-style-grid .swatch-btn').forEach(btn=>{
    btn.addEventListener('click', ()=>{
      document.querySelectorAll('#dot-style-grid .swatch-btn').forEach(b=>b.classList.remove('active'));
      btn.classList.add('active');
      dotType = btn.dataset.dot;
      renderQR();
    });
  });

  /* ---------- corner style ---------- */
  let cornerType = 'square';
  document.querySelectorAll('#corner-square-grid .swatch-btn').forEach(btn=>{
    btn.addEventListener('click', ()=>{
      document.querySelectorAll('#corner-square-grid .swatch-btn').forEach(b=>b.classList.remove('active'));
      btn.classList.add('active');
      cornerType = btn.dataset.corner;
      renderQR();
    });
  });

  /* ---------- gradient toggle ---------- */
  $('gradient-toggle').addEventListener('change', ()=>{
    const on = $('gradient-toggle').checked;
    $('color2-row').style.display = on ? 'flex' : 'none';
    $('gradient-type-row').style.display = on ? 'block' : 'none';
    $('color1-label').textContent = on ? 'First color' : 'Dot color';
    renderQR();
  });
  ['color1','color2','gradient-type','corner-color'].forEach(id=>$(id).addEventListener('input', renderQR));

  /* ---------- background ---------- */
  $('bg-transparent').addEventListener('change', ()=>{
    $('bg-color-row').style.display = $('bg-transparent').checked ? 'none' : 'flex';
    renderQR();
  });
  $('bg-color').addEventListener('input', renderQR);

  /* ---------- logo upload ---------- */
  $('logo-drop').addEventListener('click', ()=> $('logo-file').click());
  $('logo-file').addEventListener('change', (e)=>{
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev)=>{
      logoDataUrl = ev.target.result;
      $('logo-preview-img').src = logoDataUrl;
      $('logo-preview').style.display = 'flex';
      $('logo-drop').style.display = 'none';
      renderQR();
    };
    reader.readAsDataURL(file);
  });
  $('logo-remove').addEventListener('click', ()=>{
    logoDataUrl = null;
    $('logo-file').value = '';
    $('logo-preview').style.display = 'none';
    $('logo-drop').style.display = 'block';
    renderQR();
  });

  /* ---------- frame ---------- */
  document.querySelectorAll('.frame-grid .swatch-btn').forEach(btn=>{
    btn.addEventListener('click', ()=>{
      document.querySelectorAll('.frame-grid .swatch-btn').forEach(b=>b.classList.remove('active'));
      btn.classList.add('active');
      currentFrame = btn.dataset.frame;
      $('frame-text-field').style.display = (currentFrame === 'scanme') ? 'block' : 'none';
      updateFrameUI();
    });
  });
  $('frame-text').addEventListener('input', updateFrameUI);
  function updateFrameUI(){
    const cap = $('frame-caption-el');
    if (currentFrame === 'scanme'){
      cap.textContent = $('frame-text').value || 'SCAN ME';
      cap.style.display = 'inline-block';
    } else {
      cap.style.display = 'none';
    }
    document.querySelector('.preview-stage').style.border = (currentFrame === 'border' || currentFrame === 'scanme') ? '10px solid #000' : 'none';
    document.querySelector('.preview-stage').style.borderRadius = (currentFrame === 'border' || currentFrame === 'scanme') ? '18px' : '12px';
    document.querySelector('.preview-stage').style.paddingBottom = (currentFrame === 'scanme') ? '2.6em' : '1.4em';
  }

  /* ---------- size ---------- */
  $('size-range').addEventListener('input', ()=>{
    $('size-val').textContent = $('size-range').value + 'px';
    renderQR();
  });

  /* ---------- build & render QR ---------- */
  let qr = null;

  function renderQR(){
    const size = parseInt($('size-range').value, 10);
    const data = buildData();

    const dotsOptions = $('gradient-toggle').checked
      ? { type: dotType, gradient: {
            type: $('gradient-type').value,
            rotation: 0,
            colorStops: [ {offset:0, color:$('color1').value}, {offset:1, color:$('color2').value} ]
          } }
      : { type: dotType, color: $('color1').value };

    const options = {
      width: size,
      height: size,
      type: 'canvas',
      data: data,
      margin: 8,
      qrOptions: { errorCorrectionLevel: logoDataUrl ? 'H' : 'Q' },
      dotsOptions: dotsOptions,
      cornersSquareOptions: { type: cornerType, color: $('corner-color').value },
      cornersDotOptions: { type: cornerType === 'square' ? 'square' : 'dot', color: $('corner-color').value },
      backgroundOptions: { color: $('bg-transparent').checked ? 'transparent' : $('bg-color').value },
      imageOptions: { crossOrigin: 'anonymous', margin: 6, imageSize: 0.4, hideBackgroundDots: true }
    };
    if (logoDataUrl) options.image = logoDataUrl;

    if (!qr){
      qr = new QRCodeStyling(options);
      qr.append($('qr-target'));
    } else {
      qr.update(options);
    }
  }

  /* ---------- downloads ---------- */
  $('dl-png').addEventListener('click', ()=>{ if(qr) qr.download({ name: 'qrcode', extension: 'png' }); });
  $('dl-svg').addEventListener('click', ()=>{ if(qr) qr.download({ name: 'qrcode', extension: 'svg' }); });

  /* ---------- init ---------- */
  updateFrameUI();
  renderQR();
})();
