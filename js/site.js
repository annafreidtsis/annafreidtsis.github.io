const $ = (id) => document.getElementById(id);
const DEBUG = location.search.includes("debug");
if (DEBUG) document.body.classList.add("debug");
const T = {
  ru: {
    langs: "Языки",
    video_soon: "Скоро на YouTube",
    book_none: "Страницы книги не найдены в папке ",
    book_load: "Загрузка…",
    t_photos: "Фото",
    t_ideas: "Иллюстрации",
    t_vectors: "Векторные\nиллюстрации",
    t_portfolio: "Портфолио",
    t_sketches: "Наброски",
    t_characters: "Персонажи",
    t_brands: "Идеи для книг",
    t_personal: "Личное",
    t_notes: "Заметки",
    t_video: "Видео",
    ic_fish: "Книге про рыбку нужен издатель",
    ic_monkey: "Книге про обезьянку нужен издатель",
    empty: "Здесь пока нет работ.",
    pdf_none: "Страницы портфолио не найдены (папка pages).",
  },
  en: {
    langs: "Languages",
    video_soon: "Coming soon on YouTube",
    book_none: "Book pages not found in folder ",
    book_load: "Loading…",
    t_photos: "Photos",
    t_ideas: "Illustrations",
    t_vectors: "Vector\nillustrations",
    t_portfolio: "Portfolio",
    t_sketches: "Sketches",
    t_characters: "Characters",
    t_brands: "Book ideas",
    t_personal: "Personal",
    t_notes: "Notes",
    t_video: "Video",
    ic_fish: "The fish book needs a publisher",
    ic_monkey: "The monkey book needs a publisher",
    empty: "No works here yet.",
    pdf_none: "Portfolio pages not found (pages folder).",
  },
  es: {
    langs: "Idiomas",
    video_soon: "Pronto en YouTube",
    book_none: "No se encontraron páginas del libro en la carpeta ",
    book_load: "Cargando…",
    t_photos: "Fotos",
    t_ideas: "Ilustraciones",
    t_vectors: "Ilustraciones\nvectoriales",
    t_portfolio: "Portafolio",
    t_sketches: "Bocetos",
    t_characters: "Personajes",
    t_brands: "Ideas de libros",
    t_personal: "Personal",
    t_notes: "Notas",
    t_video: "Vídeo",
    ic_fish: "El libro del pez necesita editorial",
    ic_monkey: "El libro del mono necesita editorial",
    empty: "Aún no hay trabajos aquí.",
    pdf_none: "No se encontraron las páginas del portafolio (carpeta pages).",
  },
};
let LANG = "en";
const t = (k) => (T[LANG] && T[LANG][k] !== undefined ? T[LANG][k] : T.en[k]);
/* NOTES: ready texts (price list, letter to a publisher, agency) in ru / en / es. */
const NOTES_DEFAULT = {
  ru: {
    title: "Заметки",
    labels: ["Новый прайс", "Черновик письма издателю", "Агентство"],
    texts: [
      "Отдельная иллюстрация (как в портфолио): 120 €.\nСрочно, за 48 часов: 180 €.\n\nДЛЯ ИЗДАТЕЛЕЙ (КНИГИ)\n\nЦена зависит от объёма и лицензии.\n\nМинимум: от 80 € за иллюстрацию. Условия: большой объём работы, неисключительная лицензия, иллюстрации без большого количества деталей.\n\nСтандартная книга: 12 разворотов + обложка, титул и форзац. В моей технике, с эскизами и раскадровкой, 3 раунда правок: 3500 €.\n\nСложные иллюстрации с большим количеством деталей и версткой: от 4500 € за стандартный объём. Количество персонажей, количество иллюстраций без фона и иллюстративные вставки обсуждаются индивидуально.\n\nДополнительные правки оплачиваются отдельно.\n\nОткрыта к предложениям на роялти. Аванс, процент, планируемый первый тираж, сроки и условия лицензии обсуждаем индивидуально.",
      "Здравствуйте!\n\nМеня зовут Анна Фрейдцис, я иллюстратор детских книг. Я всегда открыта к сотрудничеству и готова взять как отдельные иллюстрации, так и книгу целиком: от эскизов и раскадровки до финальных разворотов, обложки, титула и форзаца.\n\nЧтобы обсудить работу, пожалуйста, уточните:\n— объём работы и сроки;\n— вид лицензии (исключительная или неисключительная), срок её действия и территорию;\n— условия оплаты: фиксированный гонорар или роялти, размер аванса, планируемый первый тираж;\n— количество раундов правок (дополнительные правки оплачиваются отдельно).\n\nМои условия работы:\n— сотрудничество оформляется письменным договором;\n— за мной сохраняется авторство, и моё имя указывается в книге;\n— я получаю авторские экземпляры вышедшей книги;\n— использование иллюстраций за рамками договора, например для переизданий, рекламы и мерчандайза, согласуется отдельно;\n— за мной остаётся право показывать работы в своём портфолио.\n\nБуду рада вашему ответу!\n\nС уважением,\nАнна Фрейдцис",
      "Я представлена в агентстве Edita: https://edita.es/ilustradores/anna-freidtsis/\nКонтракт неэксклюзивный.\n\nЯ готова работать и с другими агентствами и буду рада сотрудничеству и новым интересным проектам.",
    ],
  },
  en: {
    title: "Notes",
    labels: ["New price list", "Draft letter to a publisher", "Agency"],
    texts: [
      "Single illustration (as in the portfolio): €120.\nRush order, 48 hours: €180.\n\nFOR PUBLISHERS (BOOKS)\n\nThe price depends on the scope of work and the licence.\n\nMinimum: from €80 per illustration. Conditions: a large volume of work, a non-exclusive licence, illustrations that are not heavy on detail.\n\nStandard picture book: 12 spreads + cover, title page and endpapers. In my technique, with sketches and storyboards, 3 rounds of revisions: €3,500.\n\nComplex, highly detailed illustrations with layout: from €4,500 for a standard volume. The number of characters, the number of illustrations without background and illustrated inserts are discussed individually.\n\nAdditional revisions are charged separately.\n\nI am open to royalty-based offers. The advance, percentage, planned first print run, term and licence conditions are discussed individually.",
      "Hello!\n\nMy name is Anna Freidtsis and I am a children's book illustrator. I am always open to collaboration and can take on single illustrations or a whole book, from sketches and storyboards to final spreads, cover, title page and endpapers.\n\nTo discuss the work, please let me know:\n— the scope of work and deadlines;\n— the type of licence (exclusive or non-exclusive), its term and territory;\n— the payment terms: flat fee or royalties, the amount of the advance, the planned first print run;\n— the number of revision rounds (additional revisions are charged separately).\n\nMy working terms:\n— the collaboration is formalised in a written contract;\n— I keep authorship and my name is credited in the book;\n— I receive author's copies of the published book;\n— any use of the illustrations beyond the contract, such as reprints, advertising and merchandise, is agreed separately;\n— I retain the right to show the work in my portfolio.\n\nI look forward to hearing from you!\n\nKind regards,\nAnna Freidtsis",
      "I am represented by the Edita agency: https://edita.es/ilustradores/anna-freidtsis/\nThe contract is non-exclusive.\n\nI am open to working with other agencies as well and would be glad to collaborate and take on new interesting projects.",
    ],
  },
  es: {
    title: "Notas",
    labels: [
      "Nueva lista de precios",
      "Borrador de carta a la editorial",
      "Agencia",
    ],
    texts: [
      "Ilustración individual (como en el portafolio): 120 €.\nUrgente, en 48 horas: 180 €.\n\nPARA EDITORIALES (LIBROS)\n\nEl precio depende del volumen de trabajo y de la licencia.\n\nMínimo: desde 80 € por ilustración. Condiciones: gran volumen de trabajo, licencia no exclusiva e ilustraciones sin exceso de detalles.\n\nLibro estándar: 12 dobles páginas + cubierta, portadilla y guardas. En mi técnica, con bocetos y storyboard, 3 rondas de correcciones: 3.500 €.\n\nIlustraciones complejas, con muchos detalles y maquetación: desde 4.500 € por un volumen estándar. El número de personajes, de ilustraciones sin fondo y de inserciones ilustradas se acuerda de forma individual.\n\nLas correcciones adicionales se cobran aparte.\n\nEstoy abierta a propuestas con regalías (royalties). El anticipo, el porcentaje, la tirada inicial prevista, el plazo y las condiciones de la licencia se acuerdan de forma individual.",
      "¡Hola!\n\nMe llamo Anna Freidtsis y soy ilustradora de libros infantiles. Siempre estoy abierta a colaborar y puedo encargarme tanto de ilustraciones sueltas como de un libro completo: desde los bocetos y el storyboard hasta las dobles páginas finales, la cubierta, la portadilla y las guardas.\n\nPara hablar del trabajo, les ruego que me indiquen:\n— el volumen de trabajo y los plazos;\n— el tipo de licencia (exclusiva o no exclusiva), su duración y territorio;\n— las condiciones de pago: tarifa fija o regalías, importe del anticipo, tirada inicial prevista;\n— el número de rondas de correcciones (las correcciones adicionales se cobran aparte).\n\nMis condiciones de trabajo:\n— la colaboración se formaliza mediante un contrato por escrito;\n— conservo la autoría y mi nombre figura en el libro;\n— recibo ejemplares de autora del libro publicado;\n— cualquier uso de las ilustraciones fuera del contrato, como reediciones, publicidad y merchandising, se acuerda por separado;\n— me reservo el derecho de mostrar el trabajo en mi portafolio.\n\n¡Quedo a la espera de su respuesta!\n\nUn cordial saludo,\nAnna Freidtsis",
      "Estoy representada por la agencia Edita: https://edita.es/ilustradores/anna-freidtsis/\nEl contrato no es exclusivo.\n\nEstoy abierta a trabajar también con otras agencias y me encantará colaborar y participar en nuevos proyectos interesantes.",
    ],
  },
};
const N = () => NOTES_DEFAULT[LANG];
let current = null,
  photoIndex = 0,
  activeNote = 0;
const folders = {
  ideas: [],
  vectors: [],
  brands: [],
  sketches: [],
  characters: [],
  personal: [],
  photos: [],
  video: [],
};
document.addEventListener("mouseup", (e) => {
  const b = e.target.closest("button");
  if (b && b.closest(".tablet")) b.blur();
});
$("tablet").addEventListener("scroll", () => {
  const f = $("tablet");
  if (f.scrollTop || f.scrollLeft) {
    f.scrollTop = 0;
    f.scrollLeft = 0;
  }
});
const probe = (u) =>
  new Promise((r) => {
    const im = new Image();
    im.onload = () => r(im.naturalWidth > 2 && im.naturalHeight > 2);
    im.onerror = () => r(false);
    if (MAND && !MANV) im.src = u;
    else uiSet(im, u);
  });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const INSTA_URL = "https://www.instagram.com/anna.freidtsis/";
const IMG_W = 1420,
  IMG_H = 1080;
const ICONS = [
  { key: "t_photos", open: "photos", x: 102, y: 141, w: 95, h: 72 },
  { key: "t_ideas", open: "ideas", x: 102, y: 312, w: 95, h: 72 },
  { key: "t_vectors", open: "vectors", x: 102, y: 486, w: 95, h: 72, ly: 8 },
  { key: "t_portfolio", open: "portfolio", x: 514, y: 400, w: 95, h: 72 },
  { key: "t_sketches", open: "sketches", x: 1114, y: 400, w: 95, h: 72 },
  { key: "t_characters", open: "characters", x: 103, y: 682, w: 95, h: 72 },
  { key: "t_brands", open: "brands", x: 310, y: 682, w: 95, h: 72 },
  { key: "t_personal", open: "personal", x: 1080, y: 635, w: 95, h: 72 },
  { key: "ic_fish", open: "book", book: "fish", x: 643, y: 203, w: 95, h: 72 },
  {
    key: "ic_monkey",
    open: "book",
    book: "monkey",
    x: 804,
    y: 380,
    w: 95,
    h: 72,
  },
];
const iconEls = [];
(function buildIcons() {
  const L = $("iconLayer");
  ICONS.forEach((ic) => {
    const b = document.createElement("button");
    b.className = "hotspot";
    b.dataset.open = ic.open;
    if (ic.book) b.dataset.book = ic.book;
    b.style.cssText =
      "left:" +
      (ic.x / IMG_W) * 100 +
      "%;top:" +
      (ic.y / IMG_H) * 100 +
      "%;width:" +
      (ic.w / IMG_W) * 100 +
      "%;height:" +
      (ic.h / IMG_H) * 100 +
      "%";
    L.append(b);
    const d = document.createElement("div");
    d.className = "iconlabel";
    d.style.left = ((ic.x + ic.w / 2) / IMG_W) * 100 + "%";
    d.style.top = ((ic.y + ic.h + 4 + (ic.ly || 0)) / IMG_H) * 100 + "%";
    L.append(d);
    iconEls.push({ b, d, key: ic.key });
  });
})();
const F = 0.1937;
const TILE_K = 1.45;
const NOTES_U = 96,
  ROW_U = 34,
  PADTOP_U = 6,
  PADBOT_U = 3;
const MOBU = { notesH: NOTES_U / 2.2, dockH: 18 };
const MPAD = 8;
const MCELLS = [
  { key: "t_photos", c: 1, r: 1 },
  { key: "t_portfolio", c: 2, r: 1 },
  { key: "t_ideas", c: 1, r: 2 },
  { key: "ic_fish", c: 2, r: 2 },
  { key: "t_vectors", c: 1, r: 3 },
  { key: "ic_monkey", c: 2, r: 3 },
  { key: "t_sketches", c: 3, r: 3 },
  { key: "t_characters", c: 1, r: 4 },
  { key: "t_brands", c: 2, r: 4 },
  { key: "t_personal", c: 3, r: 4 },
];
const loadIm = (u) =>
  new Promise((r) => {
    const im = new Image();
    im.onload = () => r(im);
    im.onerror = () => r(null);
    uiSet(im, u);
  });
const viewSize = () => {
  const r = $("tablet").getBoundingClientRect();
  return { W: r.width, H: r.height };
};
let MOB_READY = false;
const wantMobile = () => {
  const { W, H } = viewSize();
  return W <= H || Math.min(W, (H * IMG_W) / IMG_H) < 820;
};
const isMob = () =>
  MOB_READY && document.documentElement.classList.contains("mob-on");
