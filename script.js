"use strict";

// =====================================
// PRODUCT INFORMATION
// =====================================

const products = [
    {
        id: 1,
        name: "Printed Mini Dress",
        image: "images/product1.jpg",
        price: 22.99,
        category: "Dresses",
        color: "Multicolor",
        sizes: ["S"]
    },
    {
        id: 2,
        name: "Three-Pack Wide-Leg Pants",
        image: "images/product2.jpg",
        price: 24.99,
        category: "Bottoms",
        color: "Multicolor",
        sizes: ["S"]
    },
    {
        id: 3,
        name: "Beige Hooded Puffer Coat",
        image: "images/product3.jpg",
        price: 39.99,
        category: "Outerwear",
        color: "Beige",
        sizes: ["M"]
    },
    {
        id: 4,
        name: "Blue Halter Neck Blouse",
        image: "images/product4.jpg",
        price: 18.99,
        category: "Tops & Blouses",
        color: "Blue",
        sizes: ["M"]
    },
    {
        id: 5,
        name: "Long Sleeve Sweater Top",
        image: "images/product5.jpg",
        price: 19.99,
        category: "Sweaters & Hoodies",
        color: "Multicolor",
        sizes: ["L"]
    },
    {
        id: 6,
        name: "Classic Blue Jeans",
        image: "images/product6.jpg",
        price: 27.99,
        category: "Bottoms",
        color: "Blue",
        sizes: ["L"]
    },
    {
        id: 7,
        name: "Burgundy Button-Front Mini Dress",
        image: "images/product7.jpg",
        price: 23.99,
        category: "Dresses",
        color: "Burgundy",
        sizes: ["XL"]
    },
    {
        id: 8,
        name: "Cheetah Print Quarter-Zip",
        image: "images/product8.jpg",
        price: 21.99,
        category: "Sweaters & Hoodies",
        color: "Brown",
        sizes: ["XL"]
    }
];


// =====================================
// PAGE ELEMENTS
// =====================================

const productGrid = document.getElementById("product-grid");
const productCount = document.getElementById("product-count");
const noResults = document.getElementById("no-results");

const searchForm = document.getElementById("search-form");
const searchInput = document.getElementById("site-search");

const sortSelect = document.getElementById("sort-products");
const clearButton = document.getElementById("clear-filters");

const bagCount = document.getElementById("bag-count");

let shoppingBag = 0;

// Check that the product display exists
if (!productGrid) {
    console.error("Product grid could not be found.");
}


// =====================================
// ACCESSIBILITY SETUP
// =====================================

// Screen readers announce changes to these areas automatically
if (productCount) {
    productCount.setAttribute("role", "status");
    productCount.setAttribute("aria-live", "polite");
}

if (noResults) {
    noResults.setAttribute("role", "status");
    noResults.setAttribute("aria-live", "polite");
}

// Hidden live region used to announce "added to bag" messages.
// It is created here so no changes to the HTML are needed.
const bagStatus = document.createElement("div");
bagStatus.id = "bag-status";
bagStatus.setAttribute("role", "status");
bagStatus.setAttribute("aria-live", "polite");
bagStatus.setAttribute("aria-atomic", "true");

// Visually hidden but still available to screen readers
Object.assign(bagStatus.style, {
    position: "absolute",
    width: "1px",
    height: "1px",
    margin: "-1px",
    padding: "0",
    overflow: "hidden",
    clip: "rect(0, 0, 0, 0)",
    clipPath: "inset(50%)",
    whiteSpace: "nowrap",
    border: "0"
});

document.body.appendChild(bagStatus);


// =====================================
// FILTER LABELS FOR SCREEN READERS
// =====================================

// VoiceOver only says the group name (like "Category") when you
// first enter a group, not when you move between checkboxes.
// This gives every checkbox its own full name, such as
// "Category filter: Dresses" or "Size filter: M".

const filterTypeNames = {
    category: "Category",
    size: "Size",
    color: "Color"
};

document.querySelectorAll(
    '.filter-group input[type="checkbox"]'
).forEach(checkbox => {

    const typeName = filterTypeNames[checkbox.name] || checkbox.name;

    // Use the visible label text when there is one
    const label = checkbox.closest("label");
    const optionName = label
        ? label.textContent.trim()
        : checkbox.value;

    checkbox.setAttribute(
        "aria-label",
        `${typeName} filter: ${optionName}`
    );
});


// =====================================
// GET SELECTED FILTERS
// =====================================

function getSelectedFilters(name) {
    return Array.from(
        document.querySelectorAll(
            `input[name="${name}"]:checked`
        )
    ).map(input => input.value);
}


// =====================================
// FILTER PRODUCTS
// =====================================

function getFilteredProducts() {
    const selectedCategories = getSelectedFilters("category");
    const selectedSizes = getSelectedFilters("size");
    const selectedColors = getSelectedFilters("color");

    const searchTerm = searchInput.value.trim().toLowerCase();

    const filteredProducts = products.filter(product => {

        const matchesCategory =
            selectedCategories.length === 0 ||
            selectedCategories.includes(product.category);

        const matchesSize =
            selectedSizes.length === 0 ||
            product.sizes.some(size =>
                selectedSizes.includes(size)
            );

        const matchesColor =
            selectedColors.length === 0 ||
            selectedColors.includes(product.color);

        const matchesSearch =
            product.name.toLowerCase().includes(searchTerm) ||
            product.category.toLowerCase().includes(searchTerm) ||
            product.color.toLowerCase().includes(searchTerm);

        return (
            matchesCategory &&
            matchesSize &&
            matchesColor &&
            matchesSearch
        );
    });

    return sortProducts(filteredProducts);
}


