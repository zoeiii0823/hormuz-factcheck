const toggle = document.querySelector(".nav-toggle");
const nav = document.querySelector(".site-nav");
const revealHeader = document.querySelector(".reveal-header");
const openingScene = document.querySelector("#opening-scene");
const introTarget = document.querySelector(".globe-target");
const heroMap = document.querySelector("#hero-map");
const zoomToggle = document.querySelector(".zoom-toggle");
const zoomDemoCard = document.querySelector(".zoom-demo-card");
const backToTopButton = document.querySelector(".back-to-top");

if (toggle && nav) {
  toggle.addEventListener("click", () => {
    nav.classList.toggle("open");
  });
}

function updateBackToTopVisibility() {
  if (!backToTopButton) {
    return;
  }

  backToTopButton.classList.toggle("is-visible", window.scrollY > 320);
}

if (backToTopButton) {
  backToTopButton.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  });
}

function updateHeaderVisibility() {
  if (!revealHeader || !openingScene) {
    return;
  }

  const threshold = openingScene.offsetHeight * 0.68;
  const shouldShow = window.scrollY > threshold;
  revealHeader.classList.toggle("is-visible", shouldShow);
}

updateHeaderVisibility();
updateBackToTopVisibility();
window.addEventListener("scroll", updateHeaderVisibility, { passive: true });
window.addEventListener("resize", updateHeaderVisibility);
window.addEventListener("scroll", updateBackToTopVisibility, { passive: true });
window.addEventListener("resize", updateBackToTopVisibility);

if (document.body.classList.contains("home-page") && openingScene && introTarget && heroMap) {
  document.documentElement.classList.add("intro-locked");
  document.body.classList.add("intro-locked");

  const blockScrollKeys = new Set([
    "ArrowUp",
    "ArrowDown",
    "PageUp",
    "PageDown",
    "Home",
    "End",
    " ",
  ]);

  function preventScroll(event) {
    event.preventDefault();
  }

  function preventScrollKeys(event) {
    if (blockScrollKeys.has(event.key)) {
      event.preventDefault();
    }
  }

  function unlockIntro() {
    document.documentElement.classList.remove("intro-locked");
    document.body.classList.remove("intro-locked");
    window.removeEventListener("wheel", preventScroll, { passive: false });
    window.removeEventListener("touchmove", preventScroll, { passive: false });
    window.removeEventListener("keydown", preventScrollKeys);
  }

  window.addEventListener("wheel", preventScroll, { passive: false });
  window.addEventListener("touchmove", preventScroll, { passive: false });
  window.addEventListener("keydown", preventScrollKeys);

  introTarget.addEventListener("click", (event) => {
    event.preventDefault();
    unlockIntro();
    heroMap.scrollIntoView({ behavior: "smooth", block: "start" });
  });
}

if (zoomToggle && zoomDemoCard) {
  zoomToggle.addEventListener("click", () => {
    const isZoomed = zoomDemoCard.classList.toggle("is-zoomed");
    zoomToggle.setAttribute("aria-expanded", String(isZoomed));
    zoomToggle.textContent = isZoomed ? "恢复整体视图" : "点击放大苏丹局部";
  });
}

const commentForm = document.querySelector("#comment-form");
const commentList = document.querySelector("#comment-list");
const ashOverlay = document.querySelector(".ash-overlay");

