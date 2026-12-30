// A deterministic two-ink landscape. Every tone follows the selected pair.
(() => {
  let seed = 193;
  const random = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  const n = x => Math.round(x * 10) / 10;
  const path = (d, opacity = 1) => '<path opacity="' + opacity + '" d="' + d + '"/>';
  function pine(x, y, h) {
    const w = h * (.12 + random() * .075);
    let d = 'M0 0 L-.8 -' + n(h * .83) + ' L1 0Z';
    for (let i=0; i<10; i++) {
      const t = i / 10;
      const b = n(-h * (.93 - t * .87));
      const r = n(w * (.25 + t) * (.8 + random() * .3));
      const s = n(r * .74);
      d += 'M0 ' + n(b-h*.13) + ' L' + s + ' ' + n(b-h*.02) + ' ' + n(s*.66) + ' ' + n(b-h*.023) +
           ' ' + r + ' ' + n(b+h*.021) + ' 0 ' + n(b-h*.012) + ' -' + r + ' ' + b + ' -' + n(s*.53) + ' ' + n(b-h*.035) + ' -' + s + ' ' + n(b-h*.023) + 'Z';
    }
    return '<g transform="translate('+ n(x)+' '+ n(y)+')">'+path(d)+'</g>';
  }
  function forest(left, right, base, size, gap, opacity) {
    let trees = '';
    for (let x=left; x<right; x+=gap*(.6+random())) {
      trees += pine(x, base(x), size(x)*(.45+random()*.65));
    }
    return '<g opacity="'+opacity+'">'+trees+'</g>';
  }

  let art = '<g transform="translate(88 -8) scale(.87 1)">';
  art += path('M350 108q9 -5 16 2q2 -9 15 -11q-12 5 -14 15q-8 -8 -17 -6 M401 75q8 -1 11 4q6 -7 14 -5q-9 1 -14 8q-5 -6 -11 -7 M445 96q6 -2 9 2q3 -5 9 -5q-6 2 -9 8q-3 -5 -9 -5',.88);
  art += '</g>'+path('M279 245 358 203 379 201 423 169 439 173 473 148 486 153 505 133 520 132 559 99 570 111 579 110 658 177 720 148V252H279Z',.17);
  art += path('M331 250 402 203 417 202 468 166 480 171 531 145 552 151 609 107 621 108 666 68 681 88 688 86 720 111V251Z',.33);
  art += '<g fill="var(--bg)">'+path('M570 142 609 107 622 108 666 68 652 94 649 92 628 123 635 104 612 124 613 115 595 134 601 120Z M666 68 681 88 688 86 710 105 686 94 683 100 673 88 681 117Z M425 191 468 166 480 171 469 170 456 182 460 176Z',.7)+'</g>';
  art += path('M320 252Q413 227 476 197L517 188 577 161 593 165 636 131 669 136 720 114V253Z',.36);
  art += forest(390,720,x=>247-(x-390)*.24,()=>19,4,.46);
  art += path('M355 256L420 238 476 225 536 212 589 197 648 179 720 157V259Z',.65);
  art += forest(431,727,x=>257-(x-431)*.21, x=>14+(x-431)*.12,5,.82);
  art += path('M392 259Q511 244 563 221T720 176V260H392Z',.85);
  art += path('M0 260H720V320H0Z',.13);
  for (let i=0;i<110;i++) {
    const x=random()*720, y=261+random()*60;
    art+=path('M'+n(x)+' '+n(y)+'h'+n(random()*82+3)+'l-5 '+n(random()*1.7)+'Z',.12+random()*.45);
  }
  art += path('M0 219Q57 246 125 253T286 271H0Z',.64);
  art += forest(-5,232,x=>232+x*.153,x=>Math.max(14,51-x*.25),6,.7);
  art += path('M0 260 107 263 147 275 196 278 240 285 323 291 274 295 361 300 422 320H0Z');
  art += forest(-5,263,x=>266+x*.112,x=>Math.max(10,48-x*.135),6,1);
  art += pine(26,281,76)+pine(66,277,59)+pine(134,285,45);
  art += path('M433 320 499 301 536 296 512 291 566 285 594 276 639 266 720 237V320Z');
  art += forest(538,730,x=>301-(x-538)*.26,x=>24+(x-538)*.42,8,1);
  art += pine(687,271,178)+pine(644,281,137)+pine(612,284,91)+pine(711,285,138);
  document.getElementById('scene').innerHTML=art;
})();
