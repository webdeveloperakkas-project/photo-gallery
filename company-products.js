/* Nexa Company Products — category and product navigation.
 * Product records and checkout are intentionally not connected yet.
 * Add verified company-owned product records to the catalogue below later.
 */
(() => {
  "use strict";

  const categoryGrid = document.getElementById("company-category-grid");
  const catalogPanel = document.getElementById("company-catalog-panel");
  const detailPanel = document.getElementById("company-product-detail");
  const productGrid = document.getElementById("company-product-grid");
  if (!categoryGrid || !catalogPanel || !detailPanel || !productGrid) return;

  const categoryButtons = [...categoryGrid.querySelectorAll("[data-company-category]")];
  const catalogTitle = document.getElementById("company-catalog-title");
  const catalogDescription = document.getElementById("company-catalog-description");
  const catalogCount = document.getElementById("company-catalog-count");
  const detailCategory = document.getElementById("company-detail-category");
  const detailType = document.getElementById("company-detail-type");
  const detailTitle = document.getElementById("company-detail-title");
  const detailSummary = document.querySelector(".company-detail-summary");
  const detailCover = document.querySelector(".company-detail-cover-mark");
  const detailPreviewLabel = document.querySelector(".company-detail-preview-label");

  const categoryCopy = {
    Website: { title: "Websites", description: "Websites and established web properties developed and owned by Nexa.", label: "WEBSITE" },
    Software: { title: "Software", description: "Software products developed and owned by Nexa.", label: "SOFTWARE" },
    "Social Account": { title: "Social Accounts", description: "Social media properties and audience-based assets owned by Nexa.", label: "SOCIAL ACCOUNT" },
    Tools: { title: "Tools", description: "Online tools, utilities and productivity products created by Nexa.", label: "TOOL" }
  };

  // Keep empty until real company-owned products are ready to publish.
  // Each future item: { id, category, name, shortDescription, description, logo, price, features, specifications }
  let companyProducts = [];

  let selectedCategory = "Website";

  const escapeHTML = value => String(value ?? "").replace(/[&<>"']/g, character => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  }[character]));

  const scrollTo = element => element.scrollIntoView({ behavior: "smooth", block: "start" });

  const renderProducts = category => {
    const products = companyProducts.filter(product => product.category === category).sort((a,b)=>new Date(b.created_at||0)-new Date(a.created_at||0));
    catalogCount.textContent = products.length + (products.length === 1 ? " product" : " products");

    if (!products.length) {
      productGrid.innerHTML = `
        <div class="company-product-empty">
          <span class="company-empty-icon">✦</span>
          <h3>No products in this category yet</h3>
          <p>Nexa products will appear here as individual logo cards when they are added to the company collection.</p>
        </div>`;
      return;
    }

    productGrid.innerHTML = products.map(product => `
      <button class="company-product-card" type="button" data-company-product-id="${escapeHTML(product.id)}">
        <span class="company-product-logo">${product.image_url ? `<img src="${escapeHTML(product.image_url)}" alt="">` : escapeHTML((product.name || "N").trim().slice(0, 2).toUpperCase())}</span>
        <span class="company-product-card-copy"><b>${escapeHTML(product.name)}</b><small>${escapeHTML(product.short_description)}</small></span>
        <span class="company-product-card-arrow" aria-hidden="true">↗</span>
      </button>`).join("");

    productGrid.querySelectorAll("[data-company-product-id]").forEach(card => {
      card.addEventListener("click", () => {
        const product = products.find(item => String(item.id) === card.dataset.companyProductId);
        if (product) openProduct(product);
      });
    });
  };

  const openCategory = category => {
    if (!categoryCopy[category]) return;
    selectedCategory = category;
    const copy = categoryCopy[category];

    categoryButtons.forEach(button => button.setAttribute("aria-pressed", String(button.dataset.companyCategory === category)));
    catalogTitle.textContent = copy.title;
    catalogDescription.textContent = copy.description;
    renderProducts(category);

    categoryGrid.hidden = true;
    detailPanel.hidden = true;
    catalogPanel.hidden = false;
    scrollTo(catalogPanel);
  };

  const openProduct = product => {
    const copy = categoryCopy[product.category] || categoryCopy[selectedCategory];
    detailCategory.textContent = copy.label;
    detailType.textContent = copy.title;
    detailTitle.textContent = product.name || "Company product";
    if (detailSummary) detailSummary.textContent = product.short_description || "";
    if (detailCover) { detailCover.textContent = product.image_url ? "" : (product.name || "N").trim().slice(0, 2).toUpperCase(); detailCover.style.backgroundImage = product.image_url ? `url("${product.image_url}")` : ""; detailCover.style.backgroundSize = "cover"; detailCover.style.backgroundPosition = "center"; }
    if (detailPreviewLabel) detailPreviewLabel.textContent = "NEXA COMPANY PRODUCT";

    const about = document.querySelector(".company-detail-block p");
    if (about) about.textContent = product.description || product.short_description || "Product information will be published here.";
    const featureList = document.querySelector(".company-detail-block ul");
    if (featureList) {
      const features = Array.isArray(product.features) ? product.features : [];
      featureList.innerHTML = features.length
        ? features.map(feature => "<li>" + escapeHTML(feature) + "</li>").join("")
        : "<li>Product features will be announced.</li>";
    }
    const price = document.querySelector(".company-purchase-price b");
    if (price) price.textContent = (product.currency || "USD") + " " + Number(product.price || 0).toLocaleString(undefined,{maximumFractionDigits:2});

    catalogPanel.hidden = true;
    detailPanel.hidden = false;
    scrollTo(detailPanel);
  };

  const backToCategories = () => {
    detailPanel.hidden = true;
    catalogPanel.hidden = true;
    categoryGrid.hidden = false;
    categoryButtons.forEach(button => button.setAttribute("aria-pressed", "false"));
    scrollTo(categoryGrid);
  };

  const backToCatalog = () => {
    detailPanel.hidden = true;
    catalogPanel.hidden = false;
    scrollTo(catalogPanel);
  };

  categoryButtons.forEach(button => button.addEventListener("click", () => openCategory(button.dataset.companyCategory)));
  const SUPABASE_URL = "https://hguwdcmwqcpswyxtskcb.supabase.co";
  const SUPABASE_KEY = "sb_publishable_NLm2aSYg_j-zzRNSU-86gQ_Oj-xyHr2";
  const db = window.supabase?.createClient(SUPABASE_URL, SUPABASE_KEY);
  if (db) db.from("company_products").select("*").order("created_at", {ascending:false}).then(({data,error}) => {
    if (error) { console.error("Could not load Nexa company products:", error.message); return; }
    companyProducts = data || [];
    if (!catalogPanel.hidden) renderProducts(selectedCategory);
  });
  document.getElementById("company-back-categories")?.addEventListener("click", backToCategories);
  document.getElementById("company-back-catalog")?.addEventListener("click", backToCatalog);
})();
