"""Assemble index.html (FR) et en/index.html (EN) à partir de content.py."""
import json
from html import escape as e
from pathlib import Path
from content import fr, en, LINKS, CERTS, ENDPOINT, SITE

ROOT = Path(__file__).parent
import hashlib
VER = hashlib.md5((ROOT / "assets/site.css").read_bytes() + (ROOT / "assets/site.js").read_bytes()).hexdigest()[:8]

MARK = ('<svg class="mark" viewBox="0 0 118 70" aria-hidden="true">'
        '<path fill="currentColor" d="M0 0h12v56H0zM32 0h12v56H32zM12 22h20v12H12z"/>'
        '<path fill="currentColor" d="M52 0h64v12L72 44h32v12H58V44l44-32H52z"/>'
        '<rect class="drop" x="77" y="61" width="8" height="8" fill="#FFE500"/></svg>')

HERO = {
 "fr": {"lines": ["Je transforme vos chiffres", "en clients."], "hot": [("1 284", "visites qui arrivent"), ("86", "deviennent des prospects"), ("12", "deviennent des clients")], "cap": ["Fig. 01", "Votre entonnoir, en vrai"], "badge": "OUVERT AUX PROJETS · SFAX · "},
 "en": {"lines": ["I turn your numbers", "into customers."], "hot": [("1,284", "visits coming in"), ("86", "become leads"), ("12", "become customers")], "cap": ["Fig. 01", "Your funnel, for real"], "badge": "OPEN TO PROJECTS · SFAX · "},
}

ICON = {
 "wa": '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.2-.4.2-.4.7-1.2.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4c1.7.7 2.4.8 3.2.6.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2-.1-.1-.3-.2-.5-.3Z" fill="currentColor"/></svg>',
 "arrow": '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 8h9M8.5 4.5 12 8l-3.5 3.5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>',
}

def links(c, items, cls="lk"):
    return "".join(f'<a class="{cls}" href="{e(u)}" target="_blank" rel="noopener">{e(c["links"][k])}{ICON["arrow"]}</a>' for k, u in items)

def chips(xs): return "".join(f"<li>{e(x)}</li>" for x in xs)

