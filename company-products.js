/* Nexa Company Products — presentation-only interactions.
 * Product data and checkout will be connected in a later Supabase stage.
 */
(() => {
  "use strict";

  const categoryGrid = document.getElementById("company-category-grid");
  const catalogPanel = document.getElementById("company-catalog-panel");
  const detailPanel = document.getElementById("company-product-detail");
  if (!categoryGrid || !catalogPanel || !detailPanel) return;

  const categoryButtons = [...categoryGrid.querySelectorAll("[data-company-category]")];
  const catalogTitle = document.getElementById("company-catalog-title");
  const catalogDescription = document.getElementById("company-catalog-description");
  const detailCategory = document.getElementById("company-detail-category");
  const detailType = document.getElementById("company-detail-type");
  const detailTitle = document.getElementById("company-detail-title");

  const categoryCopy = {
    Website: {
      title: "Websites",
      description: "Explore websites and digital web properties developed and owned by Nexa.",
      detailLabel: "WEBSITE"
    },
    SaaS: {
      title: "SaaS Products",
      description: "Explore software tools and subscription-based products developed by Nexa.",
      detailLabel: "SAAS PRODUCT"
    }
  };

  let selectedCategory = "Website";

  const scrollToPanel = panel => {
    panel.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const openCategory = category => {
    selectedCategory = categoryCopy[category] ? category : "Website";
    const copy = categoryCopy[selectedCategory];

    categoryButtons.forEach(button => {
      button.setAttribute("aria-pressed", String(button.dataset.companyCategory === selectedCategory));
    });

    catalogTitle.textContent = copy.title;
    catalogDescription.textContent = copy.description;
    document.getElementById("company-catalog-count").textContent = "0 products";

    categoryGrid.hidden = true;
    detailPanel.hidden = true;
    catalogPanel.hidden = false;
    scrollToPanel(catalogPanel);
  };

  const openDetailPreview = () => {
    const copy = categoryCopy[selectedCategory];
    detailCategory.textContent = copy.detailLabel;
    detailType.textContent = selectedCategory;
    detailTitle.textContent = "Company product name";

    catalogPanel.hidden = true;
    detailPanel.hidden = false;
    scrollToPanel(detailPanel);
  };

  const backToCategories = () => {
    detailPanel.hidden = true;
    catalogPanel.hidden = true;
    categoryGrid.hidden = false;
    categoryButtons.forEach(button => button.setAttribute("aria-pressed", "false"));
    scrollToPanel(categoryGrid);
  };

  const backToCatalog = () => {
    detailPanel.hidden = true;
    catalogPanel.hidden = false;
    scrollToPanel(catalogPanel);
  };

  categoryButtons.forEach(button => {
    button.addEventListener("click", () => openCategory(button.dataset.companyCategory));
  });

  document.getElementById("company-back-categories")?.addEventListener("click", backToCategories);
  document.getElementById("company-preview-details")?.addEventListener("click", openDetailPreview);
  document.getElementById("company-back-catalog")?.addEventListener("click", backToCatalog);
})();
