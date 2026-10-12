"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { AnimatePresence, motion, MotionConfig } from "motion/react";
import { ArrowUpRight, ArrowRight, ArrowDown, Plus, X, Heart, ShoppingBag, Search, SlidersHorizontal, MoveUpRight, ChevronLeft, ChevronRight, ZoomIn, ZoomOut, Upload, Check, Sparkles, Menu } from "lucide-react";
import { carpets as initialCarpets, type Carpet } from "@/lib/carpets";
import { categories, materials, localizeCarpet, normalizeSearch, type TranslationKey } from "@/lib/i18n";
import { LanguageProvider, LanguageSwitch, useLanguage } from "@/components/language-provider";

const ease = [0.22, 1, 0.36, 1] as const;
const reveal = { initial: { opacity: 0, y: 24 }, whileInView: { opacity: 1, y: 0 }, viewport: { once: true }, transition: { duration: 0.8, ease } };

function RugImage({ carpet, className = "" }: { carpet: Carpet; className?: string }) {
  const { locale, t } = useLanguage();
  const display = localizeCarpet(carpet, locale);
  const [failed, setFailed] = useState(false);
  useEffect(() => setFailed(false), [carpet.image]);
  return failed ? (
    <div className={`image-error ${className}`}><Sparkles size={26} /><span>{t("imageUnavailable")}</span><small>{display.name}</small></div>
  ) : (
    <img className={className} src={carpet.image} alt={`${t("fullView")} ${display.name} · ${display.region} · ${t("persianCarpet")}`} onError={() => setFailed(true)} draggable={false} />
  );
}

function Modal({ children, onClose, label, className = "" }: { children: React.ReactNode; onClose: () => void; label: string; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const closeRef = useRef(onClose);
  closeRef.current = onClose;
  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    ref.current?.focus();
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeRef.current();
      if (e.key === "Tab") {
        const items = ref.current?.querySelectorAll<HTMLElement>('button, a[href], input, select, textarea, [tabindex="0"]');
        if (!items?.length) return;
        const first = items[0], last = items[items.length - 1];
        if (e.shiftKey && (document.activeElement === first || document.activeElement === ref.current)) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    };
    document.addEventListener("keydown", key);
    return () => { document.body.style.overflow = overflow; document.removeEventListener("keydown", key); previous?.focus(); };
  }, []);
  return (
    <motion.div className="modal-backdrop" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose}>
      <motion.div ref={ref} tabIndex={-1} role="dialog" aria-modal="true" aria-label={label} className={`modal ${className}`} initial={{ opacity: 0, y: 35, scale: .97 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 20, scale: .98 }} transition={{ duration: .45, ease }} onClick={e => e.stopPropagation()}>
        {children}
      </motion.div>
    </motion.div>
  );
}

export default function Home() {
  return <LanguageProvider><Storefront /></LanguageProvider>;
}