def page(c, base):
    other = "en/" if c["lang"] == "fr" else "../"
    H = HERO[c["lang"]]
    f = c["form"]
    hot = "".join(f'''<div class="hs" style="--x:{x}%;--y:{y}%"><button type="button" class="hs-btn" aria-expanded="false" aria-controls="hs{i}"><span class="sr">{e(c["hot_label"])}</span></button><div class="hs-card" id="hs{i}" role="note"><b>{e(n)}</b><span>{e(t)}</span></div></div>''' for i, ((n, t), (x, y)) in enumerate(zip(H["hot"], [(71, 12), (75, 31), (73, 86)])))
    proof = "".join(f'<li><b class="count" data-to="{e(n)}">{e(n)}</b><span>{e(t)}</span></li>' for n, t in c["proof"])
    mono = lambda n: n.replace(".webp", "-mono.webp")
    L = c["lang"] == "fr"
    p0, p1 = c["marketing"][0], c["marketing"][1]
    pp = f'''
  <article class="pp" id="audit">
    <div class="pp-l rv">
      <p class="pp-tag"><span>M.01</span><span>{e(p0["year"])}</span></p>
      <h3>{e(p0["name"])}</h3>
      <p class="pp-q">{e(p0["q"])}</p>
      <dl class="spec">{"".join(f'<div><dt>{e(c["steps"][2]) if k == 0 else ""}</dt><dd>{e(o)}</dd></div>' for k, o in enumerate(p0["out"]))}</dl>
    </div>
    <figure class="pp-c rv">
      <img src="{base}assets/img/{mono(p0["img"])}" alt="{e(p0["alt"])}" loading="lazy" width="1200" height="760">
      <img class="pp-c2" src="{base}assets/img/{mono(p0["img2"])}" alt="" loading="lazy" width="800" height="420">
      <span class="badge sm" aria-hidden="true"><svg viewBox="0 0 120 120"><defs><path id="ring2" d="M60 60m-44 0a44 44 0 1 1 88 0a44 44 0 1 1-88 0"/></defs><text><textPath href="#ring2" textLength="274" lengthAdjust="spacing">{"AUDIT · 50 COMMERCES · SFAX · " if L else "AUDIT · 50 BUSINESSES · SFAX · "}{"AUDIT · 50 COMMERCES · SFAX · " if L else "AUDIT · 50 BUSINESSES · SFAX · "}</textPath></text></svg><b>48</b></span>
    </figure>
    <div class="pp-r rv">
      <div class="pp-price"><b class="count" data-to="{e(p0["num"])}">{e(p0["num"])}</b><em>{e(p0["unit"])}</em></div>
      <p class="pp-lab">{e(p0["numlab"])}</p>
      <p class="pp-did">{e(p0["did"])}</p>
      <p class="pp-k">{"Outils" if L else "Tools"}</p>
      <ul class="sizes">{chips(p0["stack"])}</ul>
      <div class="pp-cta">{links(c, p0["links"], "btn btn-ink")}</div>
    </div>
  </article>'''
    banner = f'''
<section class="banner" id="funnel">
  <div class="banner-in">
    <div class="banner-t rv">
      <p class="pp-tag"><span>M.02</span><span>{e(p1["year"])}</span></p>
      <h3>{e(p1["name"])}</h3>
      <p class="pp-q">{e(p1["q"])}</p>
      <p class="banner-did">{e(p1["did"])}</p>
      <ul class="banner-k"><li><b>{e(p1["num"])}{e(p1["unit"])}</b><span>{e(p1["numlab"])}</span></li>{"".join(f'<li><span>{e(o)}</span></li>' for o in p1["out"])}</ul>
      <div class="pp-cta">{links(c, p1["links"], "btn btn-accent")}</div>
    </div>
    <figure class="banner-m rv">
      <img class="b1" src="{base}assets/img/{mono(p1["img"])}" alt="{e(p1["alt"])}" loading="lazy" width="1200" height="790">
      <img class="b2" src="{base}assets/img/{mono(p1["img2"])}" alt="" loading="lazy" width="1200" height="560">
    </figure>
  </div>
</section>'''
    offer_img = ["powerbi-vue-ensemble-mono.webp", "modele-tableau-de-bord-mono.webp", "carrousel-apercu-mono.webp"]
    offer_cat = ["audit", "mesure", "reseaux"]
    prices = ["Gratuit", "Sur devis", "Sur devis"] if L else ["Free", "Quote", "Quote"]
    shop = "".join(f'''
    <article class="item rv" data-cat="{offer_cat[i]}">
      <a class="item-img" href="#contact" data-topic="{i}"><img src="{base}assets/img/{offer_img[i]}" alt="" loading="lazy" width="900" height="1100"><span class="item-add">{"Demander" if L else "Request"} +</span></a>
      <div class="item-row"><h3>{e(t)}</h3><b>{prices[i]}</b></div>
      <p>{e(d)}</p>
    </article>''' for i, (t, d, _) in enumerate(c["services"]))
    cats = [("tout", "Tout" if L else "All"), ("audit", "Audit"), ("mesure", "Mesure" if L else "Data"), ("reseaux", "Réseaux sociaux" if L else "Social media")]
    manif = (f'J\'aide les commerces <img class="pill" src="{base}assets/img/carrousel-apercu-mono.webp" alt=""> à être trouvés en ligne, <img class="pill" src="{base}assets/img/page-inscription-mono.webp" alt=""> à transformer leurs visites en clients, <img class="pill" src="{base}assets/img/powerbi-vue-ensemble-mono.webp" alt=""> et à le prouver, chiffres à l\'appui.' if L else
             f'I help local businesses <img class="pill" src="{base}assets/img/carrousel-apercu-mono.webp" alt=""> get found online, <img class="pill" src="{base}assets/img/page-inscription-mono.webp" alt=""> turn visits into customers, <img class="pill" src="{base}assets/img/powerbi-vue-ensemble-mono.webp" alt=""> and prove it with numbers.')
    covers = ["retail", "churn", "inet", "f1"]
    data = "".join(f'''
      <article class="prod rv">
        <div class="prod-img"><img src="{base}assets/img/cover-{covers[k]}.webp" alt="" loading="lazy" decoding="async" width="1200" height="900"></div>
        <div class="prod-row"><h3>{e(p["name"])}</h3><b>{e(p["num"])}</b></div>
        <p class="prod-meta"><span>D.0{k+1}</span><span>{e(p["numlab"])}</span></p>
        <p class="prod-q">{e(p["q"])}</p>
        <p class="prod-body">{e(p["body"])}</p>
        <ul class="stack">{chips(p["stack"])}</ul>
        <div class="card-links">{links(c, p["links"])}</div>
      </article>''' for k, p in enumerate(c["data"]))
    srv = "".join(f'<li class="rv"><h3>{e(t)}</h3><p>{e(d)}</p></li>' for t, d, _ in c["services"])
    jobs = "".join(f'<li class="rv"><span class="when">{e(w)}</span><div><h4>{e(o)}</h4><p class="role">{e(r)}</p><p>{e(n)}</p></div></li>' for w, o, r, n in c["jobs"])
    edu = "".join(f'<li><span class="when">{e(w)}</span><div><h4>{e(r)}</h4><p>{e(o)}</p></div></li>' for w, o, r in c["edu"])
    awards = "".join(f'<li><span class="when">{e(w)}</span><div><h4>{e(r)}</h4><p>{e(o)}</p></div></li>' for w, o, r in c["awards"])
    tools = "".join(f'<div><dt>{e(a)}</dt><dd>{e(b)}</dd></div>' for a, b in c["tools"])
    certs = "".join((f'<li><a href="{e(u)}" target="_blank" rel="noopener">{e(n)}</a>' if u else f'<li><span>{e(n)}</span>') + f'<small>{e(by)}{" · " + y if y else ""}</small></li>' for n, by, y, u in CERTS)
    topics = "".join(f'<option>{e(t)}</option>' for t in f["topics"])
    nav = "".join(f'<a href="{h}">{e(t)}</a>' for h, t in c["nav"])
    ld = {"@context": "https://schema.org", "@type": "Person", "name": "Hachem Zenati",
          "jobTitle": "Digital marketing and data", "address": {"@type": "PostalAddress", "addressLocality": "Sfax", "addressCountry": "TN"},
          "email": "mailto:" + LINKS["email"], "url": SITE, "sameAs": [LINKS["github"], LINKS["linkedin"]]}
    url = SITE + ("" if c["lang"] == "fr" else "en/")
    return f'''<!DOCTYPE html>
<html lang="{c["lang"]}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{e(c["title"])}</title>
<meta name="description" content="{e(c["desc"])}">
<link rel="canonical" href="{url}">
<link rel="alternate" hreflang="fr" href="{SITE}">
<link rel="alternate" hreflang="en" href="{SITE}en/">
<link rel="alternate" hreflang="x-default" href="{SITE}">
<meta property="og:type" content="website">
<meta property="og:title" content="{e(c["title"])}">
<meta property="og:description" content="{e(c["desc"])}">
<meta property="og:url" content="{url}">
<meta property="og:image" content="{SITE}assets/img/og.jpg">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#FFFFFF">
<link rel="icon" href="{base}assets/favicon.svg" type="image/svg+xml">
<link rel="preload" href="{base}assets/fonts/archivo-var.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="{base}assets/site.css?v={VER}">
<script>(function(d){{try{{if(matchMedia("(prefers-reduced-motion: reduce)").matches)return;var s=sessionStorage;if(!s.getItem("hz")||s.getItem("hzSwap")){{d.classList.add("intro");setTimeout(function(){{d.classList.remove("intro")}},4500)}}}}catch(e){{}}}})(document.documentElement)</script>
<script type="application/ld+json">{json.dumps(ld, ensure_ascii=False)}</script>
</head>
<body>
<div class="veil" aria-hidden="true"><i class="v1"></i><i class="v2"></i><i class="v3"></i><b>{MARK}</b></div>
<a class="skip" href="#main">{e(c["skip"])}</a>
<div class="progress" aria-hidden="true"><i></i></div>
<header class="top">
  <a class="brand" href="#top" aria-label="Hachem Zenati">{MARK}<span>Hachem Zenati</span></a>
  <nav class="nav" aria-label="Sections">{nav}</nav>
  <div class="top-r">
    <button type="button" class="theme" aria-label="{'Mode nuit' if c["lang"] == "fr" else 'Night mode'}" aria-pressed="false"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M13.5 10.2A6 6 0 0 1 5.8 2.5a6 6 0 1 0 7.7 7.7Z" fill="none" stroke="currentColor" stroke-width="1.6"/></svg></button>
    <a class="lang" href="{other}" hreflang="{c["other"]}" lang="{c["other"]}">{c["other_label"]}</a>
    <a class="btn btn-ink btn-sm" href="#contact">{e(c["start"])}</a>
  </div>
</header>

<main id="main">
<section class="hero" id="top">
  <div class="hero-head">
    <p class="hello"><span class="type" data-text="{e(c["hello"])}">{e(c["hello"])}</span><i class="caret" aria-hidden="true"></i></p>
    <h1 class="scr" aria-label="{e(c["h1"])}">{"".join(f'<span class="l l{i+1}" aria-hidden="true"><span>{e(t)}</span></span>' for i, t in enumerate(H["lines"]))}</h1>
  </div>
  <div class="hero-row">
    <p class="lead">{e(c["lead"])}</p>
    <div class="hero-cta">
      <a class="btn btn-ink" href="{LINKS["wa"]}" target="_blank" rel="noopener">{ICON["wa"]}{e(c["cta_wa"])}</a>
      <a class="btn btn-line" href="#projets">{e(c["cta_work"])}{ICON["arrow"]}</a>
    </div>
    <p class="meta"><span class="dot" aria-hidden="true"></span>{e(c["meta"])}</p>
  </div>
  <figure class="frame">
    <div class="frame-in">
      <picture><source media="(max-width:700px)" srcset="{base}assets/img/entonnoir-m.webp"><img class="render" src="{base}assets/img/entonnoir.webp" alt="" width="1376" height="768" fetchpriority="high"></picture>
      {hot}
      <p class="frame-cap"><span>{e(H["cap"][0])}</span><span>{e(H["cap"][1])}</span></p>
    </div>
    <a class="badge" href="#contact" aria-label="{e(c["ct_title"])}"><svg viewBox="0 0 120 120" aria-hidden="true"><defs><path id="ring" d="M60 60m-44 0a44 44 0 1 1 88 0a44 44 0 1 1-88 0"/></defs><text><textPath href="#ring" textLength="274" lengthAdjust="spacing">{e(H["badge"] * 2)}</textPath></text></svg><span aria-hidden="true">↗</span></a>
  </figure>
</section>

<section class="manif">
  <p class="manif-lab">{"Marketing digital et data, Sfax" if L else "Digital marketing and data, Sfax"}</p>
  <p class="manif-t rv">{manif}</p>
</section>

<section class="shop" id="services">
  <div class="c-head">
    <p class="c-lab">Drop 01</p>
    <h2 class="big scr">{"Les offres" if L else "The offers"}</h2>
    <p class="c-sub">{e(c["srv_lead"])}</p>
    <ul class="cats">{"".join(f'<li><button type="button" data-f="{k}"{" class=on" if k == "tout" else ""}>{e(t)}</button></li>' for k, t in cats)}</ul>
  </div>
  <div class="items">{shop}
  </div>
  <div class="c-more"><a class="btn btn-line" href="#contact" data-topic="0">{e(c["srv_cta"])}{ICON["arrow"]}</a></div>
</section>

<section class="statement">
  <h2 class="huge scr">{"Conçu pour les commerces." if L else "Built for local business."}</h2>
  <p>{"De Sfax et d'ailleurs. Mesuré, pas deviné." if L else "In Sfax and beyond. Measured, not guessed."}</p>
</section>

<section class="work" id="projets">
  <div class="c-head">
    <p class="c-lab">Drop 02</p>
    <h2 class="big scr">{e(c["work_title"])}</h2>
    <p class="c-sub">{e(c["work_lead"])}</p>
  </div>
  {pp}
</section>
{banner}
<section class="rotation" aria-label="{e(c["data_label"])}">
  <div class="c-head dark">
    <p class="c-lab">Drop 03</p>
    <h2 class="big scr">{"En rotation." if L else "In rotation."}</h2>
    <p class="c-sub">{"Mes projets data, pour mesurer ce que le marketing rapporte." if L else "My data projects, to measure what marketing brings in."}</p>
  </div>
  <div class="prods">{data}
  </div>
  <div class="rot-ctl"><button type="button" class="rot-prev" aria-label="←">←</button><span class="rot-count">01 / 04</span><button type="button" class="rot-next" aria-label="→">→</button></div>
</section>

<section class="path" id="parcours">
  <div class="head rv"><h2 class="big">{e(c["path_title"])}</h2>
    <div class="cv"><a class="btn btn-line btn-sm" href="{base}assets/Hachem_Zenati_CV_FR.pdf" target="_blank" rel="noopener">{e(c["cv"][0])}</a>
    <a class="btn btn-line btn-sm" href="{base}assets/Hachem_Zenati_CV.pdf" target="_blank" rel="noopener">{e(c["cv"][1])}</a></div>
  </div>
  <div class="path-grid">
    <div><h3 class="sub">{e(c["jobs_label"])}</h3><ol class="tl">{jobs}</ol></div>
    <div>
      <h3 class="sub">{e(c["edu_label"])}</h3><ol class="tl small">{edu}</ol>
      <h3 class="sub">{e(c["awards_label"])}</h3><ol class="tl small">{awards}</ol>
    </div>
  </div>
  <div class="path-grid two">
    <div class="rv"><h3 class="sub">{e(c["tools_label"])}</h3><dl class="tools">{tools}</dl></div>
    <div class="rv"><h3 class="sub">{e(c["certs_label"])}</h3><ul class="certs">{certs}</ul></div>
  </div>
</section>

<section class="contact" id="contact">
  <div class="ct-l rv">
    <h2 class="big">{e(c["ct_title"])}</h2>
    <p>{e(c["ct_lead"])}</p>
    <h3 class="sub">{e(c["ct_direct"])}</h3>
    <ul class="direct">
      <li><a href="{LINKS["wa"]}" target="_blank" rel="noopener">WhatsApp<span>{e(LINKS["phone"])}</span></a></li>
      <li><a href="mailto:{LINKS["email"]}">E-mail<span>{e(LINKS["email"])}</span></a></li>
      <li><a href="{LINKS["linkedin"]}" target="_blank" rel="noopener">LinkedIn<span>Hachem Zenati</span></a></li>
      <li><a href="{LINKS["github"]}" target="_blank" rel="noopener">GitHub<span>elbechoo</span></a></li>
    </ul>
  </div>
  <form class="form rv" id="cf" novalidate data-endpoint="{ENDPOINT}" data-lang="{c["lang"]}"
        data-msg='{e(json.dumps({k: f[k] for k in ("req","bad_email","short","need_consent","sending","submit","ok_t","ok_b","err")}, ensure_ascii=False))}'>
    <div class="f2">
      <label>{e(f["name"])}<input name="name" autocomplete="name" required></label>
      <label>{e(f["company"])}<input name="company" autocomplete="organization" required></label>
    </div>
    <div class="f2">
      <label>{e(f["email"])}<input name="email" type="email" autocomplete="email" required></label>
      <label>{e(f["phone"])}<input name="phone" type="tel" autocomplete="tel"></label>
    </div>
    <label>{e(f["topic"])}<select name="topic">{topics}</select></label>
    <label>{e(f["message"])}<textarea name="message" rows="5" placeholder="{e(f["ph"])}" required></textarea></label>
    <label class="hp" aria-hidden="true">Website<input name="website" tabindex="-1" autocomplete="off"></label>
    <label class="ck"><input type="checkbox" name="consent"><span>{e(f["consent"])}</span></label>
    <button class="btn btn-ink" type="submit">{e(f["submit"])}{ICON["arrow"]}</button>
    <p class="f-status" role="status" aria-live="polite"></p>
  </form>
</section>
</main>

<footer class="foot">
  <p class="foot-name" aria-hidden="true">Hachem Zenati</p>
  <div class="foot-row"><span>{e(c["foot"])}</span><a href="#top">{e(c["top"])}</a></div>
</footer>

<script src="https://cdn.jsdelivr.net/npm/gsap@3.12.5/dist/gsap.min.js" defer></script>
<script src="https://cdn.jsdelivr.net/npm/gsap@3.12.5/dist/ScrollTrigger.min.js" defer></script>
<script src="https://cdn.jsdelivr.net/npm/lenis@1.1.13/dist/lenis.min.js" defer></script>
<script src="{base}assets/site.js?v={VER}" defer></script>
</body>
</html>
'''

(ROOT / "index.html").write_text(page(fr, ""), encoding="utf-8")
(ROOT / "en").mkdir(exist_ok=True)
(ROOT / "en" / "index.html").write_text(page(en, "../"), encoding="utf-8")
print("ok")
