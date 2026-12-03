/* Prototype only: where the pages find their data and each other.
   The Shopify theme prints the same object with store addresses, so page
   scripts never contain a file path. */
window.LEV_DATA = {
  /* The business. A working name and placeholder contact details: change them here and
     every page follows. The phone number is a made-up one that reaches nobody. */
  brand: {
    name: "Inkfold",
    city: "London",
    phone: "020 7946 0123",
    tel: "+442079460123",
    whatsapp: "442079460123",
    email: "hello@yourdomain.co.uk"
  },
  index: "../catalog/index.json",
  pricing: "../config/pricing.json",
  clipart: "../theme/assets/lev-clipart.json",
  fire: "../theme/assets/lev-fire.webp",
  product: function (sku) { return "../catalog/" + sku + "/product.json"; },
  url: {
    home: "index.html",
    // every category has its own page; with no category this is the full catalog
    catalog: function (cat, sub) { return cat ? "category.html?cat=" + encodeURIComponent(cat) + (sub ? "&sub=" + encodeURIComponent(sub) : "") : "catalog.html"; },
    product: function (sku, colour) { return "product.html?sku=" + encodeURIComponent(sku) + (colour ? "&color=" + encodeURIComponent(colour) : ""); },
    studio: function (sku, colour) { return "studio.html?sku=" + encodeURIComponent(sku) + (colour ? "&color=" + encodeURIComponent(colour) : ""); }
  }
};
