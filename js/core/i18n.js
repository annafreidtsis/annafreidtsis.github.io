// Words of the site in ru / en / es and switching the language.
// Made by the mechanical split of the old one-file script (step 4.1): the code is moved here as it was.
import { $ } from "./dom.js?v=2";
import { current } from "../ui/window.js?v=2";
import { folders, renderFolder } from "../ui/folder.js?v=2";
import { iconEls } from "../ui/desktop.js?v=2";
import { fitMobile, mIconEls, mLabel } from "../ui/phone-desk.js?v=2";
import { isMob } from "../layout/mode.js?v=2";
import { renderNotes } from "../ui/notes.js?v=2";
import { curBookKey, openBook } from "../ui/book.js?v=2";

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
export let LANG = "en";
export const t = (k) => (T[LANG] && T[LANG][k] !== undefined ? T[LANG][k] : T.en[k]);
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
export const N = () => NOTES_DEFAULT[LANG];
const labelOf = (k) => {
  const s = t(k);
  return k === "t_portfolio" ? s.toUpperCase() : s;
};
export function applyLang() {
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