function updateMode() {
  const { W, H } = viewSize();
  if (W < 100 || H < 100) return isMob();
  const on = MOB_READY && wantMobile();
  document.documentElement.classList.toggle("mob-on", on);
  return on;
}
const mIconEls = [];
(function buildMobileGrid() {
  const G = $("mGrid");
  MCELLS.forEach((mc) => {
    const ic = ICONS.find((i) => i.key === mc.key);
    const b = document.createElement("div");
    b.className = "mcell";
    b.setAttribute("role", "button");
    b.dataset.open = ic.open;
    if (ic.book) b.dataset.book = ic.book;
    b.style.setProperty("--c", mc.c);
    b.style.setProperty("--r", mc.r);
    const im = document.createElement("img");
    im.alt = "";
    im.draggable = false;
    const wc = (ic.w + 2 * MPAD) * F * TILE_K;
    im.style.width = "calc(var(--u)*" + wc + ")";
    im.style.aspectRatio = ic.w + 2 * MPAD + "/" + (ic.h + 2 * MPAD);
    const d = document.createElement("div");
    d.className = "mlab";
    b.append(im, d);
    G.append(b);
    mIconEls.push({ b, d, im, ic, key: ic.key });
  });
})();
function mLabel(key, s) {
  if (s.includes("\n") || !/^ic_/.test(key)) return s;
  const mid = s.length / 2;
  let best = -1;
  for (let i = 0; i < s.length; i++)
    if (s[i] === " " && (best < 0 || Math.abs(i - mid) < Math.abs(best - mid)))
      best = i;
  return best < 0 ? s : s.slice(0, best) + "\n" + s.slice(best + 1);
}
let ICON_CENTERS = null;
function centerIcons() {
  if (!ICON_CENTERS)
    ICON_CENTERS = (async () => {
      const im = await loadIm("assets/4494.png");
      if (im) {
        const s0 = Math.min(IMG_W / im.naturalWidth, IMG_H / im.naturalHeight),
          ox = (IMG_W - im.naturalWidth * s0) / 2,
          oy = (IMG_H - im.naturalHeight * s0) / 2,
          M = 14;
        ICONS.forEach((ic) => {
          try {
            const rx = ic.x - M,
              ry = ic.y - M,
              rw = ic.w + 2 * M,
              rh = ic.h + 2 * M,
              cw = Math.max(2, Math.round(rw / s0)),
              ch = Math.max(2, Math.round(rh / s0));
            const c = document.createElement("canvas");
            c.width = cw;
            c.height = ch;
            const g = c.getContext("2d", { willReadFrequently: true });
            g.drawImage(
              im,
              (rx - ox) / s0,
              (ry - oy) / s0,
              rw / s0,
              rh / s0,
              0,
              0,
              cw,
              ch,
            );
            const p = g.getImageData(0, 0, cw, ch).data;
            c.width = c.height = 0;
            let x0 = cw,
              x1 = -1;
            for (let j = 0; j < ch; j++)
              for (let i = 0; i < cw; i++)
                if (p[(j * cw + i) * 4 + 3] > 40) {
                  if (i < x0) x0 = i;
                  if (i > x1) x1 = i;
                }
            if (x1 >= 0) {
              const cx = rx + ((x0 + x1 + 1) / 2 / cw) * rw;
              if (Math.abs(cx - (ic.x + ic.w / 2)) < 35) ic.cx = cx;
            }
          } catch (e) {}
        });
      }
      ICONS.forEach((ic, i) => {
        const cx = ic.cx || ic.x + ic.w / 2;
        iconEls[i].d.style.left = (cx / IMG_W) * 100 + "%";
      });
    })();
  return ICON_CENTERS;
}
function fitMobile() {
  const hm = $("mhome");
  if (!hm) return;
  const inner = $("minner");
  const H = inner.clientHeight,
    W = inner.clientWidth;
  if (H < 120 || W < 100) {
    hm.style.setProperty("--fit", "1");
    return;
  }
  const u0 = Math.min(W / 100, H / 182);
  const other = MOBU.notesH + 3 + 4 * ROW_U + 2 + MOBU.dockH + PADBOT_U;
  const total = other + PADTOP_U;
  let fit = H / (total * u0);
  if (PADTOP_U * u0 * fit < 28) fit = (H - 28) / (other * u0);
  fit = Math.max(0.3, Math.min(1, fit * 0.985));
  hm.style.setProperty("--fit", String(fit));
}
const FB_NOTES = [0.64, 0.085, 0.945, 0.265],
  FB_DOCK = [0.275, 0.835, 0.8, 0.985];
async function buildMobileDesk() {
  const [i4, i3, i5] = await Promise.all(
    ["assets/4494.png", "assets/4493.png", "assets/4495.png"].map(loadIm),
  );
  if (!i4 || !i3 || !i5) {
    console.warn(
      "4493/4494/4495.png not found: the wide desktop is shown on phones as well",
    );
    return;
  }
  await centerIcons();
  const geo = (im) => {
    const s0 = Math.min(IMG_W / im.naturalWidth, IMG_H / im.naturalHeight);
    return {
      s0,
      ox: (IMG_W - im.naturalWidth * s0) / 2,
      oy: (IMG_H - im.naturalHeight * s0) / 2,
    };
  };
  const cutU = (im, g, x, y, w, h) => {
    const px = (x - g.ox) / g.s0,
      py = (y - g.oy) / g.s0,
      pw = w / g.s0,
      ph = h / g.s0;
    const c = document.createElement("canvas");
    c.width = Math.max(2, Math.round(pw));
    c.height = Math.max(2, Math.round(ph));
    c.getContext("2d").drawImage(im, px, py, pw, ph, 0, 0, c.width, c.height);
    const u = c.toDataURL("image/png");
    c.width = c.height = 0;
    return u;
  };
  try {
    const g4 = geo(i4);
    mIconEls.forEach((o) => {
      const ic = o.ic,
        cx = ic.cx || ic.x + ic.w / 2;
      o.im.src = cutU(
        i4,
        g4,
        cx - (ic.w + 2 * MPAD) / 2,
        ic.y - MPAD,
        ic.w + 2 * MPAD,
        ic.h + 2 * MPAD,
      );
    });
    const boxCut = async (im, url, fb) => {
      const g = geo(im);
      let b = await opaqueBox(url);
      const bad =
        !b || b.guess || ((b.x1 - b.x0) * (b.y1 - b.y0)) / (b.w * b.h) > 0.6;
      if (bad) {
        b = {
          w: im.naturalWidth,
          h: im.naturalHeight,
          x0: (fb[0] * IMG_W - g.ox) / g.s0,
          y0: (fb[1] * IMG_H - g.oy) / g.s0,
          x1: (fb[2] * IMG_W - g.ox) / g.s0,
          y1: (fb[3] * IMG_H - g.oy) / g.s0,
        };
      }
      const m = 4;
      const x0 = Math.max(0, b.x0 - m),
        y0 = Math.max(0, b.y0 - m),
        x1 = Math.min(b.w, b.x1 + m),
        y1 = Math.min(b.h, b.y1 + m);
      const L = g.ox + x0 * g.s0,
        T = g.oy + y0 * g.s0,
        W = (x1 - x0) * g.s0,
        H = (y1 - y0) * g.s0;
      const c = document.createElement("canvas");
      c.width = Math.round(x1 - x0);
      c.height = Math.round(y1 - y0);
      c.getContext("2d").drawImage(
        im,
        x0,
        y0,
        x1 - x0,
        y1 - y0,
        0,
        0,
        c.width,
        c.height,
      );
      const url2 = c.toDataURL("image/png");
      c.width = c.height = 0;
      return { url: url2, L, T, W, H };
    };
    const n = await boxCut(i3, "assets/4493.png", FB_NOTES);
    $("mNotes").style.backgroundImage = "url(" + n.url + ")";
    $("mNotes").style.width = "calc(var(--u)*" + NOTES_U + ")";
    $("mNotes").style.aspectRatio = n.W + "/" + n.H;
    MOBU.notesH = (NOTES_U * n.H) / n.W;
    const place = (el, xU, yU, fU) => {
      el.style.left = ((xU - n.L) / n.W) * 100 + "%";
      el.style.top = ((yU - n.T) / n.H) * 100 + "%";
      el.style.fontSize = (fU / n.W) * 100 + "cqw";
    };
    place($("mTitle"), 0.718 * IMG_W, 0.109 * IMG_H, 0.014 * IMG_W);
    [0.147, 0.191, 0.234].forEach((y, i) =>
      place($("mItem" + i), 0.688 * IMG_W, y * IMG_H, 0.011 * IMG_W),
    );
    $("mNotes").dataset.rows = [0.147, 0.191, 0.234]
      .map((y) => ((y * IMG_H - n.T) / n.H).toFixed(3))
      .join(",");
    const d = await boxCut(i5, "assets/4495.png", FB_DOCK);
    const dw = Math.min(d.W * F, 92);
    $("mDock").style.backgroundImage = "url(" + d.url + ")";
    $("mDock").style.width = "calc(var(--u)*" + dw + ")";
    $("mDock").style.aspectRatio = d.W + "/" + d.H;
    MOBU.dockH = (dw * d.H) / d.W;
    [
      ["mWa", 0.31, 0.09],
      ["mMail", 0.41, 0.09],
      ["mInsta", 0.51, 0.065],
      ["mLang", 0.58, 0.08],
      ["mVideo", 0.68, 0.09],
    ].forEach(([id, x, w]) => {
      const b = $(id);
      b.style.left = ((x * IMG_W - d.L) / d.W) * 100 + "%";
      b.style.width = ((w * IMG_W) / d.W) * 100 + "%";
    });
    MOB_READY = true;
    scheduleRefresh();
  } catch (e) {
    console.warn("phone desktop failed", e);
  }
}
let FOLDER_ART_URL = null,
  PORTFOLIO_URL = null;
const NOTES_ART_URL = "assets/4517.png";
const PANEL_ALPHA = [
  [0, 0],
  [79, 204],
  [134, 230],
  [255, 255],
];
const ALPHA_LUT = (() => {
  const t = new Uint8ClampedArray(256);
  for (let k = 1; k < PANEL_ALPHA.length; k++) {
    const [a0, b0] = PANEL_ALPHA[k - 1],
      [a1, b1] = PANEL_ALPHA[k];
    for (let a = a0; a <= a1; a++)
      t[a] = Math.round(b0 + ((b1 - b0) * (a - a0)) / (a1 - a0));
  }
  return t;
})();
function solidify(c) {
  const x = c.getContext("2d", { willReadFrequently: true }),
    d = x.getImageData(0, 0, c.width, c.height),
    p = d.data;
  for (let i = 3; i < p.length; i += 4) p[i] = ALPHA_LUT[p[i]];
  x.putImageData(d, 0, 0);
}
const solidCache = {};
function solidUrl(u) {
  if (!solidCache[u])
    solidCache[u] = new Promise((resolve) => {
      const im = new Image();
      im.onload = () => {
        try {
          const sc = Math.min(1, 2400 / im.naturalWidth),
            c = document.createElement("canvas");
          c.width = Math.round(im.naturalWidth * sc);
          c.height = Math.round(im.naturalHeight * sc);
          const x = c.getContext("2d", { willReadFrequently: true });
          x.imageSmoothingQuality = "high";
          x.drawImage(im, 0, 0, c.width, c.height);
          solidify(c);
          c.toBlob((b) => {
            resolve(b ? URL.createObjectURL(b) : u);
            c.width = c.height = 0;
          }, "image/png");
        } catch (e) {
          resolve(u);
        }
      };
      im.onerror = () => resolve(u);
      uiSet(im, u);
    });
  return solidCache[u];
}
const ARTS = {};
function getArt(url, minStageY) {
  const key = url + "|" + (minStageY || 0);
  if (!ARTS[key])
    ARTS[key] = (async () => {
      const im = await loadIm(url);
      if (!im) return null;
      const box = await opaqueBox(url);
      if (!box) return null;
      const bw = box.x1 - box.x0,
        bh = box.y1 - box.y0,
        sc = Math.min(1, 1500 / bw),
        cw = Math.max(2, Math.round(bw * sc)),
        ch = Math.max(2, Math.round(bh * sc));
      const cv = document.createElement("canvas");
      cv.width = cw;
      cv.height = ch;
      cv.getContext("2d").drawImage(im, box.x0, box.y0, bw, bh, 0, 0, cw, ch);
      const s0 = Math.min(IMG_W / im.naturalWidth, IMG_H / im.naturalHeight),
        ox = (IMG_W - im.naturalWidth * s0) / 2,
        oy = (IMG_H - im.naturalHeight * s0) / 2;
      const L = ox + box.x0 * s0,
        T = oy + box.y0 * s0,
        R = ox + box.x1 * s0,
        B = oy + box.y1 * s0;
      const sw = Math.min(cw, 240),
        sm = document.createElement("canvas");
      sm.width = sw;
      sm.height = ch;
      const sg = sm.getContext("2d", { willReadFrequently: true });
      sg.drawImage(cv, 0, 0, sw, ch);
      const d = sg.getImageData(0, 0, sw, ch).data;
      sm.width = sm.height = 0;
      const rd = new Float32Array(ch);
      for (let y = 0; y < ch - 1; y++) {
        let s = 0;
        const a = y * sw * 4,
          b = (y + 1) * sw * 4;
        for (let i = 0; i < sw * 4; i++) s += Math.abs(d[a + i] - d[b + i]);
        rd[y] = s / (sw * 4);
      }
      const rowMin = minStageY
        ? Math.max(
            0,
            Math.min(ch - 2, Math.round(((minStageY - T) / (B - T)) * ch)),
          )
        : 0;
      let best = [0, 0],
        y = rowMin;
      while (y < ch - 1) {
        if (rd[y] < 1.5) {
          let y2 = y;
          while (y2 < ch - 1 && rd[y2] < 1.5) y2++;
          if (y2 - y > best[1] - best[0]) best = [y, y2];
          y = y2;
        } else y++;
      }
      let ya = best[0] + 2,
        yb = best[1] - 1;
      if (yb - ya < ch * 0.05) {
        ya = Math.max(rowMin, Math.round(ch * 0.5));
        yb = Math.min(ch - 2, ya + Math.round(ch * 0.12));
      }
      if (url !== NOTES_ART_URL) {
        try {
          solidify(cv);
        } catch (e) {}
      }
      return { cv, cw, ch, ya, yb, L, T, R, B };
    })();
  return ARTS[key];
}
function drawPanel(cv, art, pw, ph) {
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  cv.width = Math.round(pw * dpr);
  cv.height = Math.round(ph * dpr);
  cv.style.width = pw + "px";
  cv.style.height = ph + "px";
  const g = cv.getContext("2d");
  g.imageSmoothingQuality = "high";
  const sc = cv.width / art.cw,
    topH = art.ya * sc,
    botH = (art.ch - art.yb) * sc,
    midH = Math.max(2, cv.height - topH - botH);
  g.drawImage(art.cv, 0, 0, art.cw, art.ya, 0, 0, cv.width, topH);
  g.drawImage(
    art.cv,
    0,
    art.ya,
    art.cw,
    art.yb - art.ya,
    0,
    topH,
    cv.width,
    midH,
  );
  g.drawImage(
    art.cv,
    0,
    art.yb,
    art.cw,
    art.ch - art.yb,
    0,
    topH + midH,
    cv.width,
    botH,
  );
}
const NBTN = [
  [11.3, 18.1, 21.1, 8.8],
  [11.8, 32.9, 20.3, 9.3],
  [12.2, 46.9, 20.1, 9.5],
];
const XBAR = [0.9172, 0.088, 0.0945],
  XGAP = 0.25;