// =====================================
// SORT PRODUCTS
// =====================================

function sortProducts(productList) {
    const sortValue = sortSelect.value;
    const sortedProducts = [...productList];

    if (sortValue === "low-high") {
        sortedProducts.sort((a, b) => a.price - b.price);
    }

    else if (sortValue === "high-low") {
        sortedProducts.sort((a, b) => b.price - a.price);
    }

    else if (sortValue === "name") {
        sortedProducts.sort((a, b) =>
            a.name.localeCompare(b.name)
        );
    }

    return sortedProducts;
}


// =====================================
// CREATE PRODUCT CARDS
// =====================================

function displayProducts(productList) {

    // Clear previous products
    productGrid.replaceChildren();

    productList.forEach(product => {

        const sizeText = product.sizes.join(", ");
        const priceText = `$${product.price.toFixed(2)}`;

        // PRODUCT CARD
        // aria-labelledby ties the whole card to the product name
        const card = document.createElement("article");
        card.className = "product-card";
        card.setAttribute("aria-labelledby", `product-title-${product.id}`);

        // PRODUCT IMAGE
        const imageContainer = document.createElement("div");
        imageContainer.className = "product-image-container";

        const image = document.createElement("img");
        image.src = product.image;
        image.alt = product.name;
        image.loading = "lazy";

        // VISIBLE SIZE BADGE
        // Hidden from screen readers because the size is read
        // in the "Available size" line below
        const sizeBadge = document.createElement("span");
        sizeBadge.className = "product-size";
        sizeBadge.textContent = `Size: ${sizeText}`;
        sizeBadge.setAttribute("aria-hidden", "true");

        // PRODUCT NAME
        const title = document.createElement("h3");
        title.id = `product-title-${product.id}`;

        // Hidden "Women's" prefix: not shown on screen, but screen
        // readers say it, e.g. "Women's Printed Mini Dress"
        const departmentPrefix = document.createElement("span");
        departmentPrefix.className = "visually-hidden";
        departmentPrefix.textContent = "Women's ";

        title.append(departmentPrefix, product.name);

        // PRODUCT PRICE
        // One single text node so screen readers read it as one piece
        const price = document.createElement("p");
        price.className = "product-price";
        price.id = `product-price-${product.id}`;
        price.textContent = `Price: ${priceText}`;

        // AVAILABLE SIZE
        const size = document.createElement("p");
        size.className = "product-available-size";
        size.id = `product-size-${product.id}`;
        size.textContent = `Available size: ${sizeText}`;

        // ADD TO BAG BUTTON
        const button = document.createElement("button");
        button.type = "button";
        button.className = "add-to-cart";
        button.dataset.productId = product.id;
        button.textContent = "Add to Bag";
        button.setAttribute(
            "aria-label",
            `Add ${product.name} to bag`
        );

        // Makes the price and size get read when the button is focused
        // (for example when tabbing through the page)
        button.setAttribute(
            "aria-describedby",
            `product-price-${product.id} product-size-${product.id}`
        );

        // ASSEMBLE PRODUCT CARD
        imageContainer.appendChild(image);
        imageContainer.appendChild(sizeBadge);

        card.appendChild(imageContainer);
        card.appendChild(title);
        card.appendChild(price);
        card.appendChild(size);
        card.appendChild(button);

        productGrid.appendChild(card);
    });

    // UPDATE PRODUCT COUNT
    productCount.textContent =
        `Showing ${productList.length} of ${products.length} women's clothing products`;

    // SHOW OR HIDE EMPTY MESSAGE
    noResults.hidden = productList.length !== 0;
}


// =====================================
// UPDATE PRODUCTS
// =====================================

function updateProducts() {
    const filteredProducts = getFilteredProducts();
    displayProducts(filteredProducts);
}


// =====================================
// FILTER CHECKBOX EVENTS
// =====================================

document.querySelectorAll(
    '.filter-group input[type="checkbox"]'
).forEach(checkbox => {

    checkbox.addEventListener("change", updateProducts);

});


// =====================================
// SEARCH
// =====================================

searchForm.addEventListener("submit", function(event) {
    event.preventDefault();
    updateProducts();
});

searchInput.addEventListener("input", updateProducts);


// =====================================
// SORTING
// =====================================

sortSelect.addEventListener("change", updateProducts);


// =====================================
// CLEAR ALL FILTERS
// =====================================

clearButton.addEventListener("click", function() {

    document.querySelectorAll(
        '.filter-group input[type="checkbox"]'
    ).forEach(checkbox => {
        checkbox.checked = false;
    });

    searchInput.value = "";
    sortSelect.value = "recommended";

    updateProducts();
});


// =====================================
// ADD TO BAG
// =====================================

productGrid.addEventListener("click", function(event) {

    const button = event.target.closest(".add-to-cart");

    if (!button) {
        return;
    }

    shoppingBag++;
    bagCount.textContent = shoppingBag;

    // Announce the action to screen readers
    const productName = button.getAttribute("aria-label")
        .replace(/^Add /, "")
        .replace(/ to bag$/, "");

    bagStatus.textContent = "";
    setTimeout(() => {
        bagStatus.textContent =
            `${productName} added to bag. ${shoppingBag} ${shoppingBag === 1 ? "item" : "items"} in bag.`;
    }, 50);

    // Visual feedback only. The button is NOT disabled, because
    // disabling a focused button makes VoiceOver lose its place.
    // The aria-label stays the same, so the spoken label doesn't change.
    button.textContent = "Added!";

    clearTimeout(button.resetTimer);
    button.resetTimer = setTimeout(() => {
        button.textContent = "Add to Bag";
    }, 1000);

});


// =====================================
// INITIALIZE WEBSITE
// =====================================

updateProducts();