if (commentForm && commentList) {
  const storageKey = "hormuz-comment-board";

  function escapeHtml(value) {
    return value
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;")
      .replaceAll("'", "&#39;");
  }

  function renderComments(comments) {
    const baseComment = `
      <article class="comment-item">
        <div class="comment-meta">
          <strong>课程展示留言</strong>
          <span>默认示例</span>
        </div>
        <p>这个区域现在可以作为课程汇报时的互动评论区，用来收集老师和同学对事实核查页面的修改建议。</p>
      </article>
    `;

    const items = comments.map((comment) => `
      <article class="comment-item">
        <div class="comment-meta">
          <strong>${escapeHtml(comment.name)}</strong>
          <span>${escapeHtml(comment.time)}</span>
        </div>
        <p>${escapeHtml(comment.message)}</p>
      </article>
    `);

    commentList.innerHTML = baseComment + items.join("");
  }

  function readComments() {
    try {
      const raw = window.localStorage.getItem(storageKey);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  }

  function writeComments(comments) {
    window.localStorage.setItem(storageKey, JSON.stringify(comments));
  }

  renderComments(readComments());

  commentForm.addEventListener("submit", (event) => {
    event.preventDefault();

    const formData = new FormData(commentForm);
    const name = String(formData.get("name") || "").trim();
    const message = String(formData.get("message") || "").trim();

    if (!name || !message) {
      return;
    }

    const comments = readComments();
    comments.unshift({
      name,
      message,
      time: new Date().toLocaleString("zh-CN", {
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
        hour: "2-digit",
        minute: "2-digit",
      }),
    });

    writeComments(comments.slice(0, 12));
    renderComments(readComments());
    commentForm.reset();
  });
}

if (document.body.classList.contains("ash-page") && ashOverlay) {
  const ashCount = 40;

  for (let index = 0; index < ashCount; index += 1) {
    const particle = document.createElement("span");
    particle.className = `ash-particle${index % 4 === 0 ? " is-soft" : ""}`;
    particle.style.left = `${Math.random() * 100}%`;
    particle.style.setProperty("--ash-size", `${5 + Math.random() * 11}px`);
    particle.style.setProperty("--ash-duration", `${11 + Math.random() * 11}s`);
    particle.style.setProperty("--ash-delay", `${Math.random() * -22}s`);
    particle.style.setProperty("--ash-drift", `${-34 + Math.random() * 68}px`);
    particle.style.setProperty("--ash-opacity", `${0.28 + Math.random() * 0.42}`);
    ashOverlay.appendChild(particle);
  }
}

// Render a geographic, orthographic line globe instead of an illustrative outline.
const globeMap = document.querySelector(".globe-map");

if (globeMap && window.topojson) {
  const svgNS = "http://www.w3.org/2000/svg";
  const globeCenter = { lon: 45, lat: 27 };
  const radians = Math.PI / 180;
  const radius = 470;

  function projectGlobePoint(coordinates) {
    const lon = coordinates[0] * radians;
    const lat = coordinates[1] * radians;
    const centerLon = globeCenter.lon * radians;
    const centerLat = globeCenter.lat * radians;
    const longitudeDifference = lon - centerLon;
    const visibility = Math.sin(centerLat) * Math.sin(lat)
      + Math.cos(centerLat) * Math.cos(lat) * Math.cos(longitudeDifference);

    if (visibility < 0) return null;

    return [
      500 + radius * Math.cos(lat) * Math.sin(longitudeDifference),
      500 - radius * (Math.cos(centerLat) * Math.sin(lat)
        - Math.sin(centerLat) * Math.cos(lat) * Math.cos(longitudeDifference)),
    ];
  }

  function ringPath(ring) {
    let path = "";
    let drawing = false;

    ring.forEach((point) => {
      const projected = projectGlobePoint(point);
      if (!projected) {
        drawing = false;
        return;
      }

      path += `${drawing ? "L" : "M"}${projected[0].toFixed(1)},${projected[1].toFixed(1)}`;
      drawing = true;
    });

    return path;
  }

  function featurePath(feature) {
    const geometry = feature.geometry || feature;
    const polygons = geometry.type === "Polygon" ? [geometry.coordinates] : geometry.coordinates;

    return polygons.map((polygon) => polygon.map(ringPath).join("")).join("");
  }

  function addSvgElement(name, attributes) {
    const element = document.createElementNS(svgNS, name);
    Object.entries(attributes).forEach(([key, value]) => element.setAttribute(key, value));
    globeMap.appendChild(element);
    return element;
  }

  function drawGraticule() {
    const grid = addSvgElement("g", { class: "globe-graticule" });
    const latitudes = [-60, -30, 0, 30, 60];
    const longitudes = [-135, -90, -45, 0, 45, 90, 135];

    latitudes.forEach((latitude) => {
      const points = [];
      for (let longitude = -180; longitude <= 180; longitude += 2) points.push([longitude, latitude]);
      const path = document.createElementNS(svgNS, "path");
      path.setAttribute("d", ringPath(points));
      grid.appendChild(path);
    });

    longitudes.forEach((longitude) => {
      const points = [];
      for (let latitude = -89; latitude <= 89; latitude += 2) points.push([longitude, latitude]);
      const path = document.createElementNS(svgNS, "path");
      path.setAttribute("d", ringPath(points));
      grid.appendChild(path);
    });
  }

  fetch("https://cdn.jsdelivr.net/npm/world-atlas@2/countries-110m.json")
    .then((response) => {
      if (!response.ok) throw new Error("Map boundary data unavailable");
      return response.json();
    })
    .then((topology) => {
      const countries = window.topojson.feature(topology, topology.objects.countries).features;
      globeMap.replaceChildren();
      drawGraticule();

      const land = addSvgElement("g", { class: "landmass geographic-land" });
      countries.forEach((country) => {
        const pathData = featurePath(country);
        if (!pathData) return;
        const path = document.createElementNS(svgNS, "path");
        path.setAttribute("d", pathData);
        land.appendChild(path);
      });

      globeMap.classList.add("is-geographic");
    })
    .catch(() => {
      // The inline line illustration remains as an offline fallback.
    });
}

document.querySelectorAll(".audit-row-trigger").forEach((trigger) => {
  trigger.addEventListener("click", () => {
    const target = document.querySelector(`#${trigger.dataset.target}`);
    if (!target) return;

    target.open = true;
    window.setTimeout(() => target.scrollIntoView({ behavior: "smooth", block: "start" }), 0);
  });
});

if (window.crisisReportFull) {
  Object.entries(window.crisisReportFull).forEach(([caseId, paragraphs]) => {
    const details = document.querySelector(`#${caseId}`);
    const body = details?.querySelector(".crisis-case-body");
    if (!body) return;

    const visuals = [...body.querySelectorAll(".report-visuals")];
    const transcript = document.createElement("div");
    transcript.className = "report-transcript";

    paragraphs.forEach((paragraph) => {
      const block = document.createElement("p");
      block.textContent = paragraph;

      if (/^(原文|翻译|核查|核验|核查方法|核查对象|核查结论|核查资料|修改建议|数字多媒体核查|图表问题识别|可视化问题)/.test(paragraph)) {
        block.className = "report-transcript-label";
      }

      transcript.appendChild(block);
    });

    body.replaceChildren(transcript, ...visuals);
  });
}

if (window.reutersReportFull) {
  const reutersCaseOrder = [
    "top-chart", "ev-oil-displacement", "energy-saving", "rice-bowl", "ev-resilience",
    "ev-target", "power-grid", "oil-peak", "oil-dependence", "pipeline-gas",
    "oil-production", "lng-imports", "oil-stockpiles", "japan-supplies", "shale-oil",
  ];

  document.querySelectorAll(".audit-page .audit-case").forEach((card, index) => {
    const paragraphs = window.reutersReportFull[reutersCaseOrder[index]];
    if (!paragraphs) return;

    const visuals = [...card.querySelectorAll(".report-visuals")];
    const transcript = document.createElement("div");
    transcript.className = "report-transcript";

    paragraphs.forEach((paragraph) => {
      const block = document.createElement("p");
      block.textContent = paragraph;

      if (/^(事实核查|核查对象|原文|翻译|核查方式|核查方法|核查内容|核查结论|核查资料|修改建议|图表分析)/.test(paragraph)) {
        block.className = "report-transcript-label";
      }

      transcript.appendChild(block);
    });

    card.replaceChildren(transcript, ...visuals);
  });
}

const weiboPostList = document.querySelector("#weibo-post-list");
const weiboPostFilter = document.querySelector("#weibo-post-filter");
const weiboPostCount = document.querySelector("#weibo-post-count");

if (weiboPostList && Array.isArray(window.weiboHormuzPosts)) {
  const posts = window.weiboHormuzPosts;

  function renderWeiboPosts(query = "") {
    const keyword = query.trim().toLocaleLowerCase();
    const visiblePosts = keyword
      ? posts.filter((post) => [post.author, post.time, post.source, post.text]
        .join(" ")
        .toLocaleLowerCase()
        .includes(keyword))
      : posts;

    weiboPostCount.textContent = keyword
      ? `找到 ${visiblePosts.length} / ${posts.length} 条帖子`
      : `正在展示全部 ${posts.length} 条帖子`;

    weiboPostList.replaceChildren();

    if (visiblePosts.length === 0) {
      const empty = document.createElement("p");
      empty.className = "weibo-post-empty";
      empty.textContent = "没有找到匹配的帖子。";
      weiboPostList.appendChild(empty);
      return;
    }

    const fragment = document.createDocumentFragment();
    visiblePosts.forEach((post) => {
      const article = document.createElement("article");
      article.className = "weibo-post";

      const meta = document.createElement("div");
      meta.className = "weibo-post-meta";
      const author = document.createElement("strong");
      author.textContent = post.author || "未注明作者";
      const time = document.createElement("span");
      time.textContent = post.time || "未注明时间";
      const source = document.createElement("span");
      source.textContent = post.source || "未注明来源";
      meta.append(author, time, source);

      const text = document.createElement("p");
      text.textContent = post.text || "（原始表中未提供正文）";
      article.append(meta, text);
      fragment.appendChild(article);
    });

    weiboPostList.appendChild(fragment);
  }

  renderWeiboPosts();
  weiboPostFilter?.addEventListener("input", (event) => renderWeiboPosts(event.target.value));
}

const zoomableImages = [...document.querySelectorAll("main img")].filter((image) => {
  return !image.closest(".opening-scene");
});

if (zoomableImages.length > 0) {
  const lightbox = document.createElement("div");
  lightbox.className = "image-lightbox";
  lightbox.hidden = true;
  lightbox.innerHTML = `
    <div class="image-lightbox-dialog" role="dialog" aria-modal="true" aria-label="放大图片预览">
      <button class="image-lightbox-close" type="button" aria-label="关闭图片预览">×</button>
      <figure>
        <img src="" alt="">
        <figcaption></figcaption>
      </figure>
    </div>
  `;

  document.body.appendChild(lightbox);

  const lightboxImage = lightbox.querySelector("img");
  const lightboxCaption = lightbox.querySelector("figcaption");
  const closeButton = lightbox.querySelector(".image-lightbox-close");

  function closeLightbox() {
    lightbox.classList.remove("is-open");
    window.setTimeout(() => {
      lightbox.hidden = true;
      lightboxImage.setAttribute("src", "");
      lightboxImage.setAttribute("alt", "");
      lightboxCaption.textContent = "";
    }, 220);
    document.body.classList.remove("lightbox-open");
  }

  function openLightbox(image) {
    const caption = image.closest("figure")?.querySelector("figcaption")?.textContent?.trim() || image.alt || "";
    lightboxImage.setAttribute("src", image.currentSrc || image.src);
    lightboxImage.setAttribute("alt", image.alt || caption);
    lightboxCaption.textContent = caption;
    lightbox.hidden = false;
    document.body.classList.add("lightbox-open");
    window.requestAnimationFrame(() => lightbox.classList.add("is-open"));
  }

  zoomableImages.forEach((image) => {
    image.classList.add("zoomable-image");
    image.addEventListener("click", () => openLightbox(image));
  });

  lightbox.addEventListener("click", (event) => {
    if (event.target === lightbox || event.target === closeButton) {
      closeLightbox();
    }
  });

  window.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && lightbox.classList.contains("is-open")) {
      closeLightbox();
    }
  });
}