function cropArt(u, thr, max) {
  return new Promise((res) => {
    const im = new Image();
    im.onload = () => {
      try {
        const W = im.naturalWidth,
          H = im.naturalHeight,
          s = Math.min(1, 800 / Math.max(W, H)),
          w = Math.max(1, Math.round(W * s)),
          h = Math.max(1, Math.round(H * s)),
          c = document.createElement("canvas");
        c.width = w;
        c.height = h;
        let x = c.getContext("2d", { willReadFrequently: true });
        x.drawImage(im, 0, 0, w, h);
        const p = x.getImageData(0, 0, w, h).data;
        let x0 = w,
          y0 = h,
          x1 = -1,
          y1 = -1;
        for (let j = 0; j < h; j++)
          for (let i = 0; i < w; i++) {
            if (p[(j * w + i) * 4 + 3] > thr) {
              if (i < x0) x0 = i;
              if (i > x1) x1 = i;
              if (j < y0) y0 = j;
              if (j > y1) y1 = j;
            }
          }
        if (x1 < 0) {
          res(null);
          return;
        }
        const bx = x0 / s,
          by = y0 / s,
          bw = (x1 + 1 - x0) / s,
          bh = (y1 + 1 - y0) / s,
          k = Math.min(1, max / Math.max(bw, bh));
        c.width = Math.max(1, Math.round(bw * k));
        c.height = Math.max(1, Math.round(bh * k));
        x = c.getContext("2d");
        x.imageSmoothingQuality = "high";
        x.drawImage(im, bx, by, bw, bh, 0, 0, c.width, c.height);
        c.toBlob((b) => {
          res(b ? { url: URL.createObjectURL(b), ratio: bw / bh } : null);
          c.width = c.height = 0;
        }, "image/png");
      } catch (e) {
        res(null);
      }
    };
    im.onerror = () => res(null);
    uiSet(im, u);
  });
}
document.querySelectorAll(".fwin,#portfolio,#book,#lightbox").forEach((w) => {
  const b = document.createElement("button");
  b.className = "winclose";
  b.type = "button";
  b.setAttribute("aria-label", "Close");
  if (w.classList.contains("fwin") && w.id !== "notes") {
    b.style.setProperty("--hx", XBAR[0] * 100 + "%");
    b.style.setProperty("--hy", XBAR[1] * 100 + "%");
  }
  b.addEventListener("click", (e) => {
    e.stopPropagation();
    if (w.id === "lightbox") hideLight();
    else closeAll();
  });
  w.append(b);
});
function clearMStyles() {
  document.querySelectorAll(".fwin").forEach((w) => {
    const a = w.querySelector(".wintitle"),
      b = w.querySelector(".folder-content");
    if (a) {
      a.style.left = a.style.top = a.style.fontSize = "";
    }
    if (b) {
      b.style.left = b.style.top = b.style.width = b.style.height = "";
    }
  });
  const v = $("pdfView");
  v.style.left = v.style.top = v.style.width = v.style.height = "";
  document.querySelectorAll(".window>.winclose").forEach((b) => {
    b.style.left = b.style.top = b.style.width = "";
  });
  const nt = $("nTitle");
  nt.style.left = nt.style.top = nt.style.fontSize = "";
  NBTN.forEach((s, i) => {
    const b = $("nBtn" + i);
    b.style.left = s[0] + "%";
    b.style.top = s[1] + "%";
    b.style.width = s[2] + "%";
    b.style.height = s[3] + "%";
    b.style.fontSize = "";
  });
  const np = document.querySelector(".notes-pane");
  np.style.left = np.style.top = np.style.width = np.style.height = "";
  $("noteText").style.fontSize = "";
}
async function layoutMWindow(id) {
  const win = $(id);
  if (!win || !isMob()) return;
  const isPf = id === "portfolio";
  if (!isPf && !win.classList.contains("fwin")) return;
  const url = isPf
    ? PORTFOLIO_URL
    : id === "notes"
      ? NOTES_ART_URL
      : FOLDER_ART_URL;
  if (!url) return;
  const art = await getArt(url, id === "notes" ? 0.58 * IMG_H : 0);
  if (!art || !isMob() || current !== id) return;
  const P = $("pstage"),
    W = P.clientWidth,
    H = P.clientHeight;
  if (W < 100 || H < 100) return;
  const base = H - 64 - 0.12 * H,
    ph = Math.max(220, (isPf ? 0.9 : 0.88) * base),
    pw = Math.min(0.96 * W, 820),
    left = (W - pw) / 2,
    top = (H - ph) / 2;
  let cv = win.querySelector("canvas.mpanel");
  if (!cv) {
    cv = document.createElement("canvas");
    cv.className = "mpanel";
    win.prepend(cv);
  }
  cv.style.left = left + "px";
  cv.style.top = top + "px";
  drawPanel(cv, art, pw, ph);
  if (isPf) {
    const E = PF_EXTRA * IMG_W,
      k = pw / (0.74 * IMG_W + 2 * E),
      v = $("pdfView");
    v.style.left = left + E * k + "px";
    v.style.top = top + E * k + "px";
    v.style.width = pw - 2 * E * k + "px";
    v.style.height = ph - 2 * E * k + "px";
    layoutClose();
    return;
  }
  const k = pw / (art.R - art.L);
  const xb = win.querySelector(".winclose");
  if (xb && id !== "notes") {
    const sz = Math.max(26, Math.min(34, 0.85 * XBAR[2] * IMG_H * k));
    xb.style.width = sz + "px";
    xb.style.left = left + (XBAR[0] * IMG_W - art.L) * k - 0.8 * sz + "px";
    xb.style.top = top + (XBAR[1] * IMG_H - art.T) * k + "px";
  }
  if (id === "notes") {
    const rx = (p) => left + ((p * IMG_W) / 100 - art.L) * k,
      ry = (p) => top + ((p * IMG_H) / 100 - art.T) * k;
    const nt = $("nTitle");
    nt.style.left = rx(39.8) + "px";
    nt.style.top = ry(9.3) + "px";
    nt.style.fontSize = 0.024 * IMG_W * k + "px";
    NBTN.forEach((s, i) => {
      const b = $("nBtn" + i);
      b.style.left = rx(s[0]) + "px";
      b.style.top = ry(s[1]) + "px";
      b.style.width = ((s[2] * IMG_W) / 100) * k + "px";
      b.style.height = ((s[3] * IMG_H) / 100) * k + "px";
      b.style.fontSize = 0.015 * IMG_W * k + "px";
    });
    const np = document.querySelector(".notes-pane"),
      pt = ry(15),
      pb = top + ph - (art.B - 0.85 * IMG_H) * k;
    np.style.left = rx(35.5) + "px";
    np.style.top = pt + "px";
    np.style.width = ((60.5 * IMG_W) / 100) * k + "px";
    np.style.height = Math.max(60, pb - pt) + "px";
    layoutClose();
    return;
  }
  const tt = win.querySelector(".wintitle"),
    cc = win.querySelector(".folder-content");
  const Lc = 0.29 * IMG_W,
    Tc = 0.16 * IMG_H,
    Wc = 0.61 * IMG_W,
    Hc = 0.65 * IMG_H;
  const cl = (Lc - art.L) * k,
    ct = (Tc - art.T) * k,
    cb = (art.B - (Tc + Hc)) * k;
  cc.style.left = left + cl + "px";
  cc.style.top = top + ct + "px";
  cc.style.width = Wc * k + "px";
  cc.style.height = Math.max(60, ph - ct - cb) + "px";
  tt.style.left = left + (0.29 * IMG_W - art.L) * k + "px";
  tt.style.top = top + (0.086 * IMG_H - art.T) * k + "px";
  tt.style.fontSize = 0.032 * IMG_W * k + "px";
}
const _timers = [];
function refreshMode() {
  if (updateMode()) {
    fitMobile();
    if (current) layoutMWindow(current);
  } else clearMStyles();
  layoutPortfolio();
  layoutLight();
  layoutVeil();
  // The book is laid out here too, so it follows every size or mode change
  // (rotation, the phone mode switching on), not only window resize events.
  setBookH();
  layoutClose();
  layoutBookPanel();
  upgradePics();
}
function scheduleRefresh() {
  refreshMode();
  _timers.forEach(clearTimeout);
  _timers.length = 0;
  [80, 250, 600, 1200].forEach((ms) =>
    _timers.push(setTimeout(refreshMode, ms)),
  );
}
window.addEventListener("resize", scheduleRefresh);
window.addEventListener("orientationchange", scheduleRefresh);
window.addEventListener("pageshow", scheduleRefresh);
window.addEventListener("load", scheduleRefresh);
if (window.visualViewport)
  window.visualViewport.addEventListener("resize", scheduleRefresh);
if (window.ResizeObserver)
  new ResizeObserver(scheduleRefresh).observe($("tablet"));
const AEXT = ["png", "jpg", "jpeg", "webp", "PNG", "JPG", "JPEG"];
const variants = (...bases) =>
  bases.flatMap((b) => AEXT.map((e) => "assets/" + b + "." + e));
const has = (n, ...w) => w.every((x) => n.includes(x));
const MATCH = {
  bgCover: (n) => has(n, "fish", "bg", "cover"),
  bgPages: (n) => has(n, "fish") && /page/.test(n),
  bgBack: (n) => has(n, "fish", "bg", "back"),
  spine: (n) => has(n, "fish", "spine"),
  coverFront: (n) =>
    has(n, "fish", "cover") && !n.includes("bg") && /front/.test(n),
  coverBack: (n) =>
    has(n, "fish", "cover") && !n.includes("bg") && /back/.test(n),
  tap: (n) => /tap/.test(n) && /hint/.test(n),
};
const langOk = (n) => {
  const m = n.replace(/\.[^.]+$/, "").match(/[-_](ru|en|es)$/);
  return !m || m[1] === LANG;
};
const TAPHINT = { dx: 0, dy: 0.08, w: 0.42 };
const FLIP_MS = 1150,
  FLIP_SOFT = 17,
  FLIP_STRIPS = 110;
const PF_EXTRA = 0.024;
const ARROW_IMG = 0.5,
  ARROW_MAX = 0.17,
  ARROW_EDGE = 0.012,
  BOOK_FILL = 1;
const GAL_STRETCH = 1.6;
const VEIL_B = 1;
const THUMBS_DIR = "thumbs/";
const WEB_DIR = "web/";
const THUMB_RE = /\.(png|jpe?g|webp)$/i;
const webOf = (u) => WEB_DIR + u.replace(/\.[^./]+$/, ".webp");
const MANIFEST_URL = WEB_DIR + "manifest.json",
  DPR_MAX = 3,
  REPICK = 1.15;
const AVIF_OK = new Promise((r) => {
  const i = new Image();
  i.onload = () => r(i.naturalWidth > 0);
  i.onerror = () => r(false);
  i.src =
    "data:image/avif;base64,AAAAIGZ0eXBhdmlmAAAAAGF2aWZtaWYxbWlhZk1BMUIAAADybWV0YQAAAAAAAAAoaGRscgAAAAAAAAAAcGljdAAAAAAAAAAAAAAAAGxpYmF2aWYAAAAADnBpdG0AAAAAAAEAAAAeaWxvYwAAAABEAAABAAEAAAABAAABGgAAAB0AAAAoaWluZgAAAAAAAQAAABppbmZlAgAAAAABAABhdjAxQ29sb3IAAAAAamlwcnAAAABLaXBjbwAAABRpc3BlAAAAAAAAAAIAAAACAAAAEHBpeGkAAAAAAwgICAAAAAxhdjFDgQ0MAAAAABNjb2xybmNseAACAAIAAYAAAAAXaXBtYQAAAAAAAAABAAEEAQKDBAAAACVtZGF0EgAKCBgANogQEAwgMg8f8D///8WfhwB8+ErK42A=";
});
const MAN = Promise.all([
  fetch(MANIFEST_URL)
    .then((r) => (r.ok ? r.json() : null))
    .catch(() => null),
  AVIF_OK,
]).then(
  ([m, a]) => (m && m.version === 1 && m.folders ? ((m.avif = a), m) : null),
  () => null,
);
let MANV = null,
  MAND = false;