function Storefront() {
  const { locale, t, value, number, currency } = useLanguage();
  const [collection, setCollection] = useState<Carpet[]>(initialCarpets);
  const [filter, setFilter] = useState("All carpets");
  const [query, setQuery] = useState("");
  const [searchOpen, setSearchOpen] = useState(false);
  const [sort, setSort] = useState("curated");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [adding, setAdding] = useState(false);
  const [saved, setSaved] = useState<string[]>([]);
  const [savedOnly, setSavedOnly] = useState(false);
  const [zoom, setZoom] = useState(false);
  const [inquiry, setInquiry] = useState(false);
  const [sent, setSent] = useState(false);
  const [mobileMenu, setMobileMenu] = useState(false);
  const [toast, setToast] = useState<TranslationKey | null>(null);
  const [upload, setUpload] = useState("");
  const [formError, setFormError] = useState<TranslationKey | null>(null);
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);

  useEffect(() => {
    try {
      const custom = JSON.parse(localStorage.getItem("toranj-carpets") || "[]");
      if (Array.isArray(custom)) setCollection([...initialCarpets, ...custom.filter((c: Carpet) => c.id && c.name && c.image && typeof c.price === "number")]);
      const favorites = JSON.parse(localStorage.getItem("toranj-saved") || "[]");
      if (Array.isArray(favorites)) setSaved(favorites.filter(x => typeof x === "string"));
    } catch { /* Keep the sample collection if browser storage is unavailable. */ }
  }, []);

  useEffect(() => {
    if (toast) { const timer = setTimeout(() => setToast(null), 4000); return () => clearTimeout(timer); }
  }, [toast]);

  const toggleSave = (id: string) => {
    const next = saved.includes(id) ? saved.filter(x => x !== id) : [...saved, id];
    setSaved(next);
    try { localStorage.setItem("toranj-saved", JSON.stringify(next)); } catch { setToast("savedVisit"); }
  };
  const open = (carpet: Carpet) => { setSelectedId(carpet.id); setZoom(false); setInquiry(false); setSent(false); };
  const close = () => setSelectedId(null);
  const startAdding = () => { setAdding(true); setFormError(null); };
  const selectedCarpet = collection.find(c => c.id === selectedId);
  const selected = selectedCarpet ? localizeCarpet(selectedCarpet, locale) : null;
  const visible = collection.filter(c => {
    const display = localizeCarpet(c, locale);
    const searchable = `${c.name} ${c.region} ${c.material} ${display.name} ${display.region} ${display.material}`;
    return (filter === "All carpets" || c.category === filter) && (!savedOnly || saved.includes(c.id)) && normalizeSearch(searchable).includes(normalizeSearch(query));
  }).sort((a, b) => sort === "low" ? a.price - b.price : sort === "high" ? b.price - a.price : 0);

  const readUpload = (file?: File) => {
    if (!file) return;
    setFormError(null);
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) { setFormError("invalidType"); return; }
    if (file.size > 3 * 1024 * 1024) { setFormError("tooLarge"); return; }
    const reader = new FileReader();
    reader.onload = () => setUpload(reader.result as string);
    reader.onerror = () => setFormError("readError");
    reader.readAsDataURL(file);
  };

  const addCarpet = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!upload) { setFormError("needPhoto"); return; }
    const data = new FormData(e.currentTarget);
    const carpet: Carpet = {
      id: crypto.randomUUID(), name: String(data.get("name")).trim(), region: String(data.get("region")).trim(),
      period: String(data.get("period")).trim() || "Contemporary", material: String(data.get("material")),
      dimensions: String(data.get("dimensions")).trim(), price: Number(data.get("price")),
      category: String(data.get("category")), story: String(data.get("story")).trim(), image: upload, custom: true,
    };
    if (!carpet.name || !carpet.region || !carpet.story || !carpet.dimensions || carpet.price <= 0) { setFormError("incomplete"); return; }
    const next = [...collection, carpet];
    try { localStorage.setItem("toranj-carpets", JSON.stringify(next.filter(c => c.custom))); }
    catch { setFormError("storageFull"); return; }
    setCollection(next); setAdding(false); setUpload(""); setFilter("All carpets"); setSavedOnly(false); setQuery(""); setToast("added");
    document.getElementById("collection")?.scrollIntoView({ behavior: "smooth" });
  };

  const saveInquiry = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!selected) return;
    const data = new FormData(e.currentTarget);
    try {
      const requests = JSON.parse(localStorage.getItem("toranj-inquiries") || "[]");
      localStorage.setItem("toranj-inquiries", JSON.stringify([...requests, { carpet: selected.id, name: data.get("name"), email: data.get("email"), date: new Date().toISOString() }]));
      setSent(true);
    } catch { setToast("inquiryError"); }
  };

  return <MotionConfig reducedMotion="user"><main lang={locale} dir={locale === "fa" ? "rtl" : "ltr"}>
    <div className="announcement"><span>{t("announcement")}</span><span>{t("delivery")} <ArrowUpRight size={12} /></span></div>
    <header className="header">
      <a href="#" className="wordmark" aria-label={t("home")} dir="ltr"><span className="brand-flower">✳</span> Carpoli<span className="brand-dot">.</span></a>
      <nav className={mobileMenu ? "navigation mobile-open" : "navigation"} aria-label={t("menu")}>
        <a className="nav-active" href="#collection" onClick={() => setMobileMenu(false)}>{t("collection")}</a>
        <a href="#heritage" onClick={() => setMobileMenu(false)}>{t("heritage")}</a>
        <a href="#journal" onClick={() => setMobileMenu(false)}>{t("journal")} <ArrowUpRight size={12} /></a>
      </nav>
      <div className="header-actions">
        <LanguageSwitch />
        <button aria-label={t("search")} onClick={() => { setSearchOpen(!searchOpen); document.getElementById("collection")?.scrollIntoView({ behavior: "smooth" }); }}><Search size={19} /></button>
        <button className={savedOnly ? "active-icon" : ""} aria-label={`${t("showSaved")} (${number(saved.length)})`} onClick={() => { setSavedOnly(!savedOnly); document.getElementById("collection")?.scrollIntoView({ behavior: "smooth" }); }}><Heart size={19} />{saved.length > 0 && <sup>{number(saved.length)}</sup>}</button>
        <button className="add-header" onClick={startAdding}><Plus size={16} /> {t("add")}</button>
        <button className="menu-toggle" aria-label={t("menu")} aria-expanded={mobileMenu} onClick={() => setMobileMenu(!mobileMenu)}><Menu size={21} /></button>
      </div>
    </header>

    <section className="hero">
      <div className="hero-copy">
        <motion.div {...reveal} className="eyebrow"><span />{t("edit")}</motion.div>
        <motion.h1 initial={{ opacity: 0, y: 25 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1, delay: .1, ease }}>{t("heroFirst")}<br />{t("heroSecond")} <em>{t("heroEm")}</em></motion.h1>
        <motion.p {...reveal} transition={{ duration: .8, delay: .25 }}>{t("heroDescription")}<br className="desktop-break" /> {t("heroDescriptionSecond")}</motion.p>
        <motion.div {...reveal} transition={{ duration: .8, delay: .35 }} className="hero-buttons">
          <a href="#collection" className="button primary">{t("explore")} <ArrowUpRight size={18} /></a>
          <button className="text-button" onClick={() => open(collection[0])}><span className="play-icon">▷</span>{t("enter")}</button>
        </motion.div>
        <motion.div {...reveal} className="hero-caption"><span className="tiny-rule" /><span>{t("handmade")}</span></motion.div>
      </div>
      <div className="hero-gallery">
        <div className="gallery-grid" /><div className="hero-arch" />
        <motion.button className="hero-rug rug-back" initial={{ opacity: 0, y: 90, rotate: -9 }} animate={{ opacity: 1, y: 0, rotate: -9 }} transition={{ duration: 1.3, delay: .15, ease }} whileHover={{ y: -10, rotate: -6 }} onClick={() => open(collection[2])} aria-label={`${t("view")} ${localizeCarpet(collection[2], locale).name}`}><RugImage carpet={collection[2]} /></motion.button>
        <motion.button className="hero-rug rug-front" initial={{ opacity: 0, y: 110, rotate: 7 }} animate={{ opacity: 1, y: 0, rotate: 7 }} transition={{ duration: 1.3, delay: .3, ease }} whileHover={{ y: -12, rotate: 3 }} onClick={() => open(collection[0])} aria-label={`${t("view")} ${localizeCarpet(collection[0], locale).name}`}><RugImage carpet={collection[0]} /></motion.button>
        <motion.div className="gallery-seal" initial={{ opacity: 0, scale: .6 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 1, duration: .6 }}><span>{t("everyKnot")}</span><Sparkles size={26} strokeWidth={1} /><span>{t("humanTouch")}</span></motion.div>
        <div className="hero-art-label"><span>{number(1, 2)} / {t("slowLiving")}</span><span>{t("livedWith")} <em>{t("loved")}</em></span></div>
        <button className="view-detail" onClick={() => open(collection[0])}><MoveUpRight size={18} /><span>{t("closer")}</span></button>
      </div>
      <a className="scroll-note" href="#collection"><ArrowDown size={13} />{t("scroll")}</a>
    </section>

    <div className="values-strip">
      <span><span className="value-symbol">✳</span>{t("valueHeritage")}</span><i />
      <span><span className="value-symbol">◇</span>{t("valueUnique")}</span><i />
      <span><span className="value-symbol">⌘</span>{t("valueHome")}</span><i />
      <span><span className="value-symbol">↗</span>{t("valueStories")}</span>
    </div>

    <section className="collection section-wrap" id="collection">
      <motion.div {...reveal} className="section-heading">
        <div><div className="eyebrow">{t("curated")}</div><h2>{t("forever")} <em>{t("foreverEm")}</em></h2></div>
        <p>{t("collectionDescription")}<br />{t("collectionDescriptionSecond")}</p>
      </motion.div>
      <div className="collection-toolbar">
        <div className="filters">{categories.map(f => <button key={f} className={filter === f ? "selected" : ""} aria-pressed={filter === f} onClick={() => setFilter(f)}>{value(f)}{f === "All carpets" && <span>{number(collection.length, 2)}</span>}</button>)}</div>
        <div className="sort-control"><SlidersHorizontal size={14} /><select aria-label={t("sort")} value={sort} onChange={e => setSort(e.target.value)}><option value="curated">{t("curator")}</option><option value="low">{t("priceLow")}</option><option value="high">{t("priceHigh")}</option></select></div>
      </div>
      <AnimatePresence>{searchOpen && <motion.div className="search-box" initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }}><Search size={18} /><input autoFocus placeholder={t("searchPlaceholder")} aria-label={t("searchCollection")} value={query} onChange={e => setQuery(e.target.value)} /><button aria-label={t("closeSearch")} onClick={() => { setSearchOpen(false); setQuery(""); }}><X size={18} /></button></motion.div>}</AnimatePresence>
      {savedOnly && <div className="saved-banner">{t("savedPieces")}<button onClick={() => setSavedOnly(false)}>{t("showAll")} <X size={13} /></button></div>}
      <motion.div layout className="carpet-grid">
        <AnimatePresence mode="popLayout">{visible.map((carpet, index) => {
          const display = localizeCarpet(carpet, locale);
          return <motion.article layout key={carpet.id} className="carpet-card" initial={{ opacity: 0, y: 25 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} exit={{ opacity: 0, scale: .96 }} transition={{ duration: .5, delay: index * .06, ease }}>
            <div className={`carpet-image-wrap tone-${index % 4}`}>
              <span className="card-badge">{t(carpet.custom ? "yourCollection" : index === 0 ? "curatorPick" : "unique")}</span>
              <button className={`favorite ${saved.includes(carpet.id) ? "is-saved" : ""}`} aria-label={`${t(saved.includes(carpet.id) ? "unsave" : "save")} ${display.name}`} onClick={() => toggleSave(carpet.id)}><Heart size={17} fill={saved.includes(carpet.id) ? "currentColor" : "none"} /></button>
              <button className="carpet-open" onClick={() => open(carpet)} aria-label={`${t("enter")}: ${display.name}`}><RugImage carpet={carpet} /><span className="exhibit-hover">{t("enter")} <ArrowUpRight size={17} /></span></button>
            </div>
            <div className="carpet-meta"><span>{display.region.toUpperCase()} · {display.period}</span><span>{value(carpet.category)}</span></div>
            <div className="carpet-title"><button onClick={() => open(carpet)}><h3 dir="auto">{display.name}</h3></button><bdi>{currency(carpet.price)}</bdi></div>
            <div className="carpet-bottom"><span>{display.material}</span><button onClick={() => open(carpet)} aria-label={`${t("readStory")} ${display.name}`}><ArrowUpRight size={18} /></button></div>
          </motion.article>;
        })}</AnimatePresence>
        {!visible.length && <div className="empty-state"><Search size={28} /><h3>{t("emptyTitle")}</h3><p>{t("emptyDescription")}</p><button className="text-button" onClick={() => { setQuery(""); setFilter("All carpets"); setSavedOnly(false); }}>{t("exploreAll")} <ArrowRight size={15} /></button></div>}
      </motion.div>
      <motion.button {...reveal} className="add-carpet-box" onClick={startAdding}><span className="add-circle"><Plus size={22} /></span><span><strong>{t("addStory")}</strong><small>{t("addDescription")}</small></span><span className="add-box-cta">{t("addCollection")} <ArrowUpRight size={18} /></span></motion.button>
      <p className="sample-note">{t("sampleNote")} <a href="#credits">{t("credits")} ↗</a></p>
    </section>

    <section className="heritage" id="heritage">
      <div className="heritage-art"><RugImage carpet={collection[1]} /><span className="heritage-art-caption">{t("threadLanguage")}</span></div>
      <motion.div {...reveal} className="heritage-copy"><div className="eyebrow">{t("moreBeautiful")}</div><h2>{t("heritageFirst")}<br />{t("heritageSecond")} <em>{t("heritageEm")}</em></h2><p>{t("heritageParagraph")}</p><p>{t("heritageParagraphSecond")}</p><a className="text-button" href="#journal">{t("discoverArt")} <ArrowUpRight size={18} /></a><span className="persian-signature" lang="fa" dir="rtl">هر گره، یک داستان</span><small>{t("knotStory")}</small></motion.div>
    </section>

    <section className="journal section-wrap" id="journal">
      <motion.div {...reveal} className="section-heading"><div><div className="eyebrow">{t("loomNotes")}</div><h2>{t("craftFirst")} <em>{t("craftEm")}</em></h2></div><span className="journal-tag">{t("journalTitle")} <ArrowUpRight size={15} /></span></motion.div>
      <div className="journal-grid">{([
        ["journalOneTitle", "journalOneText"], ["journalTwoTitle", "journalTwoText"], ["journalThreeTitle", "journalThreeText"],
      ] as const).map(([title, text], index) => <motion.article {...reveal} key={title}><span className="journal-number">{number(index + 1, 2)} /</span><h3>{t(title)}</h3><p>{t(text)}</p><span className="journal-category">{t("journalCategory")}</span></motion.article>)}</div>
    </section>

    <section className="newsletter">
      <div><div className="eyebrow">{t("continueStory")}</div><h2>{t("newsletterFirst")}<br /><em>{t("newsletterEm")}</em></h2></div>
      <form onSubmit={e => { e.preventDefault(); try { localStorage.setItem("toranj-newsletter", email); } catch { /* Confirmation still works for this visit. */ } setSubscribed(true); }}>
        <label htmlFor="newsletter-email">{t("newsletterLabel")}</label><div><input id="newsletter-email" type="email" dir="ltr" placeholder={t("emailPlaceholder")} required value={email} onChange={e => { setEmail(e.target.value); setSubscribed(false); }} /><button aria-label={t("subscribe")} type="submit">{subscribed ? <Check size={21} /> : <ArrowRight size={21} />}</button></div><small role="status">{t(subscribed ? "subscribed" : "occasionalNote")}</small>
      </form>
    </section>
    <footer id="credits">
      <div className="footer-top"><a className="wordmark" href="#" dir="ltr"><span className="brand-flower">✳</span> Carpoli.</a><span>{t("roots")}</span><a href="#collection">{t("back")} <ArrowUpRight size={15} /></a></div>
      <div className="footer-bottom"><span>© {number(new Date().getFullYear())} Carpoli. {t("tagline")}</span><div>{initialCarpets.map(c => <a key={c.id} href={c.source} target="_blank" rel="noreferrer">{localizeCarpet(c, locale).region} {t("photo")} ↗</a>)}</div><span>{t("discovered")}</span></div>
    </footer>

    <AnimatePresence>{selected && selectedCarpet && <Modal onClose={close} label={`${selected.name} · ${t("exhibition")}`} className="exhibition">
      <div className="exhibition-stage">
        <div className="exhibit-topline"><span>{t("viewingRoom")}</span><span>{t("exhibit")} {number(collection.findIndex(c => c.id === selected.id) + 1, 2)}</span></div>
        <motion.div className={`exhibition-rug ${zoom ? "zoomed" : ""}`} key={selected.id} initial={{ opacity: 0, scaleY: .75, y: -45, rotate: -2 }} animate={{ opacity: 1, scaleY: 1, y: 0, rotate: 0 }} transition={{ duration: 1, ease }}><RugImage carpet={selectedCarpet} /></motion.div>
        <div className="stage-floor" />
        <div className="exhibit-controls">
          <button aria-label={t("previous")} onClick={() => open(collection[(collection.findIndex(c => c.id === selected.id) - 1 + collection.length) % collection.length])}><ChevronLeft size={20} /></button>
          <button className="zoom-button" onClick={() => setZoom(!zoom)}>{zoom ? <ZoomOut size={17} /> : <ZoomIn size={17} />}{t(zoom ? "fullCarpet" : "details")}</button>
          <button aria-label={t("next")} onClick={() => open(collection[(collection.findIndex(c => c.id === selected.id) + 1) % collection.length])}><ChevronRight size={20} /></button>
        </div>
      </div>
      <div className="exhibition-info">
        <button className="close-button" aria-label={t("closeExhibition")} onClick={close}><X size={21} /></button>
        <div className="eyebrow">{selected.region.toUpperCase()} · {selected.period}</div><h2 dir="auto">{selected.name}</h2><span className="exhibit-subtitle">{t("exhibitSubtitle")}</span>
        <div className="story-heading"><span>{t("storyHeading")}</span><Sparkles size={15} /></div><p className="exhibit-story" dir="auto">{selected.story}</p>
        <dl><div><dt>{t("origin")}</dt><dd>{selected.region}، {t("persia")}</dd></div><div><dt>{t("composition")}</dt><dd>{selected.material}</dd></div><div><dt>{t("dimensions")}</dt><dd>{selected.dimensions}</dd></div><div><dt>{t("character")}</dt><dd>{value(selected.category)} · {t("unique")}</dd></div></dl>
        <div className="exhibit-price"><span><bdi>{currency(selected.price)}</bdi><small>{t(selected.custom ? "listedPrice" : "illustrativePrice")}</small></span><button className={`favorite inline-favorite ${saved.includes(selected.id) ? "is-saved" : ""}`} aria-label={t("saveCarpet")} onClick={() => toggleSave(selected.id)}><Heart size={20} fill={saved.includes(selected.id) ? "currentColor" : "none"} /></button></div>
        {inquiry ? <form className="inquiry-form" onSubmit={saveInquiry}>
          {sent ? <div className="inquiry-success" role="status"><Check size={22} /><strong>{t("inquirySaved")}</strong><p>{t("inquiryPreview")}</p></div> : <>
            <label>{t("yourName")}<input name="name" dir="auto" required placeholder={t("fullName")} /></label>
            <label>{t("email")}<input type="email" name="email" dir="ltr" required placeholder={t("emailExample")} /></label>
            <button className="button primary" type="submit">{t("saveInquiry")} <ArrowRight size={17} /></button>
          </>}
        </form> : <button className="button primary purchase-button" onClick={() => setInquiry(true)}><ShoppingBag size={17} />{t(selected.custom ? "inquire" : "requestSimilar")}<ArrowUpRight size={18} /></button>}
        <div className="exhibit-footnote">{t(selected.custom ? "customNote" : "historicalNote")}</div>
        {selected.source && <a className="source-link" href={selected.source} target="_blank" rel="noreferrer">{t("provenance")} <ArrowUpRight size={12} /></a>}
      </div>
    </Modal>}</AnimatePresence>

    <AnimatePresence>{adding && <Modal onClose={() => setAdding(false)} label={t("add")} className="add-modal">
      <button className="close-button" aria-label={t("closeAdd")} onClick={() => setAdding(false)}><X size={21} /></button>
      <div className="eyebrow">{t("newChapter")}</div><h2>{t("unfold")} <em>{t("unfoldEm")}</em></h2><p>{t("addIntro")}</p>
      <form onSubmit={addCarpet}>
        <label className={`upload-box ${upload ? "has-upload" : ""}`} onDragOver={e => e.preventDefault()} onDrop={e => { e.preventDefault(); readUpload(e.dataTransfer.files[0]); }}>
          {upload ? <img src={upload} alt={t("preview")} /> : <><Upload size={27} strokeWidth={1.3} /><strong>{t("uploadTitle")}</strong><span>{t("dropPhoto")}</span></>}
          <small>{t(upload ? "changePhoto" : "fileTypes")}</small><input type="file" accept="image/jpeg,image/png,image/webp" aria-label={t("uploadLabel")} onChange={e => readUpload(e.target.files?.[0])} />
        </label>
        <div className="form-grid">
          <label>{t("carpetName")}<input name="name" dir="auto" required maxLength={70} placeholder={t("nameExample")} /></label>
          <label>{t("region")}<input name="region" dir="auto" required maxLength={60} placeholder={t("regionExample")} /></label>
          <label>{t("material")}<select name="material">{materials.map(material => <option key={material} value={material}>{value(material)}</option>)}</select></label>
          <label>{t("style")}<select name="category">{categories.slice(1).map(category => <option key={category} value={category}>{value(category)}</option>)}</select></label>
          <label>{t("dimensions")}<input name="dimensions" dir="auto" required maxLength={60} placeholder={t("dimensionsExample")} /></label>
          <label>{t("price")}<input name="price" type="number" dir="ltr" min="1" step="1" required placeholder="2400" /></label>
          <label className="full-width">{t("period")}<input name="period" dir="auto" maxLength={60} placeholder={t("periodExample")} /></label>
          <label className="full-width">{t("storyLabel")}<textarea name="story" dir="auto" required minLength={20} maxLength={3000} rows={4} placeholder={t("storyPlaceholder")} /></label>
        </div>
        {formError && <p className="form-error" role="alert">{t(formError)}</p>}
        <button type="submit" className="button primary">{t("addCollection")} <Plus size={17} /></button><small className="storage-note">{t("storageNote")}</small>
      </form>
    </Modal>}</AnimatePresence>
    <AnimatePresence>{toast && <motion.div role="status" className="toast" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 20 }}><Check size={18} />{t(toast)}<button aria-label={t("dismiss")} onClick={() => setToast(null)}><X size={15} /></button></motion.div>}</AnimatePresence>
  </main></MotionConfig>;
}