MAN.then((m) => {
  MANV = m;
  MAND = true;
});
const UI_DIR = WEB_DIR + "assets/";
function uiCopy(u, sure) {
  const m = /^assets\/([^/?#]+)$/.exec(u),
    e = MANV && MANV.ui;
  if (!m || (sure && !e)) return null;
  return e && !(e[decodeURIComponent(m[1])] || {}).webp
    ? null
    : UI_DIR + m[1] + ".webp";
}
function uiErr(e) {
  const u = this._ui;
  if (u) {
    this._ui = "";
    this.src = u;
  } else if (this._uiOe) return this._uiOe.call(this, e);
}
function uiSet(im, u, sure) {
  const c = uiCopy(u, sure);
  if (im.onerror !== uiErr) {
    im._uiOe = im.onerror;
    im.onerror = uiErr;
  }
  im._ui = c ? u : "";
  im.src = c || u;
}
const LATER = [];
let laterGo = false;
function later(f) {
  if (laterGo) f();
  else LATER.push(f);
}
function runLater() {
  if (laterGo) return;
  laterGo = true;
  document
    .querySelectorAll("img[data-ui]")
    .forEach((i) => uiSet(i, i.dataset.ui));
  LATER.splice(0).forEach((f) => f());
}
addEventListener("load", () =>
  window.requestIdleCallback
    ? requestIdleCallback(runLater, { timeout: 300 })
    : setTimeout(runLater, 30),
);
["pointerdown", "keydown", "click"].forEach((t) =>
  addEventListener(t, runLater, { capture: true, once: true }),
);
async function manDir(dir, word) {
  const m = await MAN;
  if (!m) return null;
  const d = m.folders[dir]
    ? dir
    : word &&
      Object.keys(m.folders).find((k) => k.toLowerCase().includes(word));
  return d ? { dir: d, list: m.folders[d], avif: m.avif } : null;
}
function manItem(d, e, av, th) {
  const u = encodeURIComponent(d) + "/" + encodeURIComponent(e.name),
    w = e.width,
    h = e.height;
  if (e.video) return { url: u, name: u, video: true };
  if (!(w > 0 && h > 0)) return { url: u, name: u };
  if (e.plain) return { url: u, name: u, m: e, w, h };
  const b =
      WEB_DIR +
      encodeURIComponent(d) +
      "/" +
      encodeURIComponent(e.name.replace(/\.[^.]+$/, "")),
    k = Math.min(1, 640 / Math.max(w, h));
  return {
    url: u,
    name: u,
    m: e,
    w,
    h,
    thumb: th ? THUMBS_DIR + u : null,
    tw: Math.round(w * k),
    full: b + ".webp",
    fw: Math.min(w, 1920),
    avif:
      av && e.avif && e.avif.length
        ? e.avif.map((x) => [x, b + "-" + x + ".avif"])
        : null,
  };
}
const dprNow = () => Math.min(DPR_MAX, window.devicePixelRatio || 1);
function picChain(it, w) {
  const n = w * dprNow(),
    c = [];
  if (it.avif) {
    const s = it.avif.find((a) => a[0] >= n) || it.avif[it.avif.length - 1];
    c.push(s[1]);
  }
  if (it.full) c.push(it.full);
  c.push(it.url);
  return c;
}
function picSet(it) {
  return it.avif
    ? it.avif.map((a) => a[1] + " " + a[0] + "w").join(", ")
    : [
        it.thumb && it.thumb + " " + it.tw + "w",
        it.full && it.full + " " + it.fw + "w",
      ]
        .filter(Boolean)
        .join(", ");
}
function setSizes(im, w) {
  const v = Math.ceil((w * dprNow()) / (window.devicePixelRatio || 1));
  if (v > (im._sz || 0)) {
    im._sz = v;
    im.sizes = v + "px";
  }
}
function phStyle(el, it, fit) {
  const m = it.m;
  el.style.background =
    m && !m.alpha && m.color
      ? m.color +
        (m.lqip
          ? ' url("' + m.lqip + '") center/' + (fit || "cover") + " no-repeat"
          : "")
      : "";
}
function setPic(im, it, w) {
  const s = picSet(it),
    fb = [it.avif || !s ? it.thumb : 0, it.full, it.url].filter(Boolean);
  im.onerror = () => {
    const u = fb.shift();
    if (!u) {
      im.onerror = null;
      if (im._dead) im._dead();
      return;
    }
    im.removeAttribute("srcset");
    im._sz = 1e9;
    im.src = u;
  };
  if (s) {
    setSizes(im, w);
    im.srcset = s;
  } else im.src = fb.shift();
}
const picOk = {},
  picKeep = [];
function loadPic(u) {
  return (
    picOk[u] ||
    (picOk[u] = new Promise((r) => {
      const i = new Image();
      i.decoding = "async";
      i.onload = () => {
        picKeep.push(i);
        if (picKeep.length > 6) picKeep.shift();
        (i.decode ? i.decode() : Promise.resolve())
          .catch(() => {})
          .then(() => r(true));
      };
      i.onerror = () => r(false);
      i.src = u;
    }).then((ok) => {
      // A failed load is not remembered, so a network hiccup is retried later.
      if (!ok) delete picOk[u];
      return ok;
    }))
  );
}
async function firstPic(ch) {
  for (const u of ch) if (await loadPic(u)) return u;
  return null;
}
function manTile(item, io) {
  const el = document.createElement("div");
  el.className = "gimg gph";
  sizeThumb(el, item.w / item.h);
  phStyle(el, item);
  const im = document.createElement("img");
  im.alt = "";
  im.draggable = false;
  im.decoding = "async";
  im.onload = () => {
    item.shown = im.currentSrc || im.src;
    (im.decode ? im.decode() : Promise.resolve())
      .catch(() => {})
      .then(() => im.classList.add("in"));
  };
  im._dead = () => el.remove();
  el.append(im);
  el._pic = () => setPic(im, item, el.getBoundingClientRect().width);
  if (io) io.observe(el);
  else requestAnimationFrame(el._pic);
  return el;
}
function manPage(im, it, box) {
  im.decoding = "async";
  im.loading = "lazy";
  im.width = it.w;
  im.height = it.h;
  phStyle(im, it);
  setPic(im, it, pdfW(box));
}
function pdfW(v) {
  if (!isMob()) return v.clientWidth || innerWidth;
  const W = $("pstage").clientWidth,
    pw = Math.min(0.96 * W, 820),
    E = PF_EXTRA * IMG_W;
  return Math.ceil(
    Math.max(v.clientWidth, pw - (2 * E * pw) / (0.74 * IMG_W + 2 * E)),
  );
}
function manBook(md, first, hint) {
  const pg = {},
    ok = (e) => !e.video && /\.(png|jpe?g|webp)$/i.test(e.name);
  md.list.forEach((e) => {
    const x = /^(\d{1,3})\.[^.]+$/.exec(e.name);
    if (x && ok(e) && !pg[+x[1]]) pg[+x[1]] = e;
  });
  const s = first === "auto" ? [0, 1, 2, 3, 4, 5, 6].find((i) => pg[i]) : first;
  let out = [];
  if (s !== undefined) for (let i = s; pg[i]; i++) out.push(pg[i]);
  if (!out.length && hint) out = md.list.filter(ok);
  return out.map((e) => manItem(md.dir, e, md.avif));
}
function bookPick() {
  if (!bookItems.length) return false;
  const s = $("bookStage"),
    W = s.clientWidth || innerWidth,
    H = s.clientHeight || innerHeight,
    G = CUR.geo;
  let ph = G.pageH * H;
  if (pageRatio) ph = Math.min(ph, G.pageMaxW * W * pageRatio);
  const w = pageRatio ? ph / pageRatio : G.pageMaxW * W;
  if (w * dprNow() <= bookNeed * REPICK) return false;
  bookNeed = w * dprNow();
  bookPages = bookItems.map((it) => {
    const ch = picChain(it, w);
    ch.forEach((u, k) => {
      bookMeta[u] = it;
      if (ch[k + 1]) bookOrig[u] = ch[k + 1];
    });
    return ch[0];
  });
  return true;
}
function bookSrc(u) {
  const im = $("bookImg"),
    it = bookMeta[u];
  im.style.aspectRatio = it && it.w ? it.w + "/" + it.h : "";
  phStyle(im, it || {}, "100% 100%");
  im.src = u;
}
let lightNeed = 0;
function lightFit(it) {
  const cs = getComputedStyle($("lightImg")),
    w0 = it.fw || it.w,
    h0 = (w0 * it.h) / it.w,
    s = Math.min(
      1,
      parseFloat(cs.maxWidth) / w0 || 1,
      parseFloat(cs.maxHeight) / h0 || 1,
    );
  return [w0 * s, h0 * s];
}
function lightLoad(it, w) {
  firstPic(picChain(it, w)).then((u) => {
    const im = $("lightImg");
    if (
      lightItems[photoIndex] !== it ||
      !$("lightbox").classList.contains("active")
    )
      return;
    if (u && im.getAttribute("src") !== u) im.src = u;
    [1, -1].forEach((d) => {
      const n =
        lightItems[(photoIndex + d + lightItems.length) % lightItems.length];
      if (n && n.w && n !== it) firstPic(picChain(n, lightFit(n)[0]));
    });
  });
}
function lightResize() {
  const it = lightItems[photoIndex];
  if (!$("lightbox").classList.contains("active") || !it || !it.w || it.video)
    return;
  const [w, h] = lightFit(it),
    im = $("lightImg");
  im.style.width = w + "px";
  im.style.height = h + "px";
  if (w * dprNow() > lightNeed * REPICK) {
    lightNeed = w * dprNow();
    lightLoad(it, w);
  }
}
function manLight(it) {
  const im = $("lightImg");
  phStyle(im, it, "100% 100%");
  if (it.shown) im.src = it.shown;
  else im.removeAttribute("src");
  lightNeed = 0;
  layoutLight();
}
function upgradePics() {
  if (current === "book" && bookPick()) {
    preloadNeighbours();
    const u = bookPages[state - 1];
    if (u)
      loadImg(u).then(() => {
        if (current === "book" && !busy && bookPages[state - 1] === u)
          bookSrc(u);
      });
  }
  if (current && folders.hasOwnProperty(current))
    $(current + "Content")
      .querySelectorAll(".gph>img")
      .forEach((im) => {
        if (im._sz < 1e9)
          setSizes(im, im.parentNode.getBoundingClientRect().width);
      });
  if (current === "portfolio") {
    // pdfW: the real page width (on phones it is wider than #pdfView).
    const v = $("pdfView"),
      w = v.clientWidth && pdfW(v);
    if (w)
      v.querySelectorAll("img").forEach((im) => {
        if (im._sz < 1e9) setSizes(im, w);
      });
  }
}
const FOLDER_DIRS = {
  photos: { dir: "photos", word: "photo" },
  ideas: { dir: "illustrationes", word: "illustration" },
  vectors: { dir: "vector-illustrations", word: "vector" },
  sketches: { dir: "sketches", word: "sketch" },
  characters: { dir: "characters", word: "character" },
  brands: { dir: "book-ideas", word: "book-idea" },
  personal: { dir: "personal", word: "personal" },
  video: { dir: "video", word: "video" },
};
const YOUTUBE = {
  /* 'photos/IMG_4112.mov':'https://youtu.be/VIDEO_ID', 'video/Ideo01.mp4':'https://youtu.be/VIDEO_ID' */
};
function ytId(u) {
  if (!u) return null;
  const s = String(u).trim(),
    m = s.match(
      /(?:youtu\.be\/|youtube(?:-nocookie)?\.com\/(?:embed\/|shorts\/|live\/|watch\?(?:[^#]*&)?v=))([A-Za-z0-9_-]{11})/,
    );
  return m ? m[1] : /^[A-Za-z0-9_-]{11}$/.test(s) ? s : null;
}
function ytFor(u) {
  let d = u;
  try {
    d = decodeURIComponent(u);
  } catch (e) {}
  return ytId(YOUTUBE[u] || YOUTUBE[d]);
}
const BOOKS = {
  monkey: {
    dir: "book",
    first: 3,
    bgCover: [],
    bgPages: ["assets/book-bg-pages.png"],
    bgBack: [],
    spine: ["assets/book-spine-shadow.png"],
    coverFront: ["assets/cover-front.png", "assets/cover-front.jpg"],
    coverBack: ["assets/cover-back.png", "assets/cover-back.jpg"],
    geo: {
      px: 0.514,
      py: 0.52,
      pageH: 0.578,
      pageMaxW: 0.6815,
      cx: 0.519,
      cy: 0.5195,
      backingH: 0.6315,
      bg: [0.15, 0.2036, 0.8875, 0.8371],
    },
  },
  fish: {
    dir: "book-fish",
    first: "auto",
    hintName: "fish",
    clean: true,
    bgCover: variants("fish-bg-cover"),
    bgPages: variants(
      "fish-bg-pages",
      "fish-bg-page",
      "fish-pages-bg",
      "fish-page-bg",
    ),
    bgBack: variants("fish-bg-back"),
    spine: variants("fish-spine-shadow"),
    coverFront: variants("fish-cover-front"),
    coverBack: variants("fish-cover-back"),
    geo: {
      px: 0.5125,
      py: 0.5231,
      pageH: 0.5684,
      pageMaxW: 0.869,
      cx: 0.513,
      cy: 0.5234,
      backingH: 0.604,
      bg: [0.06, 0.2214, 0.9675, 0.8271],
    },
  },
};
function getBook(key) {
  const l = LANG;
  if (key === "fish") {
    const b = BOOKS.fish;
    return {
      ...b,
      coverFront: [
        ...variants("fish-cover-front-" + l),
        ...variants("fish-cover-front"),
      ],
      coverBack: [
        ...variants("fish-cover-back-" + l),
        ...variants("fish-cover-back"),
      ],
    };
  }
  const b = BOOKS.monkey,
    ml = l === "en" ? "es" : l,
    ru = ml === "ru";
  return {
    ...b,
    dir: ru ? "book" : "book-" + ml,
    first: ru ? 3 : "auto",
    alt: ru ? null : { dir: "book", first: 3 },
    coverFront: [...variants("cover-front-" + ml), ...variants("cover-front")],
    coverBack: [...variants("cover-back-" + ml), ...variants("cover-back")],
  };
}
let CUR = getBook("monkey"),
  curBookKey = "monkey";
const FILES = {
  folderBlank: ["assets/folder-blank.png"],
  portfolioBg: ["assets/portfolio-bg.png"],
};
async function firstOf(list) {
  const m = await MAN;
  if (
    m &&
    Array.isArray(m.assets) &&
    list.every((u) => /^assets\/[^/]+$/.test(u))
  ) {
    const a = new Set(m.assets);
    return list.find((u) => a.has(decodeURIComponent(u.slice(7)))) || null;
  }
  const res = await Promise.all(list.map(probe));
  const k = res.indexOf(true);
  return k < 0 ? null : list[k];
}
const cleanCache = {};
function cleanedUrl(u) {
  if (cleanCache[u]) return cleanCache[u];
  cleanCache[u] = new Promise((resolve) => {
    const im = new Image();
    im.onload = () => {
      try {
        const sc = Math.min(1, 1800 / im.naturalWidth);
        const w = Math.round(im.naturalWidth * sc),
          h = Math.round(im.naturalHeight * sc);
        const c = document.createElement("canvas");
        c.width = w;
        c.height = h;
        const x = c.getContext("2d", { willReadFrequently: true });
        x.drawImage(im, 0, 0, w, h);
        const d = x.getImageData(0, 0, w, h),
          p = d.data;
        const light = (i) =>
          p[i + 3] < 12 || (p[i] > 232 && p[i + 1] > 232 && p[i + 2] > 232);
        const seen = new Uint8Array(w * h),
          stack = [];
        const push = (px, py) => {
          const k = py * w + px;
          if (!seen[k] && light(k * 4)) {
            seen[k] = 1;
            stack.push(k);
          }
        };
        for (let i = 0; i < w; i++) {
          push(i, 0);
          push(i, h - 1);
        }
        for (let j = 0; j < h; j++) {
          push(0, j);
          push(w - 1, j);
        }
        while (stack.length) {
          const k = stack.pop(),
            px = k % w,
            py = (k - px) / w;
          if (px > 0) push(px - 1, py);
          if (px < w - 1) push(px + 1, py);
          if (py > 0) push(px, py - 1);
          if (py < h - 1) push(px, py + 1);
        }
        const grow = new Uint8Array(seen);
        for (let py = 1; py < h - 1; py++)
          for (let px = 1; px < w - 1; px++) {
            const k = py * w + px;
            if (seen[k]) continue;
            const i = k * 4;
            if (
              (seen[k - 1] || seen[k + 1] || seen[k - w] || seen[k + w]) &&
              p[i] > 205 &&
              p[i + 1] > 205 &&
              p[i + 2] > 205
            )
              grow[k] = 1;
          }
        for (let k = 0; k < w * h; k++) if (grow[k]) p[k * 4 + 3] = 0;
        x.putImageData(d, 0, 0);
        c.toBlob((b) => {
          resolve(b ? URL.createObjectURL(b) : u);
          c.width = c.height = 0;
        }, "image/png");
      } catch (e) {
        resolve(u);
      }
    };
    im.onerror = () => resolve(u);
    uiSet(im, u);
  });
  return cleanCache[u];
}
let assetListPromise = null;
function assetNames() {
  if (!assetListPromise)
    assetListPromise = (async () => {
      try {
        const m = await MAN;
        if (m && Array.isArray(m.assets)) return m.assets;
        const host = location.hostname;
        if (!host.endsWith(".github.io")) return [];
        const owner = host.split(".")[0];
        const repo = location.pathname.split("/")[1] || owner + ".github.io";
        const r = await fetch(
          "https://api.github.com/repos/" +
            owner +
            "/" +
            repo +
            "/contents/assets",
        );
        if (!r.ok) return [];
        return (await r.json())
          .filter((x) => x.type === "file")
          .map((x) => x.name);
      } catch (e) {
        return [];
      }
    })();
  return assetListPromise;
}
const BOOKIMGS = [
  "bgCover",
  "bgPages",
  "bgBack",
  "spineShadow",
  "coverFront",
  "coverBack",
  "tapHint",
];
BOOKIMGS.forEach((id) => {
  const e = $(id);
  e.addEventListener("error", () => {
    if (e._ui) return;
    e.dataset.ok = "";
    e.classList.remove("show");
    e.removeAttribute("src");
  });
});
const firstCache = {};
async function setFirst(img, list, name, matchKey, clean, token) {
  const ck = list.join("|") + "|" + (matchKey || "") + "|" + (clean ? 1 : 0);
  let src = firstCache[ck];
  const put = () => {
    if (token && token !== loadToken) return;
    if (src) {
      img.dataset.ok = "1";
      const c = uiCopy(src, 1);
      if (img.getAttribute("src") !== (c || src)) uiSet(img, src, 1);
    } else {
      img.removeAttribute("src");
      img.dataset.ok = "";
    }
  };
  if (src !== undefined) {
    put();
    return src;
  }
  let u = await firstOf(list);
  if (!u && matchKey) {
    const names = await assetNames();
    const hits = names.filter(
      (n) => MATCH[matchKey](n.toLowerCase()) && langOk(n.toLowerCase()),
    );
    for (const h of hits) {
      const cand = "assets/" + encodeURIComponent(h);
      if (await probe(cand)) {
        u = cand;
        break;
      }
    }
  }
  if (u) {
    src = clean ? await cleanedUrl(u) : u;
    console.log(name, "->", u);
  } else {
    src = "";
    if (list.length)
      console.warn(name, "NOT FOUND:", list.slice(0, 3).join(", "));
  }
  // "Not found" is remembered only when the manifest answered it; without the
  // manifest it may be a network failure, so the next opening looks again.
  if (src || MANV) firstCache[ck] = src;
  put();
  return src;
}
later(async () => {
  const blank = await firstOf(FILES.folderBlank);
  const src = blank;
  FOLDER_ART_URL = src;
  if (src) opaqueBox(src);
  opaqueBox(NOTES_ART_URL).then(() => layoutClose());
  const art = src ? await solidUrl(src) : null;
  document.querySelectorAll(".folderart").forEach((i) => {
    if (art) i.src = art;
  });
  if (blank)
    document
      .querySelectorAll(".wintitle")
      .forEach((x) => x.classList.add("show"));
  if (current && isMob()) layoutMWindow(current);
});
later(async () => {
  const u = await firstOf(variants("close")),
    a = u ? await cropArt(u, 128, 320) : null;
  document.querySelectorAll(".winclose").forEach((b) => {
    if (a) {
      b.style.backgroundImage = "url(" + a.url + ")";
      b.style.setProperty("--xr", String(a.ratio));
    } else b.textContent = "\u00d7";
  });
  if (!a) console.warn("close.png NOT FOUND");
  layoutClose();
  layoutLight();
});
const boxCache = {},
  boxDone = {};
function scanBoxOnce(u) {
  return new Promise((res) => {
    const im = new Image();
    im.onload = () => {
      const W = im.naturalWidth,
        H = im.naturalHeight;
      const full = { w: W, h: H, x0: 0, y0: 0, x1: W, y1: H, guess: true };
      try {
        const s = Math.min(1, 800 / Math.max(W, H));
        const w = Math.max(1, Math.round(W * s)),
          h = Math.max(1, Math.round(H * s));
        const c = document.createElement("canvas");
        c.width = w;
        c.height = h;
        const x = c.getContext("2d", { willReadFrequently: true });
        x.drawImage(im, 0, 0, w, h);
        const p = x.getImageData(0, 0, w, h).data;
        c.width = c.height = 0;
        let x0 = w,
          y0 = h,
          x1 = -1,
          y1 = -1;
        for (let j = 0; j < h; j++)
          for (let i = 0; i < w; i++) {
            if (p[(j * w + i) * 4 + 3] > 24) {
              if (i < x0) x0 = i;
              if (i > x1) x1 = i;
              if (j < y0) y0 = j;
              if (j > y1) y1 = j;
            }
          }
        if (x1 >= 0) {
          res({
            w: W,
            h: H,
            x0: x0 / s,
            y0: y0 / s,
            x1: (x1 + 1) / s,
            y1: (y1 + 1) / s,
          });
          return;
        }
      } catch (e) {}
      res(full);
    };
    im.onerror = () => res(null);
    uiSet(im, u);
  });
}
function opaqueBox(u) {
  if (!boxCache[u]) {
    boxCache[u] = (async () => {
      let r = null;
      for (let i = 0; i < 4; i++) {
        r = await scanBoxOnce(u);
        if (!r || !r.guess) return r;
        await sleep(300 * (i + 1));
      }
      return r;
    })();
    boxCache[u].then((r) => {
      boxDone[u] = r;
      // The picture did not load: forget it, so the next call loads it again.
      if (!r) delete boxCache[u];
    });
  }
  return boxCache[u];
}
function fitCard(img, box, l, tp, w, h) {
  const sx = w / (box.x1 - box.x0),
    sy = h / (box.y1 - box.y0);
  const s = img.style;
  s.position = "absolute";
  s.inset = "auto";
  s.transform = "none";
  s.left = l - box.x0 * sx + "px";
  s.top = tp - box.y0 * sy + "px";
  s.width = box.w * sx + "px";
  s.height = box.h * sy + "px";
}
let PANEL_BOX = null;
function layoutPortfolio() {
  if (!PANEL_BOX) return;
  const tb = $("pstage"),
    W = tb.clientWidth,
    H = tb.clientHeight,
    E = PF_EXTRA * W;
  fitCard(
    $("portfolioArt"),
    PANEL_BOX,
    0.13 * W - E,
    0.134 * H - E,
    0.74 * W + 2 * E,
    0.71 * H + 2 * E,
  );
}
function layoutVeil() {
  if (!PANEL_BOX) return;
  const v = $("veil"),
    r = $("stage").getBoundingClientRect(),
    s = viewSize(),
    W = s.W,
    H = s.H;
  if (W < 50 || H < 50) return;
  v.style.left = -r.left + "px";
  v.style.top = -r.top + "px";
  v.style.width = W + "px";
  v.style.height = H + "px";
  const ex = 0.03;
  ["veilA", "veilB"].forEach((id) =>
    fitCard(
      $(id),
      PANEL_BOX,
      -ex * W,
      -ex * H,
      (1 + 2 * ex) * W,
      (1 + 2 * ex) * H,
    ),
  );
  $("veilB").style.opacity = String(VEIL_B);
}
later(async () => {
  const u = await firstOf(FILES.portfolioBg);
  if (!u) {
    console.warn("portfolio-bg.png NOT FOUND");
    return;
  }
  PORTFOLIO_URL = u;
  uiSet($("veilA"), u);
  uiSet($("veilB"), u);
  const solid = await solidUrl(u);
  $("portfolioArt").src = solid;
  $("lbPanel").src = solid;
  $("bookPanelImg").src = solid;
  PANEL_BOX = await opaqueBox(u);
  layoutPortfolio();
  layoutVeil();
  layoutLight();
  layoutClose();
  layoutBookPanel();
  if (current && isMob()) layoutMWindow(current);
});
const PHOTO_FILL = 1;
async function layoutLight() {
  const lb = $("lightbox");
  if (!lb.classList.contains("active") || !PANEL_BOX) return lightResize();
  placeLightArrows(
    lb,
    await sizeArrows(
      $("lightPrev"),
      $("lightNext"),
      lb.getBoundingClientRect().width,
    ),
  );
  fitPhoto(lb);
  lightResize();
  const R = lb.getBoundingClientRect(),
    F = $("lbFrame").getBoundingClientRect();
  fitCard(
    $("lbPanel"),
    PANEL_BOX,
    F.left - R.left,
    F.top - R.top,
    F.width,
    F.height,
  );
  placeClose(lb.querySelector(".winclose"), F);
  lb.classList.add("ready");
}
function placeLightArrows(lb, gw) {
  const P = $("lightPrev").style,
    N = $("lightNext").style,
    x = lb.querySelector(".winclose"),
    w = x.offsetWidth;
  if (isMob() || !gw || !w) {
    P.left = N.left = N.right = "";
    return;
  }
  const V = viewSize(),
    R = lb.getBoundingClientRect(),
    S = $("stage").getBoundingClientRect(),
    e = ARROW_EDGE * R.width,
    g = XGAP * w,
    m = Math.max(4, 0.12 * w),
    half = ((V.H - 2 * (g + m)) * PHOTO_FILL * 16) / 9 / 2,
    lx = Math.max(e, Math.min(S.left + e, V.W / 2 - half - g - gw));
  P.left = lx - R.left + "px";
  N.left = V.W - lx - gw - R.left + "px";
  N.right = "auto";
}
function fitPhoto(lb) {
  const im = $("lightImg"),
    yt = $("lbFrame").querySelector(".lbyt"),
    it = lightItems[photoIndex] || {},
    nw = yt ? 16 : it.w || im.naturalWidth,
    nh = yt ? 9 : it.w ? it.h : im.naturalHeight,
    x = lb.querySelector(".winclose");
  if (!nw || !nh || !x.offsetWidth) return;
  const V = viewSize(),
    pad = parseFloat(getComputedStyle($("lbFrame")).paddingTop) || 0,
    w = x.offsetWidth,
    h = x.offsetHeight,
    g = XGAP * w,
    m = Math.max(4, 0.12 * w),
    e = g + m,
    P = $("lightPrev").getBoundingClientRect(),
    N = $("lightNext").getBoundingClientRect();
  const mx = isMob() ? 0.07 * V.W - pad : Math.max(P.right, V.W - N.left) + g,
    fit = (W, H) => {
      W = Math.max(1, W * PHOTO_FILL - 2 * pad);
      H = Math.max(1, H * PHOTO_FILL - 2 * pad);
      return { W, H, k: Math.min(W / nw, H / nh) };
    };
  const a = fit(V.W - 2 * mx, V.H - 2 * (h + g + m)),
    b = fit(V.W - 2 * Math.max(mx, w + e), V.H - 2 * e),
    c = b.k > a.k ? b : a;
  if (yt) {
    yt.style.width = Math.min(c.W, (c.H * 16) / 9) + "px";
    yt.style.maxWidth = yt.style.maxHeight = "none";
  } else {
    im.style.maxWidth = c.W + "px";
    im.style.maxHeight = c.H + "px";
  }
}
function arrowIW(A, W) {
  const f = (A.x1 - A.x0) / A.w;
  let iw = ARROW_IMG * W;
  if (iw * f > ARROW_MAX * W) iw = (ARROW_MAX * W) / f;
  return iw;
}
async function sizeArrows(prev, next, W) {
  const A = await opaqueBox("assets/arrow-right.png");
  if (A) {
    const iw = arrowIW(A, W),
      k = iw / A.w,
      gw = (A.x1 - A.x0) * k,
      gh = (A.y1 - A.y0) * k;
    const size = (btn, mirror) => {
      btn.style.width = gw + "px";
      btn.style.height = gh + "px";
      const im = btn.firstElementChild;
      im.style.width = iw + "px";
      im.style.height = A.h * k + "px";
      im.style.left = -(mirror ? A.w - A.x1 : A.x0) * k + "px";
      im.style.top = -A.y0 * k + "px";
    };
    size(next, false);
    size(prev, true);
    return gw;
  }
}
function renderNoteLabels() {
  const n = N();
  $("wTitle").textContent = n.title;
  $("nTitle").textContent = n.title;
  $("mTitle").textContent = n.title;
  for (let i = 0; i < 3; i++) {
    $("wItem" + i).textContent = n.labels[i];
    $("mItem" + i).textContent = n.labels[i];
    $("nBtn" + i).textContent = n.labels[i];
  }
}
function renderNotes() {
  renderNoteLabels();
  for (let i = 0; i < 3; i++)
    $("nBtn" + i).classList.toggle("sel", i === activeNote);
  const box = $("noteText");
  box.replaceChildren();
  String(N().texts[activeNote] || "")
    .split(/(https?:\/\/[^\s]+)/g)
    .forEach((p) => {
      if (/^https?:\/\//.test(p)) {
        const a = document.createElement("a");
        a.href = p;
        a.target = "_blank";
        a.rel = "noopener";
        a.textContent = p;
        a.addEventListener("click", (e) => e.stopPropagation());
        box.append(a);
      } else box.append(document.createTextNode(p));
    });
  $("noteText").parentNode.scrollTop = 0;
}
for (let i = 0; i < 3; i++)
  $("nBtn" + i).addEventListener("click", (e) => {
    e.stopPropagation();
    activeNote = i;
    renderNotes();
  });
const NOTE_SEL = 0.14;
later(async () => {
  const im = await loadIm(NOTES_ART_URL);
  if (!im) return;
  const nw = im.naturalWidth,
    nh = im.naturalHeight,
    s0 = Math.min(IMG_W / nw, IMG_H / nh),
    ox = (IMG_W - nw * s0) / 2,
    oy = (IMG_H - nh * s0) / 2;
  NBTN.forEach((s, i) => {
    try {
      const w = (s[2] * IMG_W) / 100,
        h = (s[3] * IMG_H) / 100,
        l = (s[0] * IMG_W) / 100 - 0.04 * w,
        t = (s[1] * IMG_H) / 100 - 0.12 * h,
        ax = Math.max(0, (l - ox) / s0),
        ay = Math.max(0, (t - oy) / s0),
        aw = Math.min(nw - ax, (1.08 * w) / s0),
        ah = Math.min(nh - ay, (1.24 * h) / s0),
        k = Math.min(1, 640 / aw);
      const c = document.createElement("canvas");
      c.width = Math.round(aw * k);
      c.height = Math.round(ah * k);
      const x = c.getContext("2d", { willReadFrequently: true });
      x.imageSmoothingQuality = "high";
      x.drawImage(im, ax, ay, aw, ah, 0, 0, c.width, c.height);
      const d = x.getImageData(0, 0, c.width, c.height),
        p = d.data,
        W = c.width,
        H = c.height,
        avg = (x0, y0, x1, y1) => {
          const a = [0, 0, 0];
          let n = 0;
          for (let y = y0; y < y1; y++)
            for (let q = x0; q < x1; q++) {
              const j = (y * W + q) * 4;
              a[0] += p[j];
              a[1] += p[j + 1];
              a[2] += p[j + 2];
              n++;
            }
          return a.map((v) => v / n);
        };
      const m = Math.max(2, Math.round(W * 0.02)),
        cs = [
          avg(0, 0, m, m),
          avg(W - m, 0, W, m),
          avg(0, H - m, m, H),
          avg(W - m, H - m, W, H),
        ],
        bg = [0, 1, 2].map(
          (q) => (cs[0][q] + cs[1][q] + cs[2][q] + cs[3][q]) / 4,
        ),
        bl = avg(
          Math.round(W * 0.4),
          Math.round(H * 0.4),
          Math.round(W * 0.6),
          Math.round(H * 0.6),
        ),
        v = [0, 1, 2].map((q) => bl[q] - bg[q]),
        len = v[0] * v[0] + v[1] * v[1] + v[2] * v[2];
      if (len < 60) return;
      for (let j = 0; j < p.length; j += 4) {
        const f =
            ((p[j] - bg[0]) * v[0] +
              (p[j + 1] - bg[1]) * v[1] +
              (p[j + 2] - bg[2]) * v[2]) /
            len,
          a = Math.max(0, Math.min(1, (f - 0.3) / 0.5));
        p[j] = p[j + 1] = p[j + 2] = 0;
        p[j + 3] = Math.round(255 * NOTE_SEL * a);
      }
      x.putImageData(d, 0, 0);
      c.toBlob((b) => {
        if (!b) return;
        const e = $("nBtn" + i);
        e.style.setProperty("--selart", "url(" + URL.createObjectURL(b) + ")");
        e.classList.add("shaped");
        c.width = c.height = 0;
      }, "image/png");
    } catch (e) {
      console.warn("note highlight failed", e);
    }
  });
});
const labelOf = (k) => {
  const s = t(k);
  return k === "t_portfolio" ? s.toUpperCase() : s;
};
function applyLang() {
  document.documentElement.lang = LANG;
  document.querySelectorAll(".window").forEach((w) => {
    const x = w.querySelector(".wintitle");
    if (x) x.textContent = t("t_" + w.id).replace("\n", " ");
  });
  iconEls.forEach((o) => {
    const s = labelOf(o.key);
    o.d.textContent = s;
    o.b.title = s.replace("\n", " ");
  });
  mIconEls.forEach((o) => {
    const s = labelOf(o.key);
    o.d.textContent = mLabel(o.key, s);
    o.b.title = s.replace("\n", " ");
  });
  $("lTitle").textContent = t("langs");
  $("langBtn").title = t("langs");
  $("mLang").title = t("langs");
  document
    .querySelectorAll("[data-lang]")
    .forEach((b) => b.classList.toggle("sel", b.dataset.lang === LANG));
  renderNotes();
  if (current && folders.hasOwnProperty(current)) renderFolder(current);
  const pm = document.querySelector(".pdf-msg");
  if (pm) pm.textContent = t("pdf_none");
  if (current === "book") openBook(curBookKey);
  if (isMob()) fitMobile();
}
document.querySelectorAll("[data-lang]").forEach((b) =>
  b.addEventListener("click", (e) => {
    e.stopPropagation();
    LANG = b.dataset.lang;
    applyLang();
    $("langMenu").classList.remove("active");
  }),
);
$("langBtn").addEventListener("click", (e) => {
  e.stopPropagation();
  $("langMenu").classList.toggle("active");
});
$("mLang").addEventListener("click", (e) => {
  e.stopPropagation();
  $("langMenu").classList.toggle("active");
});
document.addEventListener("click", (e) => {
  if (!e.target.closest("#langMenu")) $("langMenu").classList.remove("active");
});
let portfolioDone = false;
async function pageList() {
  const md = await manDir("pages");
  if (md)
    return md.list
      .filter((e) => !e.video && /\.(png|jpe?g|webp)$/i.test(e.name))
      .sort((a, b) => {
        const x = a.name.toLowerCase(),
          y = b.name.toLowerCase();
        return x < y ? -1 : x > y ? 1 : 0;
      })
      .map((e) => manItem(md.dir, e, md.avif));
  try {
    const host = location.hostname;
    if (host.endsWith(".github.io")) {
      const owner = host.split(".")[0];
      const repo = location.pathname.split("/")[1] || owner + ".github.io";
      const r = await fetch(
        "https://api.github.com/repos/" +
          owner +
          "/" +
          repo +
          "/contents/pages",
      );
      if (r.ok) {
        const files = (await r.json()).filter(
          (x) => x.type === "file" && /\.(png|jpe?g|webp)$/i.test(x.name),
        );
        files.sort((a, b) => {
          const x = a.name.toLowerCase(),
            y = b.name.toLowerCase();
          return x < y ? -1 : x > y ? 1 : 0;
        });
        if (files.length)
          return files.map((x) => "pages/" + encodeURIComponent(x.name));
      }
    }
  } catch (e) {
    console.warn("pages listing failed", e);
  }
  const out = [];
  for (let i = 1; i <= 300; i++) {
    const n = String(i).padStart(2, "0");
    let url = null;
    for (const ext of ["png", "jpg"]) {
      const u = "pages/" + n + "." + ext;
      if (await probe(u)) {
        url = u;
        break;
      }
    }
    if (!url) break;
    out.push(url);
  }
  return out;
}
async function renderPortfolio() {
  if (portfolioDone) return;
  const box = $("pdfView");
  box.replaceChildren();
  const list = await pageList();
  list.forEach((x, i) => {
    const im = new Image();
    if (x.w) manPage(im, x, box);
    else im.src = x.url || x;
    im.alt = "Page " + (i + 1);
    box.append(im);
  });
  if (!list.length)
    box.innerHTML = '<div class="pdf-msg">' + t("pdf_none") + "</div>";
  portfolioDone = list.length > 0;
}
if (window.ResizeObserver)
  new ResizeObserver(() => {
    const v = $("pdfView"),
      w = v.clientWidth && pdfW(v);
    if (w)
      v.querySelectorAll("img").forEach((im) => {
        if (im._sz < 1e9) setSizes(im, w);
      });
  }).observe($("pdfView"));
let bookItems = [],
  bookNeed = 0,
  bookMeta = {},
  bookPages = [],
  bookOrig = {},
  state = 0,
  pageRatio = 0,
  pagesReady = Promise.resolve(),
  spreadReady = Promise.resolve(),
  pagesPending = false,
  loadToken = 0,
  busy = false,
  flipRaf = 0,
  flipTimer = 0;
const IMG_RE = /\.(png|jpe?g|webp|gif|avif)$/i;
const VID_RE = /\.(mp4|m4v|mov|webm|ogv)$/i;
const MEDIA_RE = /\.(png|jpe?g|webp|gif|avif|mp4|m4v|mov|webm|ogv)$/i;
let fmt = null;
const pad = (n, w) => String(n).padStart(w, "0");
async function findPage(dir, i, broad) {
  if (fmt) {
    const u = dir + "/" + pad(i, fmt.w) + "." + fmt.ext;
    if (await probe(u)) return u;
    if (!broad) return null;
  }
  const widths = broad ? [2, 1, 3] : [2];
  const exts = broad ? AEXT : ["png", "jpg", "jpeg", "webp"];
  const cand = [];
  widths.forEach((w) =>
    exts.forEach((ext) =>
      cand.push({ w, ext, u: dir + "/" + pad(i, w) + "." + ext }),
    ),
  );
  const res = await Promise.all(cand.map((c) => probe(c.u)));
  const k = res.indexOf(true);
  if (k < 0) return null;
  fmt = { w: cand[k].w, ext: cand[k].ext };
  return cand[k].u;
}
async function listViaGithub(dir, word, media) {
  try {
    const host = location.hostname;
    if (!host.endsWith(".github.io")) return [];
    const owner = host.split(".")[0];
    const repo = location.pathname.split("/")[1] || owner + ".github.io";
    const api =
      "https://api.github.com/repos/" + owner + "/" + repo + "/contents/";
    let r = await fetch(api + encodeURIComponent(dir));
    let name = dir;
    if (!r.ok) {
      const root = await fetch(api);
      if (!root.ok) return [];
      const items = await root.json();
      const hit = items.find(
        (x) => x.type === "dir" && x.name.toLowerCase().includes(word),
      );
      if (!hit) return [];
      name = hit.name;
      r = await fetch(api + encodeURIComponent(name));
      if (!r.ok) return [];
    }
    const re = media ? MEDIA_RE : IMG_RE;
    const files = (await r.json()).filter(
      (x) => x.type === "file" && re.test(x.name),
    );
    files.sort((a, b) =>
      a.name.localeCompare(b.name, undefined, {
        numeric: true,
        sensitivity: "base",
      }),
    );
    return files.map((x) => name + "/" + encodeURIComponent(x.name));
  } catch (e) {
    console.warn("github listing failed", e);
    return [];
  }
}
async function seqFiles(dir) {
  let f = null;
  const out = [];
  const find = async (i) => {
    if (f) {
      const u = dir + "/" + pad(i, f.w) + "." + f.ext;
      return (await probe(u)) ? u : null;
    }
    const c = [];
    [2, 1, 3].forEach((w) =>
      AEXT.forEach((ext) =>
        c.push({ w, ext, u: dir + "/" + pad(i, w) + "." + ext }),
      ),
    );
    const r = await Promise.all(c.map((x) => probe(x.u)));
    const k = r.indexOf(true);
    if (k < 0) return null;
    if (!f) f = { w: c[k].w, ext: c[k].ext };
    return c[k].u;
  };
  const first = await find(1);
  if (!first) return out;
  out.push(first);
  for (let i = 2; i <= 400; i += 8) {
    const res = await Promise.all([...Array(8).keys()].map((k) => find(i + k)));
    let stop = false;
    for (const u of res) {
      if (!u) {
        stop = true;
        break;
      }
      out.push(u);
    }
    if (stop) break;
  }
  return out;
}
const repoCache = {};
function repoImages(id) {
  if (!repoCache[id])
    repoCache[id] = (async () => {
      const cfg = FOLDER_DIRS[id];
      if (!cfg) return [];
      const md = await manDir(cfg.dir, cfg.word);
      if (md) {
        const out = md.list
            .filter((e) => MEDIA_RE.test(e.name))
            .map((e) => manItem(md.dir, e, md.avif, true)),
          seen = new Set(md.list.map((e) => md.dir + "/" + e.name));
        Object.keys(YOUTUBE).forEach((k) => {
          if (k.startsWith(md.dir + "/") && !seen.has(k))
            out.push({ url: k, name: k, video: true });
        });
        out.forEach((x) => {
          if (!x.video && ytFor(x.url)) x.video = true;
        });
        return out;
      }
      let list = await listViaGithub(cfg.dir, cfg.word, true);
      if (!list.length) list = await seqFiles(cfg.dir);
      // Without the manifest an empty list may be a network failure: the next
      // opening of the folder asks again.
      if (!list.length) setTimeout(() => delete repoCache[id]);
      const pfx = cfg.dir + "/",
        seen = new Set(
          list.map((u) => {
            try {
              return decodeURIComponent(u);
            } catch (e) {
              return u;
            }
          }),
        );
      Object.keys(YOUTUBE).forEach((k) => {
        if (k.startsWith(pfx) && !seen.has(k)) list.push(k);
      });
      return list.map((u) => {
        const pic = THUMB_RE.test(u),
          vid = VID_RE.test(u) || !!ytFor(u);
        return {
          url: u,
          name: u,
          video: vid,
          thumb: pic ? THUMBS_DIR + u : null,
          full: pic ? webOf(u) : null,
        };
      });
    })();
  return repoCache[id];
}
async function loadBookFrom(dir, first, hint) {
  const md = await manDir(dir);
  if (md) return manBook(md, first, hint);
  let list = [];
  fmt = null;
  let start = first;
  if (start === "auto") {
    start = null;
    const found = await Promise.all(
      [0, 1, 2, 3, 4, 5].map((i) => findPage(dir, i, false)),
    );
    const k = found.findIndex((u) => u);
    if (k >= 0) start = k;
    else {
      for (let i = 0; i <= 6 && start === null; i++) {
        if (await findPage(dir, i, true)) start = i;
      }
    }
    fmt = null;
  }
  if (start !== null) {
    let i = start;
    while (i <= 400) {
      const idx = [...Array(8).keys()].map((k) => i + k);
      const urls = await Promise.all(
        idx.map((n) => findPage(dir, n, list.length === 0)),
      );
      let stop = false;
      for (const u of urls) {
        if (!u) {
          stop = true;
          break;
        }
        list.push(u);
      }
      if (stop) break;
      i += 8;
    }
  }
  if (!list.length && hint) list = await listViaGithub(dir, hint);
  return list;
}
const pageCache = {};
async function loadBook(token) {
  const ck = CUR.dir + "|" + (CUR.alt ? CUR.alt.dir : "");
  const hit = pageCache[ck];
  if (hit) {
    if (token === loadToken) {
      pageRatio = hit.ratio;
      if (hit.items) {
        // Manifest book: pick the page copies again for this screen.
        bookItems = hit.items;
        bookPick();
      } else {
        bookOrig = hit.orig;
        bookPages = hit.pages;
      }
    }
    return;
  }
  let ratio = 0;
  let list = await loadBookFrom(CUR.dir, CUR.first, CUR.hintName);
  if (!list.length && CUR.alt && token === loadToken)
    list = await loadBookFrom(CUR.alt.dir, CUR.alt.first, null);
  if (token !== loadToken) return;
  if (list.length && list[0].url) {
    bookItems = list;
    pageRatio = list[0].w ? list[0].h / list[0].w : 0;
    bookPick();
    if (!pageRatio && bookPages.length) {
      const im = await loadImg(bookPages[0]);
      if (im && token === loadToken)
        pageRatio = im.naturalHeight / im.naturalWidth;
    }
    if (token === loadToken && pageRatio)
      pageCache[ck] = { items: list, ratio: pageRatio };
    return;
  }
  bookOrig = {};
  let pages = list;
  if (list.length && (await probe(webOf(list[0])))) {
    pages = list.map((u) => {
      const w = webOf(u);
      bookOrig[w] = u;
      return w;
    });
  }
  if (token !== loadToken) return;
  bookPages = pages;
  if (pages.length) {
    await new Promise((r) => {
      const im = new Image();
      im.onload = () => {
        ratio = im.naturalHeight / im.naturalWidth;
        r();
      };
      im.onerror = r;
      im.src = pages[0];
    });
    if (token !== loadToken) return;
    pageRatio = ratio;
    pageCache[ck] = { pages, orig: bookOrig, ratio };
  }
}
function bookKinds(W, H) {
  const G = CUR.geo,
    K = {},
    p = PANEL_BOX
      ? parseFloat(getComputedStyle($("bookPanel")).paddingTop) || 0
      : 0,
    f = $("coverFront");
  [
    ["front", "coverFront"],
    ["back", "coverBack"],
  ].forEach(([k, id]) => {
    const c = $(id).naturalWidth ? $(id) : f;
    if (c.naturalWidth) {
      const h = G.backingH * H,
        w = (h * c.naturalWidth) / c.naturalHeight;
      K[k] = {
        l: G.cx * W - w / 2,
        t: G.cy * H - h / 2,
        r: G.cx * W + w / 2,
        b: G.cy * H + h / 2,
        p,
      };
    }
  });
  if (G.bg)
    K.mid = {
      l: G.bg[0] * W,
      t: G.bg[1] * H,
      r: G.bg[2] * W,
      b: G.bg[3] * H,
      p: 0,
    };
  return K;
}
function layoutBookBox() {
  const b = $("book"),
    st = b.style;
  st.left = st.top = st.width = st.height = "";
  if (current !== "book") return;
  const B = b.getBoundingClientRect(),
    W = B.width,
    H = B.height;
  if (!W || !H) return;
  const V = viewSize(),
    K = bookKinds(W, H),
    x = $("book").querySelector(".winclose"),
    xw = x.offsetWidth,
    my = x.offsetHeight + XGAP * xw + Math.max(4, 0.12 * xw),
    P0 = $("pstage").clientWidth,
    e = ARROW_EDGE * P0,
    A = boxDone["assets/arrow-right.png"],
    aw = A ? (arrowIW(A, P0) * (A.x1 - A.x0)) / A.w : 0;
  let Smax = Infinity;
  [K.front, K.mid].forEach((k) => {
    if (!k) return;
    const w =
      k === K.mid && isMob() ? CUR.geo.pageMaxW * W : k.r - k.l + 2 * k.p;
    Smax = Math.min(
      Smax,
      (V.H - 2 * my - 2 * k.p) / (k.b - k.t),
      (isMob() ? V.W - (2 * my) / 3 : V.W - 4 * e - 2 * aw) / w,
      (V.W - 2 * Math.max(4, 0.12 * xw)) / (k.r - k.l + 2 * k.p),
    );
  });
  const S = isFinite(Smax) ? Math.max(1, 1 + BOOK_FILL * (Smax - 1)) : 1,
    r =
      K[
        state === 0
          ? "front"
          : state === lastState() && bookPages.length
            ? "back"
            : "mid"
      ] || K.mid;
  if (!r) return;
  const P = b.offsetParent.getBoundingClientRect(),
    L = V.W / 2 - ((r.l + r.r) / 2) * S,
    T = V.H / 2 - ((r.t + r.b) / 2) * S;
  st.left = L - P.left + "px";
  st.top = T - P.top + "px";
  st.width = W * S + "px";
  st.height = H * S + "px";
  const c = $("bookCount").style,
    bot = V.H / 2 + ((r.b - r.t) * S) / 2 + r.p,
    ch = 1.3 * (parseFloat(getComputedStyle($("bookCount")).fontSize) || 0);
  c.bottom = "auto";
  c.top = bot + Math.max(0, (Math.min(my, V.H - bot) - ch) / 2) - T + "px";
}
function setBookH() {
  layoutBookBox();
  const s = $("bookStage");
  const W = s.clientWidth,
    H = s.clientHeight;
  if (!W || !H) return;
  const G = CUR.geo;
  let ph = G.pageH * H;
  if (pageRatio) ph = Math.min(ph, G.pageMaxW * W * pageRatio);
  s.style.setProperty("--ph", ph + "px");
  s.style.setProperty("--ch", G.backingH * H + "px");
  s.style.setProperty("--px", G.px * 100 + "%");
  s.style.setProperty("--py", G.py * 100 + "%");
  s.style.setProperty("--bx", G.cx * 100 + "%");
  s.style.setProperty("--by", G.cy * 100 + "%");
  s.style.setProperty("--hx", (G.cx + TAPHINT.dx) * 100 + "%");
  s.style.setProperty("--hy", (G.cy + TAPHINT.dy) * 100 + "%");
  s.style.setProperty("--hw", TAPHINT.w * W + "px");
  layoutBookArrows();
}
async function layoutBookArrows() {
  const s = $("bookStage"),
    W = s.clientWidth,
    H = s.clientHeight,
    P = $("pstage").clientWidth;
  if (!W || !H || !P) return;
  const gw = await sizeArrows($("bookArrL"), $("bookArrR"), P);
  if (!gw) return;
  const b = $("book").getBoundingClientRect(),
    r = s.getBoundingClientRect(),
    S = $("stage").getBoundingClientRect(),
    V = viewSize(),
    G = CUR.geo,
    e = ARROW_EDGE * P,
    cx = V.W / 2,
    half =
      Math.max(G.pageMaxW * W, G.bg ? (G.bg[2] - G.bg[0]) * b.width : 0) / 2;
  const lx = Math.max(e, Math.min(S.left + e, cx - half - e - gw)),
    rx = Math.min(V.W - e - gw, Math.max(S.right - e - gw, cx + half + e)),
    L = $("bookArrL").style,
    R = $("bookArrR").style;
  L.left = lx - b.left + "px";
  R.left = rx - b.left + "px";
  R.right = "auto";
  L.top = R.top = V.H / 2 - b.top + "px";
}
function layoutBookPanel() {
  const w = $("bookPanel"),
    c = [$("coverFront"), $("coverBack")].find((e) =>
      e.classList.contains("show"),
    );
  w.classList.toggle(
    "show",
    !!(
      current === "book" &&
      PANEL_BOX &&
      c &&
      c.naturalWidth &&
      $("bookPanelImg").getAttribute("src")
    ),
  );
  if (!w.classList.contains("show")) return;
  const r = w.getBoundingClientRect(),
    C = c.getBoundingClientRect(),
    p = parseFloat(getComputedStyle(w).paddingTop) || 0;
  fitCard(
    $("bookPanelImg"),
    PANEL_BOX,
    C.left - r.left - p,
    C.top - r.top - p,
    C.width + 2 * p,
    C.height + 2 * p,
  );
}
function bookRect() {
  const c = [$("coverFront"), $("coverBack")].find((e) =>
    e.classList.contains("show"),
  );
  if (c) {
    if (!c.naturalWidth) return null;
    const C = c.getBoundingClientRect(),
      p = $("bookPanel").classList.contains("show")
        ? parseFloat(getComputedStyle($("bookPanel")).paddingTop) || 0
        : 0;
    return {
      left: C.left - p,
      top: C.top - p,
      right: C.right + p,
      bottom: C.bottom + p,
    };
  }
  const g = $("bgPages"),
    b = g.classList.contains("show") ? boxDone[g.getAttribute("src")] : null;
  if (b && !b.guess) {
    const r = g.getBoundingClientRect();
    return {
      left: r.left + (b.x0 / b.w) * r.width,
      top: r.top + (b.y0 / b.h) * r.height,
      right: r.left + (b.x1 / b.w) * r.width,
      bottom: r.top + (b.y1 / b.h) * r.height,
    };
  }
  const im = $("bookImg");
  if (!im.classList.contains("show") || !im.naturalWidth) return null;
  if (g.classList.contains("show") && g.getAttribute("src"))
    opaqueBox(g.getAttribute("src")).then(() => {
      if (current === "book") layoutClose();
    });
  return im.getBoundingClientRect();
}
["coverFront", "coverBack"].forEach((id) =>
  $(id).addEventListener("load", () => {
    layoutBookPanel();
    layoutClose();
  }),
);
$("bookImg").addEventListener("load", () => layoutClose());
function lastState() {
  return bookPages.length + 1;
}
function preloadNeighbours() {
  [state, state + 1, state - 2].forEach((i) => {
    if (i >= 0 && i < bookPages.length) loadImg(bookPages[i]);
  });
}
function renderBook() {
  setBookH();
  const front = state === 0,
    back = state === lastState() && bookPages.length > 0,
    mid = !front && !back;
  const on = (el, f) => el.classList.toggle("show", f && el.dataset.ok === "1");
  on($("bgCover"), front);
  on($("bgPages"), mid);
  on($("bgBack"), back);
  on($("spineShadow"), mid);
  on($("tapHint"), front);
  $("coverFront").classList.toggle(
    "show",
    front && $("coverFront").dataset.ok === "1",
  );
  $("coverBack").classList.toggle(
    "show",
    back && $("coverBack").dataset.ok === "1",
  );
  $("bookImg").classList.toggle("show", mid);
  $("bookPrev").classList.toggle("show", !front);
  $("bookNext").classList.toggle("show", mid);
  $("bookArrL").classList.toggle("show", !front);
  $("bookArrR").classList.toggle(
    "show",
    !back && (bookPages.length > 0 || pagesPending),
  );
  if (mid) {
    bookSrc(bookPages[state - 1]);
    let msg = state + " / " + bookPages.length;
    if (DEBUG && $("bgPages").dataset.ok !== "1")
      msg += "  (no pages backing found)";
    $("bookCount").textContent = msg;
  } else $("bookCount").textContent = "";
  if (front && bookPages.length) loadImg(bookPages[0]);
  if (mid) preloadNeighbours();
  layoutBookPanel();
  layoutClose();
}
$("bookImg").addEventListener("error", () => {
  const cur = bookPages[state - 1],
    o = cur && bookOrig[cur];
  if (o && $("bookImg").getAttribute("src") === cur) {
    bookPages[state - 1] = o;
    $("bookImg").src = o;
  }
});
function clearFlip() {
  cancelAnimationFrame(flipRaf);
  clearTimeout(flipTimer);
  busy = false;
  document.querySelectorAll(".flipcanvas").forEach((e) => e.remove());
}
const imgCache = {};
function loadImg(u) {
  return (
    imgCache[u] ||
    (imgCache[u] = new Promise((r) => {
      const done = (im) => {
        (im.decode ? im.decode() : Promise.resolve())
          .catch(() => {})
          .then(() => r(im));
      };
      const im = new Image();
      im.onload = () => done(im);
      im.onerror = () => {
        const o = bookOrig[u];
        if (!o) {
          r(null);
          return;
        }
        loadImg(o).then(r);
      };
      im.src = u;
    }).then((im) => {
      // A failed load is not remembered: the next turn to this page tries again.
      if (!im) delete imgCache[u];
      return im;
    }))
  );
}
function flip(oi, ni, dir) {
  const s = $("bookStage"),
    G = CUR.geo;
  const h = parseFloat(getComputedStyle($("bookImg")).height);
  if (!h) return false;
  const w = (h * ni.naturalWidth) / ni.naturalHeight;
  const hw = w / 2,
    d = dir > 0 ? 1 : -1,
    fwd = d > 0,
    N = FLIP_STRIPS,
    sw = hw / N;
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  const cv = document.createElement("canvas");
  cv.className = "flipcanvas";
  cv.width = Math.round(w * dpr);
  cv.height = Math.round(h * dpr);
  cv.style.left = G.px * 100 + "%";
  cv.style.top = G.py * 100 + "%";
  cv.style.width = w + "px";
  cv.style.height = h + "px";
  const ctx = cv.getContext("2d");
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";
  s.append(cv);
  const seg = (img, srcL, srcW, dstL, dstW, dy, dh) => {
    const k = img.naturalWidth / w;
    ctx.drawImage(
      img,
      srcL * k,
      0,
      srcW * k,
      img.naturalHeight,
      dstL,
      dy,
      dstW,
      dh,
    );
  };
  const ease = (p) => (p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2);
  const phi = new Float32Array(N),
    uu = new Float32Array(N + 1);
  const frame = (p) => {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);
    ctx.drawImage(ni, 0, 0, w, h);
    if (p >= 1) return;
    ctx.save();
    ctx.beginPath();
    ctx.rect(fwd ? 0 : hw, 0, hw, h);
    ctx.clip();
    ctx.drawImage(oi, 0, 0, w, h);
    ctx.restore();
    const A = 180 * ease(p),
      amp = Math.sin(Math.PI * p);
    uu[0] = 0;
    for (let k = 0; k < N; k++) {
      const xx = k / (N - 1);
      const a = Math.min(180, Math.max(0, A + amp * FLIP_SOFT * xx));
      phi[k] = a;
      uu[k + 1] = uu[k] + sw * Math.cos((a * Math.PI) / 180);
    }
    const edge = hw + d * uu[N],
      sinA = Math.sin((A * Math.PI) / 180);
    const dirS = A < 90 ? d : -d,
      sa = 0.24 * sinA,
      sd = w * 0.13;
    if (sa > 0.004) {
      const gx = dirS > 0 ? edge : edge - sd;
      const g = ctx.createLinearGradient(edge, 0, edge + dirS * sd, 0);
      g.addColorStop(0, "rgba(30,18,8," + sa.toFixed(3) + ")");
      g.addColorStop(1, "rgba(30,18,8,0)");
      ctx.fillStyle = g;
      ctx.fillRect(gx, 0, sd, h);
    }
    const lift = h * 0.02 * sinA,
      dy = -lift,
      dh = h + 2 * lift;
    for (let k = 0; k < N; k++) {
      const xa = hw + d * uu[k],
        xb = hw + d * uu[k + 1];
      const left = Math.min(xa, xb),
        dw = Math.abs(xb - xa) + 1.3;
      if (phi[k] < 90)
        seg(oi, fwd ? hw + k * sw : hw - (k + 1) * sw, sw, left, dw, dy, dh);
      else seg(ni, fwd ? hw - (k + 1) * sw : hw + k * sw, sw, left, dw, dy, dh);
    }
    const xl = Math.min(hw, edge),
      xr = Math.max(hw, edge);
    if (xr - xl > 1) {
      const g2 = ctx.createLinearGradient(hw, 0, edge, 0);
      g2.addColorStop(0, "rgba(30,18,8," + (0.1 * sinA).toFixed(3) + ")");
      g2.addColorStop(1, "rgba(30,18,8," + (0.3 * sinA).toFixed(3) + ")");
      ctx.fillStyle = g2;
      ctx.fillRect(xl, dy, xr - xl, dh);
    }
  };
  frame(0);
  const t0 = performance.now();
  const tick = (now) => {
    const p = Math.min(1, (now - t0) / FLIP_MS);
    frame(p);
    if (p < 1) {
      flipRaf = requestAnimationFrame(tick);
      return;
    }
    cv.style.transition = "opacity .16s linear";
    requestAnimationFrame(() => {
      cv.style.opacity = "0";
    });
    flipTimer = setTimeout(() => {
      cv.remove();
      busy = false;
    }, 190);
  };
  flipRaf = requestAnimationFrame(tick);
  return true;
}
function fade() {
  const s = $("bookStage");
  s.classList.remove("fade");
  void s.offsetWidth;
  s.classList.add("fade");
}
async function bookStep(d) {
  if (busy) return;
  if (state === 0 && d > 0) {
    enterBook();
    return;
  }
  const n = state + d;
  if (n < 0 || n > lastState()) return;
  const isMid = (k) => k >= 1 && k <= bookPages.length;
  if (isMid(state) && isMid(n)) {
    busy = true;
    const token = loadToken;
    const [oi, ni] = await Promise.all([
      loadImg(bookPages[state - 1]),
      loadImg(bookPages[n - 1]),
    ]);
    // While the pages loaded, the book may have been closed or another book
    // opened (openBook raises loadToken and resets busy itself).
    if (token !== loadToken) return;
    if (current !== "book") {
      busy = false;
      return;
    }
    state = n;
    renderBook();
    if (!oi || !ni || !flip(oi, ni, d)) busy = false;
  } else {
    state = n;
    renderBook();
    fade();
  }
}
const imgReady = (im) =>
  im.dataset.ok === "1" && im.getAttribute("src")
    ? im.decode
      ? im.decode().catch(() => {})
      : new Promise((r) => {
          if (im.complete) r();
          else {
            im.addEventListener("load", r, { once: true });
            im.addEventListener("error", r, { once: true });
          }
        })
    : Promise.resolve();
async function openBook(key) {
  clearFlip();
  key = BOOKS[key] ? key : "monkey";
  curBookKey = key;
  CUR = getBook(key);
  $("book").classList.toggle("monkeybook", key !== "fish");
  state = 0;
  bookPages = [];
  bookOrig = {};
  bookItems = [];
  bookNeed = 0;
  bookMeta = {};
  pageRatio = 0;
  pagesPending = true;
  const token = ++loadToken;
  [
    ...BOOKIMGS,
    "bookImg",
    "bookPanel",
    "bookArrL",
    "bookArrR",
    "bookPrev",
    "bookNext",
  ].forEach((id) => $(id).classList.remove("show"));
  BOOKIMGS.forEach((id) => {
    $(id).dataset.ok = "";
  });
  $("bookImg").removeAttribute("src");
  $("bookStage").classList.remove("fade");
  layoutClose();
  $("bookCount").textContent = t("book_load");
  const hn = CUR.hintName,
    cl = !!CUR.clean,
    set = (id, list, name, mk, c) => setFirst($(id), list, name, mk, c, token);
  let go;
  const gate = new Promise((r) => {
    go = r;
  });
  pagesReady = gate.then(() => loadBook(token));
  spreadReady = gate
    .then(() =>
      Promise.all([
        set("bgPages", CUR.bgPages, "backing: pages", hn && "bgPages", cl),
        set("bgBack", CUR.bgBack, "backing: back", hn && "bgBack", cl),
        set("spineShadow", CUR.spine, "spine shadow", hn && "spine", false),
        set("coverBack", CUR.coverBack, "back cover", hn && "coverBack", false),
      ]),
    )
    .then(() => {
      if (token !== loadToken) return;
      const g = $("bgPages"),
        u = g.getAttribute("src");
      return Promise.all([
        g.dataset.ok === "1" && u ? opaqueBox(u) : null,
        imgReady(g),
        imgReady($("spineShadow")),
      ]);
    });
  await Promise.all([
    set("bgCover", CUR.bgCover, "backing: cover", hn && "bgCover", cl),
    set("coverFront", CUR.coverFront, "front cover", hn && "coverFront", false),
    set("tapHint", variants("tap-hint"), "tap hint", "tap", false),
  ]);
  if (token !== loadToken || current !== "book") return;
  await Promise.all([
    imgReady($("coverFront")),
    imgReady($("bgCover")),
    opaqueBox("assets/arrow-right.png"),
  ]);
  if (token !== loadToken || current !== "book") return;
  go();
  renderBook();
  fade();
  $("bookCount").textContent = t("book_load");
  await pagesReady;
  if (token !== loadToken || current !== "book") return;
  pagesPending = false;
  if (state === 0) {
    renderBook();
    if (!bookPages.length)
      $("bookCount").textContent = t("book_none") + CUR.dir + "/";
  }
}
async function enterBook() {
  const token = loadToken,
    ok = () => token === loadToken && current === "book" && state === 0;
  await Promise.all([pagesReady, spreadReady]);
  if (!ok()) return;
  if (!bookPages.length) {
    $("bookCount").textContent = t("book_none") + CUR.dir + "/";
    return;
  }
  await loadImg(bookPages[0]);
  if (!ok()) return;
  state = 1;
  renderBook();
  fade();
}
$("coverFront").addEventListener("click", (e) => {
  e.stopPropagation();
  enterBook();
});
function pageHit(e) {
  const r = $("bookImg").getBoundingClientRect();
  return (
    e.clientX >= r.left &&
    e.clientX <= r.right &&
    e.clientY >= r.top &&
    e.clientY <= r.bottom
  );
}
$("bookPrev").addEventListener("click", (e) => {
  e.stopPropagation();
  e.currentTarget.blur();
  if (!pageHit(e)) {
    closeAll();
    return;
  }
  bookStep(-1);
});
$("bookNext").addEventListener("click", (e) => {
  e.stopPropagation();
  e.currentTarget.blur();
  if (!pageHit(e)) {
    closeAll();
    return;
  }
  bookStep(1);
});
$("bookArrL").addEventListener("click", (e) => {
  e.stopPropagation();
  e.currentTarget.blur();
  bookStep(-1);
});
$("bookArrR").addEventListener("click", (e) => {
  e.stopPropagation();
  e.currentTarget.blur();
  bookStep(1);
});
function clearYt() {
  $("lbFrame")
    .querySelectorAll(".lbyt")
    .forEach((e) => e.remove());
}
function hideLight() {
  clearYt();
  $("lightbox").classList.remove("active", "ready");
  $("tablet").classList.remove("lbopen");
}
function openWin(id, bk) {
  runLater();
  clearFlip();
  hideLight();
  document
    .querySelectorAll(".window")
    .forEach((w) => w.classList.remove("active"));
  $(id).classList.add("active");
  $("tablet").classList.add("inwin");
  layoutVeil();
  current = id;
  if (id === "book") openBook(bk);
  if (id === "notes") renderNotes();
  if (id === "portfolio") {
    renderPortfolio();
    layoutPortfolio();
  }
  if (folders.hasOwnProperty(id)) renderFolder(id);
  if (isMob()) layoutMWindow(id);
  layoutClose();
}
function closeAll() {
  clearFlip();
  document
    .querySelectorAll(".window")
    .forEach((w) => w.classList.remove("active"));
  $("tablet").classList.remove("inwin");
  hideLight();
  $("langMenu").classList.remove("active");
  current = null;
}
function noteRow(e, el) {
  const rows = String(el.dataset.rows || "")
    .split(",")
    .map(Number);
  if (rows.length < 3 || rows.some(isNaN)) return null;
  const r = el.getBoundingClientRect();
  if (!r.height) return null;
  const f = (e.clientY - r.top) / r.height;
  const gap = rows[1] - rows[0];
  if (f < rows[0] - gap / 2) return null;
  let best = 0;
  rows.forEach((y, i) => {
    if (Math.abs(f - y) < Math.abs(f - rows[best])) best = i;
  });
  return best;
}
document.querySelectorAll("[data-open]").forEach((b) =>
  b.addEventListener("click", (e) => {
    e.stopPropagation();
    $("langMenu").classList.remove("active");
    if (b.dataset.open === "notes" && b.dataset.rows) {
      const idx = noteRow(e, b);
      if (idx !== null) activeNote = idx;
    }
    openWin(b.dataset.open, b.dataset.book);
  }),
);
function panelRect(id) {
  const w = $(id);
  if (!w || id === "book") return null;
  if (isMob()) {
    const c = w.querySelector("canvas.mpanel");
    return c && c.width ? c.getBoundingClientRect() : null;
  }
  const r = $("pstage").getBoundingClientRect();
  if (id === "portfolio") {
    const E = PF_EXTRA * r.width;
    return {
      left: r.left + 0.13 * r.width - E,
      top: r.top + 0.134 * r.height - E,
      right: r.left + 0.87 * r.width + E,
      bottom: r.top + 0.844 * r.height + E,
    };
  }
  const b = boxDone[id === "notes" ? NOTES_ART_URL : FOLDER_ART_URL];
  if (!b || b.guess) return null;
  const k = Math.min(r.width / b.w, r.height / b.h),
    ox = r.left + (r.width - b.w * k) / 2,
    oy = r.top + (r.height - b.h * k) / 2;
  return {
    left: ox + b.x0 * k,
    top: oy + b.y0 * k,
    right: ox + b.x1 * k,
    bottom: oy + b.y1 * k,
  };
}
function placeClose(b, r) {
  if (!b || !r) return;
  const w = b.offsetWidth,
    h = b.offsetHeight;
  if (!w || !h) return;
  const P = b.parentNode.getBoundingClientRect(),
    V = viewSize(),
    g = XGAP * w,
    m = Math.max(4, 0.12 * w);
  const cx = Math.min(r.right + g + w / 2, V.W - m - w / 2),
    cy = Math.max(r.top - g - h / 2, m + h / 2);
  b.style.left = cx - P.left + "px";
  b.style.top = cy - P.top + "px";
}
function layoutClose() {
  if (!current) return;
  const w = $(current);
  if (!w || (w.classList.contains("fwin") && current !== "notes")) return;
  const b = w.querySelector(".winclose");
  if (current === "book") {
    const r = bookRect();
    b.style.visibility = r ? "" : "hidden";
    placeClose(b, r);
    return;
  }
  placeClose(b, panelRect(current));
}
function onPanel(e) {
  const r = panelRect(current);
  return (
    !!r &&
    e.clientX >= r.left &&
    e.clientX <= r.right &&
    e.clientY >= r.top &&
    e.clientY <= r.bottom
  );
}
document.addEventListener("click", (e) => {
  if (!current) return;
  if (
    e.target.closest("#langMenu") ||
    e.target.closest("#langBtn") ||
    e.target.closest("#mLang")
  )
    return;
  if (e.target.classList.contains("window") && onPanel(e)) return;
  if (
    e.target.classList.contains("window") ||
    e.target.classList.contains("bookstage") ||
    !e.target.closest(".window.active")
  )
    closeAll();
});
$("lightbox").addEventListener("click", (e) => {
  e.stopPropagation();
  if (e.target.closest(".arrow") || e.target.closest(".lbframe")) return;
  closeAll();
});
function sizeThumb(el, r) {
  if (!(r > 0)) r = 1.4;
  el.style.flex = r * 100 + " 1 calc(" + r + " * var(--galh))";
  el.style.maxWidth = "calc(" + r * GAL_STRETCH + " * var(--galh))";
}
const YT_SVG =
  '<svg viewBox="0 0 48 34" aria-hidden="true"><rect width="48" height="34" rx="8" fill="#c4302b"/><polygon points="19,10 19,24 32,17" fill="#fff"/></svg>';
async function renderFolder(id) {
  const c = $(id + "Content");
  if (!c) return;
  const token = (c._tok = (c._tok || 0) + 1);
  c.classList.add("gallery");
  const repo = await repoImages(id);
  if (c._tok !== token) return;
  const items = [...repo];
  if (c._io) c._io.disconnect();
  const io = (c._io = window.IntersectionObserver
    ? new IntersectionObserver(
        (es) =>
          es.forEach((e) => {
            if (e.isIntersecting) {
              io.unobserve(e.target);
              e.target._pic();
            }
          }),
        { root: c, rootMargin: "50% 0px" },
      )
    : null);
  c.replaceChildren();
  if (!items.length) {
    c.innerHTML =
      '<div class="empty">' +
      t(id === "video" ? "video_soon" : "empty") +
      "</div>";
    return;
  }
  const playable = items.filter((x) => !x.video || ytFor(x.url));
  items.forEach((item) => {
    let el;
    if (item.video) {
      const yt = ytFor(item.url);
      el = document.createElement("div");
      el.className = yt ? "gvid" : "gvid soon";
      sizeThumb(el, 1.78);
      if (yt) {
        const im = document.createElement("img");
        im.className = "gvid-th";
        im.alt = "";
        im.draggable = false;
        im.decoding = "async";
        im.src = "https://i.ytimg.com/vi/" + yt + "/hqdefault.jpg";
        const p = document.createElement("span");
        p.className = "play";
        p.innerHTML = YT_SVG;
        el.append(im, p);
        el.addEventListener("click", (e) => {
          e.stopPropagation();
          showLight(playable, playable.indexOf(item));
        });
      } else {
        const ic = document.createElement("span");
        ic.className = "yt-ico";
        ic.innerHTML = YT_SVG;
        const tx = document.createElement("span");
        tx.className = "gvid-txt";
        tx.textContent = t("video_soon");
        el.append(ic, tx);
        el.addEventListener("click", (e) => e.stopPropagation());
      }
    } else if (item.w) {
      el = manTile(item, io);
      el.addEventListener("click", (e) => {
        e.stopPropagation();
        showLight(playable, playable.indexOf(item));
      });
    } else {
      el = document.createElement("img");
      el.className = "gimg";
      sizeThumb(el, 1.4);
      el.alt = "";
      el.draggable = false;
      el.decoding = "async";
      el.addEventListener("load", () =>
        sizeThumb(el, el.naturalWidth / el.naturalHeight),
      );
      el.addEventListener("error", () => {
        if (item.thumb && !el.dataset.fb) {
          el.dataset.fb = "1";
          el.src = item.url;
        } else el.remove();
      });
      el.src = item.thumb || item.url;
      el.addEventListener("click", (e) => {
        e.stopPropagation();
        showLight(playable, playable.indexOf(item));
      });
    }
    c.append(el);
  });
}
let lightItems = [];
$("lightImg").addEventListener("load", layoutLight);
$("lightImg").addEventListener("error", () => {
  const it = lightItems[photoIndex],
    im = $("lightImg");
  if (it && it.full && im.dataset.fb !== "1") {
    im.dataset.fb = "1";
    im.src = it.url;
  }
});
function showItem() {
  const it = lightItems[photoIndex],
    im = $("lightImg");
  clearYt();
  const yt = it && it.video ? ytFor(it.url) : null;
  if (yt) {
    im.style.display = "none";
    im.removeAttribute("src");
    const f = document.createElement("iframe");
    f.className = "lbphoto lbyt";
    f.src =
      "https://www.youtube-nocookie.com/embed/" + yt + "?autoplay=1&rel=0";
    f.allow = "autoplay; encrypted-media; picture-in-picture; fullscreen";
    f.allowFullscreen = true;
    f.referrerPolicy = "strict-origin-when-cross-origin";
    $("lbFrame").append(f);
    layoutLight();
    requestAnimationFrame(layoutLight);
  } else {
    im.style.display = "block";
    im.dataset.fb = "";
    if (it.w) manLight(it);
    else {
      im.style.width = im.style.height = im.style.background = "";
      im.src = it.full || it.url;
    }
  }
}
function showLight(arr, i) {
  lightItems = arr;
  photoIndex = i;
  $("lightbox").classList.remove("ready");
  $("lightbox").classList.add("active");
  $("tablet").classList.add("lbopen");
  showItem();
}
function stepLight(d) {
  if (!lightItems.length) return;
  photoIndex = (photoIndex + d + lightItems.length) % lightItems.length;
  showItem();
}
$("lightPrev").onclick = (e) => {
  e.stopPropagation();
  stepLight(-1);
};
$("lightNext").onclick = (e) => {
  e.stopPropagation();
  stepLight(1);
};
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") {
    if ($("lightbox").classList.contains("active")) hideLight();
    else closeAll();
  }
  if ($("lightbox").classList.contains("active")) {
    if (e.key === "ArrowRight") stepLight(1);
    if (e.key === "ArrowLeft") stepLight(-1);
  } else if (current === "book") {
    if (e.key === "ArrowRight" && state < lastState()) bookStep(1);
    if (e.key === "ArrowLeft") bookStep(-1);
  }
});
const WA_URL = "https://wa.me/34603674427";
const MAIL_URL = "mailto:freidtsisart@gmail.com";
$("waBtn").onclick = (e) => {
  e.stopPropagation();
  window.open(WA_URL, "_blank", "noopener");
};
$("mWa").onclick = (e) => {
  e.stopPropagation();
  window.open(WA_URL, "_blank", "noopener");
};
$("instaBtn").onclick = (e) => {
  e.stopPropagation();
  window.open(INSTA_URL, "_blank", "noopener");
};
$("mInsta").onclick = (e) => {
  e.stopPropagation();
  window.open(INSTA_URL, "_blank", "noopener");
};
$("emailBtn").onclick = (e) => {
  e.stopPropagation();
  location.href = MAIL_URL;
};
$("mMail").onclick = (e) => {
  e.stopPropagation();
  location.href = MAIL_URL;
};
applyLang();
centerIcons();
buildMobileDesk();
