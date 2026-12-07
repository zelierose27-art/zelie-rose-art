/**
 * ATELIER SORA — Gallery Interactions, Cart & Stripe Checkout
 */
(function () {
  "use strict";

  const PRINTS = window.ART_PRINTS || [];
  const CONFIG = window.GALLERY_CONFIG || {
    freeShippingThreshold: 250,
    flatShippingRate: 18,
    checkoutEndpoint: "/api/create-checkout-session"
  };

  const CART_KEY = "atelier_sora_cart";

  const state = {
    collection: "All",
    availableOnly: false,
    activePrintId: null,
    selectedSizeId: null,
    viewMode: "unframed",
    cart: loadCart()
  };

  // DOM references (some only exist on index.html)
  const galleryGrid = document.getElementById("galleryGrid");
  const collectionFilters = document.getElementById("collectionFilters");
  const availableOnlyToggle = document.getElementById("availableOnlyToggle");

  const printModal = document.getElementById("printModal");
  const closePrintModal = document.getElementById("closePrintModal");
  const modalArtFrame = document.getElementById("modalArtFrame");
  const modalImage = document.getElementById("modalImage");
  const modalCollection = document.getElementById("modalCollection");
  const modalTitle = document.getElementById("modalTitle");
  const modalPrice = document.getElementById("modalPrice");
  const modalDescription = document.getElementById("modalDescription");
  const modalEditionLabel = document.getElementById("modalEditionLabel");
  const modalEditionStatus = document.getElementById("modalEditionStatus");
  const modalEditionFill = document.getElementById("modalEditionFill");
  const modalEditionNext = document.getElementById("modalEditionNext");
  const modalDimensions = document.getElementById("modalDimensions");
  const modalSizeOptions = document.getElementById("modalSizeOptions");
  const modalActionArea = document.getElementById("modalActionArea");
  const modalSpecs = document.getElementById("modalSpecs");

  const soundtrackCard = document.getElementById("modalSoundtrackCard");
  const soundtrackPlayBtn = document.getElementById("soundtrackPlayBtn");
  const soundtrackTitle = document.getElementById("soundtrackTitle");
  const soundtrackArtist = document.getElementById("soundtrackArtist");
  const soundtrackNote = document.getElementById("soundtrackNote");
  const soundtrackExtLink = document.getElementById("soundtrackExtLink");
  const soundtrackProgressWrap = document.getElementById("soundtrackProgressWrap");
  const soundtrackScrubber = document.getElementById("soundtrackScrubber");
  const soundtrackTime = document.getElementById("soundtrackTime");
  const soundtrackEmbedWrap = document.getElementById("soundtrackEmbedWrap");
  const soundtrackAudio = document.getElementById("soundtrackAudio");

  const openCartBtn = document.getElementById("openCartBtn");
  const closeCartBtn = document.getElementById("closeCartBtn");
  const cartBackdrop = document.getElementById("cartBackdrop");
  const cartDrawer = document.getElementById("cartDrawer");
  const headerCartCount = document.getElementById("headerCartCount");
  const cartItemsEl = document.getElementById("cartItems");
  const cartShippingNote = document.getElementById("cartShippingNote");
  const cartSubtotalEl = document.getElementById("cartSubtotal");
  const cartShippingEl = document.getElementById("cartShipping");
  const cartTotalEl = document.getElementById("cartTotal");
  const cartFooterEl = document.getElementById("cartFooter");
  const checkoutBtn = document.getElementById("checkoutBtn");

  const demoCheckoutModal = document.getElementById("demoCheckoutModal");
  const closeDemoCheckout = document.getElementById("closeDemoCheckout");
  const demoCheckoutForm = document.getElementById("demoCheckoutForm");
  const demoCheckoutTotal = document.getElementById("demoCheckoutTotal");
  const toastEl = document.getElementById("toast");

  let toastTimer = null;

  /* ------------------------------------------------------------------------
     Helpers
     ------------------------------------------------------------------------ */

  function formatMoney(amount) {
    return "$" + Number(amount).toLocaleString("en-US");
  }

  function getPrintById(id) {
    return PRINTS.find((p) => p.id === id) || null;
  }

  function loadCart() {
    try {
      const raw = localStorage.getItem(CART_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch (e) {
      return [];
    }
  }

  function saveCart() {
    try {
      localStorage.setItem(CART_KEY, JSON.stringify(state.cart));
    } catch (e) {
      // ignore storage quota errors
    }
  }

  function getCartQuantityForPrint(printId) {
    return state.cart
      .filter((item) => item.id === printId)
      .reduce((sum, item) => sum + item.quantity, 0);
  }

  function showToast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.classList.add("is-visible");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.classList.remove("is-visible");
    }, 2800);
  }

  /* ------------------------------------------------------------------------
     Gallery Grid Rendering
     ------------------------------------------------------------------------ */

  function renderGallery() {
    if (!galleryGrid) return;

    const filtered = PRINTS.filter((print) => {
      const matchesCollection =
        state.collection === "All" || print.collection === state.collection;
      const matchesAvailability =
        !state.availableOnly || print.editionRemaining > 0;
      return matchesCollection && matchesAvailability;
    });

    if (filtered.length === 0) {
      galleryGrid.innerHTML =
        '<p style="grid-column:1/-1;color:var(--ink-muted);padding:2rem 0;">No editions match this filter.</p>';
      return;
    }

    galleryGrid.innerHTML = filtered
      .map((print) => {
        const isSoldOut = print.editionRemaining <= 0;
        const isLow = !isSoldOut && print.editionRemaining <= 2;
        const startingPrice = Math.min(...print.sizes.map((s) => s.price));
        const priceLabel =
          print.sizes.length > 1
            ? "From " + formatMoney(startingPrice)
            : formatMoney(startingPrice);

        let badgeHtml = "";
        if (isSoldOut) {
          badgeHtml = '<span class="print-badge badge-sold">Sold Out</span>';
        } else if (isLow) {
          badgeHtml =
            '<span class="print-badge badge-low">Only ' +
            print.editionRemaining +
            " Left</span>";
        } else {
          badgeHtml =
            '<span class="print-badge badge-edition">' +
            print.editionRemaining +
            " In Stock</span>";
        }

        const editionText = isSoldOut
          ? "Currently sold out"
          : print.editionRemaining + " available in this batch";

        const editionClass = isSoldOut
          ? "edition-note is-sold"
          : isLow
          ? "edition-note is-low"
          : "edition-note";

        return (
          '<article class="print-card' +
          (isSoldOut ? " is-sold-out" : "") +
          '" data-print-id="' +
          print.id +
          '" tabindex="0" role="button" aria-label="View ' +
          print.title +
          '">' +
          '  <div class="print-card-stage">' +
          badgeHtml +
          '    <div class="print-card-mat">' +
          '      <img class="print-card-img" src="' +
          print.image +
          '" alt="' +
          print.title +
          ' — fine art print" loading="lazy" />' +
          "    </div>" +
          "  </div>" +
          '  <div class="print-card-meta">' +
          '    <h3 class="print-card-title">' +
          print.title +
          "</h3>" +
          '    <span class="print-card-price">' +
          (isSoldOut ? "Archived" : priceLabel) +
          "</span>" +
          "  </div>" +
          '  <div class="print-card-sub">' +
          "    <span>" +
          print.collection +
          " · " +
          print.year +
          "</span>" +
          '    <span class="' +
          editionClass +
          '">' +
          editionText +
          "</span>" +
          "  </div>" +
          (print.song
            ? '  <div class="print-audio-pill"><svg class="icon" style="width:14px;height:14px;" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/></svg> Accompanying song by ' +
              print.song.artist +
              "</div>"
            : "") +
          "</article>"
        );
      })
      .join("");
  }

  /* ------------------------------------------------------------------------
     Print Detail Modal
     ------------------------------------------------------------------------ */

  function openPrintDetail(printId) {
    const print = getPrintById(printId);
    if (!print || !printModal) return;

    state.activePrintId = print.id;
    state.selectedSizeId = print.sizes[0].id;
    state.viewMode = "unframed";

    updateModalViewMode();
    setupSoundtrack(print);
    renderModalContent(print);

    printModal.classList.add("is-open");
    printModal.setAttribute("aria-hidden", "false");
    document.body.classList.add("no-scroll");
  }

  function closePrintDetail() {
    if (!printModal) return;
    stopSoundtrack();
    printModal.classList.remove("is-open");
    printModal.setAttribute("aria-hidden", "true");
    document.body.classList.remove("no-scroll");
  }

  function formatAudioTime(seconds) {
    if (!isFinite(seconds) || seconds < 0) return "0:00";
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return mins + ":" + (secs < 10 ? "0" : "") + secs;
  }

  function stopSoundtrack() {
    if (soundtrackAudio) {
      soundtrackAudio.pause();
      soundtrackAudio.currentTime = 0;
    }
    if (soundtrackEmbedWrap) {
      soundtrackEmbedWrap.innerHTML = "";
      soundtrackEmbedWrap.style.display = "none";
    }
    if (soundtrackCard) soundtrackCard.classList.remove("is-playing");
    if (soundtrackPlayBtn) soundtrackPlayBtn.innerHTML = "&#9654;";
  }

  function setupSoundtrack(print) {
    if (!soundtrackCard || !soundtrackAudio) return;
    stopSoundtrack();

    const song = print.song;
    if (!song) {
      soundtrackCard.style.display = "none";
      return;
    }

    soundtrackCard.style.display = "block";
    soundtrackTitle.textContent = song.title;
    soundtrackArtist.textContent = "Original song by " + song.artist;
    soundtrackNote.textContent = song.note || "";

    if (song.soundcloudUrl && soundtrackEmbedWrap) {
      const embedSrc =
        "https://w.soundcloud.com/player/?url=" +
        encodeURIComponent(song.soundcloudUrl) +
        "&color=%231a1918&auto_play=false&hide_related=true&show_comments=false&show_user=true&show_reposts=false&show_teaser=false";
      soundtrackEmbedWrap.innerHTML =
        '<iframe allow="autoplay" scrolling="no" title="' +
        song.title +
        " by " +
        song.artist +
        '" src="' +
        embedSrc +
        '"></iframe>';
      soundtrackEmbedWrap.style.display = "block";
      soundtrackPlayBtn.style.display = "none";
      soundtrackProgressWrap.style.display = "none";
    } else if (song.audioFile) {
      soundtrackPlayBtn.style.display = "grid";
      soundtrackAudio.src = song.audioFile;
      soundtrackPlayBtn.disabled = false;
      soundtrackPlayBtn.title = "Play accompanying song";
      soundtrackProgressWrap.style.display = "flex";
      soundtrackScrubber.value = 0;
      soundtrackTime.textContent = "0:00 / 0:00";
    } else {
      soundtrackPlayBtn.style.display = "grid";
      soundtrackAudio.removeAttribute("src");
      soundtrackAudio.load();
      soundtrackPlayBtn.disabled = !song.externalUrl;
      soundtrackProgressWrap.style.display = "none";
    }

    if (song.externalUrl) {
      soundtrackExtLink.href = song.externalUrl;
      soundtrackExtLink.style.display = "inline-block";
    } else {
      soundtrackExtLink.style.display = "none";
    }
  }

  function updateModalViewMode() {
    if (!modalArtFrame) return;
    modalArtFrame.classList.toggle("is-framed", state.viewMode === "framed");
    document.querySelectorAll("[data-view-mode]").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.viewMode === state.viewMode);
    });
  }

  function renderModalContent(print) {
    const isSoldOut = print.editionRemaining <= 0;
    const isLow = !isSoldOut && print.editionRemaining <= 2;
    const selectedSize =
      print.sizes.find((s) => s.id === state.selectedSizeId) || print.sizes[0];

    const soldCount = print.editionTotal - print.editionRemaining;
    const percentClaimed = Math.round((soldCount / print.editionTotal) * 100);
    const nextNumber = soldCount + 1;

    modalImage.src = print.image;
    modalImage.alt = print.title;
    modalCollection.textContent = print.collection + " · " + print.year;
    modalTitle.textContent = print.title;
    modalPrice.textContent = isSoldOut
      ? "Edition Sold Out"
      : formatMoney(selectedSize.price);
    modalDescription.textContent = print.description;

    // Stock / Batch Availability Box
    const remainingPercent = Math.round(
      (print.editionRemaining / print.editionTotal) * 100
    );
    modalEditionLabel.textContent = "Small-Batch Print · Open Edition";
    modalEditionStatus.textContent = isSoldOut
      ? "Out of stock"
      : print.editionRemaining + " currently in stock";
    modalEditionStatus.className =
      "edition-box-status" + (isLow ? " is-low" : "");
    modalEditionFill.style.width = remainingPercent + "%";
    modalEditionNext.textContent = isSoldOut
      ? "This batch is currently sold out. Join the list below to be notified when more prints are restocked."
      : "Ready to ship · Hand-signed on the back by Zelie Rose";

    // Dimensions & Sizes
    modalDimensions.textContent = selectedSize.dimensions;
    modalSizeOptions.innerHTML = print.sizes
      .map((size) => {
        const active = size.id === selectedSize.id ? " active" : "";
        return (
          '<button type="button" class="size-option' +
          active +
          '" data-size-id="' +
          size.id +
          '">' +
          '<span class="size-option-dim">' +
          size.label +
          "</span>" +
          '<span class="size-option-price">' +
          formatMoney(size.price) +
          "</span>" +
          "</button>"
        );
      })
      .join("");

    // Action Area: Add to Bag vs Waitlist
    if (isSoldOut) {
      modalActionArea.innerHTML =
        '<button type="button" class="btn btn-primary" style="width:100%;" disabled>Currently Sold Out</button>' +
        '<form class="waitlist-form" id="waitlistForm">' +
        '  <input type="email" required placeholder="Email for restock alert..." aria-label="Email for restock alerts" />' +
        '  <button type="submit" class="btn btn-ghost" style="padding:0.7rem 1.1rem;">Notify Me</button>' +
        "</form>" +
        '<div class="waitlist-feedback" id="waitlistFeedback"></div>';

      const waitlistForm = document.getElementById("waitlistForm");
      waitlistForm.addEventListener("submit", function (e) {
        e.preventDefault();
        document.getElementById("waitlistFeedback").textContent =
          "You're on the restock list! We'll email you when the next batch is ready.";
        waitlistForm.reset();
      });
    } else {
      modalActionArea.innerHTML =
        '<button type="button" class="btn btn-primary" id="modalAddToBagBtn" style="width:100%;">' +
        "Add to Bag — " +
        formatMoney(selectedSize.price) +
        "</button>";

      document
        .getElementById("modalAddToBagBtn")
        .addEventListener("click", function () {
          addToCart(print, selectedSize);
        });
    }

    // Specs
    modalSpecs.innerHTML =
      "<div><strong>Paper:</strong> " +
      print.paper +
      "</div>" +
      "<div><strong>Format:</strong> " +
      print.medium +
      "</div>" +
      "<div><strong>Finishing &amp; Shipping:</strong> Hand-signed on the back · US shipping only · Please allow 2–4 days for preparation</div>";
  }

  /* ------------------------------------------------------------------------
     Shopping Cart
     ------------------------------------------------------------------------ */

  function addToCart(print, size) {
    const inCartForEdition = getCartQuantityForPrint(print.id);
    if (inCartForEdition >= print.editionRemaining) {
      showToast(
        "Only " +
          print.editionRemaining +
          " remaining in the " +
          print.title +
          " edition."
      );
      return;
    }

    const key = print.id + "::" + size.id;
    const existing = state.cart.find((item) => item.key === key);
    if (existing) {
      existing.quantity += 1;
    } else {
      state.cart.push({
        key: key,
        id: print.id,
        title: print.title,
        image: print.image,
        sizeId: size.id,
        sizeLabel: size.label,
        price: size.price,
        quantity: 1
      });
    }

    saveCart();
    renderCart();
    closePrintDetail();
    openCart();
    showToast("Added " + print.title + " (" + size.label + ") to bag");
  }

  function updateCartQuantity(key, delta) {
    const item = state.cart.find((i) => i.key === key);
    if (!item) return;

    const print = getPrintById(item.id);
    if (delta > 0 && print) {
      const totalForEdition = getCartQuantityForPrint(item.id);
      if (totalForEdition >= print.editionRemaining) {
        showToast("Edition limit reached for " + print.title + ".");
        return;
      }
    }

    item.quantity += delta;
    if (item.quantity <= 0) {
      state.cart = state.cart.filter((i) => i.key !== key);
    }

    saveCart();
    renderCart();
  }

  function removeFromCart(key) {
    state.cart = state.cart.filter((i) => i.key !== key);
    saveCart();
    renderCart();
  }

  function calculateTotals() {
    const subtotal = state.cart.reduce(
      (sum, item) => sum + item.price * item.quantity,
      0
    );
    const shipping =
      subtotal === 0 || subtotal >= CONFIG.freeShippingThreshold
        ? 0
        : CONFIG.flatShippingRate;
    return {
      subtotal: subtotal,
      shipping: shipping,
      total: subtotal + shipping
    };
  }

  function renderCart() {
    const totalCount = state.cart.reduce((sum, i) => sum + i.quantity, 0);
    if (headerCartCount) {
      headerCartCount.textContent = "(" + totalCount + ")";
    }

    if (!cartItemsEl) return;

    const { subtotal, shipping, total } = calculateTotals();

    if (cartShippingNote) {
      if (subtotal === 0) {
        cartShippingNote.textContent =
          "US shipping only · Free shipping over " +
          formatMoney(CONFIG.freeShippingThreshold) +
          " (allow 2–4 days to prepare).";
      } else if (subtotal >= CONFIG.freeShippingThreshold) {
        cartShippingNote.textContent =
          "Your order qualifies for complimentary US shipping (2–4 days to prepare).";
      } else {
        const diff = CONFIG.freeShippingThreshold - subtotal;
        cartShippingNote.textContent =
          "US shipping only · Add " +
          formatMoney(diff) +
          " more for complimentary shipping.";
      }
    }

    if (state.cart.length === 0) {
      cartItemsEl.innerHTML =
        '<div class="cart-empty">' +
        "<p>Your bag is currently empty.</p>" +
        '<span style="font-size:0.84rem;">Explore the limited editions to begin collecting.</span>' +
        "</div>";
      if (cartFooterEl) cartFooterEl.style.display = "none";
      return;
    }

    if (cartFooterEl) cartFooterEl.style.display = "block";

    cartItemsEl.innerHTML = state.cart
      .map((item) => {
        return (
          '<div class="cart-item">' +
          '  <div class="cart-item-thumb">' +
          '    <img src="' +
          item.image +
          '" alt="' +
          item.title +
          '" />' +
          "  </div>" +
          "  <div>" +
          '    <div class="cart-item-top">' +
          '      <h4 class="cart-item-title">' +
          item.title +
          "</h4>" +
          '      <span class="cart-item-price">' +
          formatMoney(item.price * item.quantity) +
          "</span>" +
          "    </div>" +
          '    <div class="cart-item-meta">Unframed · ' +
          item.sizeLabel +
          " · Signed Print</div>" +
          '    <div class="cart-item-controls">' +
          '      <div class="qty-control">' +
          '        <button type="button" class="qty-btn" data-qty-dec="' +
          item.key +
          '" aria-label="Decrease quantity">&minus;</button>' +
          '        <span class="qty-val">' +
          item.quantity +
          "</span>" +
          '        <button type="button" class="qty-btn" data-qty-inc="' +
          item.key +
          '" aria-label="Increase quantity">+</button>' +
          "      </div>" +
          '      <button type="button" class="cart-remove" data-remove-key="' +
          item.key +
          '">Remove</button>' +
          "    </div>" +
          "  </div>" +
          "</div>"
        );
      })
      .join("");

    if (cartSubtotalEl) cartSubtotalEl.textContent = formatMoney(subtotal);
    if (cartShippingEl) {
      cartShippingEl.textContent =
        shipping === 0 ? "Complimentary" : formatMoney(shipping);
    }
    if (cartTotalEl) cartTotalEl.textContent = formatMoney(total);
    if (demoCheckoutTotal) demoCheckoutTotal.textContent = formatMoney(total);
  }

  function openCart() {
    if (!cartDrawer || !cartBackdrop) return;
    cartDrawer.classList.add("is-open");
    cartBackdrop.classList.add("is-open");
    cartDrawer.setAttribute("aria-hidden", "false");
    document.body.classList.add("no-scroll");
  }

  function closeCart() {
    if (!cartDrawer || !cartBackdrop) return;
    cartDrawer.classList.remove("is-open");
    cartBackdrop.classList.remove("is-open");
    cartDrawer.setAttribute("aria-hidden", "true");
    document.body.classList.remove("no-scroll");
  }

  /* ------------------------------------------------------------------------
     Stripe Checkout + Local Preview Fallback
     ------------------------------------------------------------------------ */

  async function handleCheckout() {
    if (state.cart.length === 0) return;

    const originalText = checkoutBtn.textContent;
    checkoutBtn.disabled = true;
    checkoutBtn.textContent = "Connecting to Stripe...";

    const payload = {
      items: state.cart.map((item) => ({
        id: item.id,
        sizeId: item.sizeId,
        quantity: item.quantity
      }))
    };

    try {
      // Only attempt live API if hosted over http/https
      if (window.location.protocol.startsWith("http")) {
        const res = await fetch(CONFIG.checkoutEndpoint, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload)
        });

        if (res.ok) {
          const data = await res.json();
          if (data && data.url) {
            window.location.href = data.url;
            return;
          }
        }
      }
      // Fallback to Demo Checkout Preview when running locally or before Stripe key is set
      openDemoCheckout();
    } catch (err) {
      openDemoCheckout();
    } finally {
      checkoutBtn.disabled = false;
      checkoutBtn.textContent = originalText;
    }
  }

  function openDemoCheckout() {
    closeCart();
    if (!demoCheckoutModal) return;
    const { total } = calculateTotals();
    if (demoCheckoutTotal) demoCheckoutTotal.textContent = formatMoney(total);
    demoCheckoutModal.classList.add("is-open");
    demoCheckoutModal.setAttribute("aria-hidden", "false");
    document.body.classList.add("no-scroll");
  }

  function closeDemoCheckoutModal() {
    if (!demoCheckoutModal) return;
    demoCheckoutModal.classList.remove("is-open");
    demoCheckoutModal.setAttribute("aria-hidden", "true");
    document.body.classList.remove("no-scroll");
  }

  /* ------------------------------------------------------------------------
     Event Listeners
     ------------------------------------------------------------------------ */

  if (collectionFilters) {
    collectionFilters.addEventListener("click", function (e) {
      const btn = e.target.closest("[data-collection]");
      if (!btn) return;
      state.collection = btn.dataset.collection;
      collectionFilters.querySelectorAll(".filter-pill").forEach((pill) => {
        pill.classList.toggle("active", pill === btn);
      });
      renderGallery();
    });
  }

  if (availableOnlyToggle) {
    availableOnlyToggle.addEventListener("change", function (e) {
      state.availableOnly = e.target.checked;
      renderGallery();
    });
  }

  if (galleryGrid) {
    galleryGrid.addEventListener("click", function (e) {
      const card = e.target.closest("[data-print-id]");
      if (card) openPrintDetail(card.dataset.printId);
    });

    galleryGrid.addEventListener("keydown", function (e) {
      if (e.key === "Enter" || e.key === " ") {
        const card = e.target.closest("[data-print-id]");
        if (card) {
          e.preventDefault();
          openPrintDetail(card.dataset.printId);
        }
      }
    });
  }

  document.querySelectorAll("[data-open-print]").forEach((el) => {
    el.addEventListener("click", () => openPrintDetail(el.dataset.openPrint));
    el.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        openPrintDetail(el.dataset.openPrint);
      }
    });
  });

  if (modalSizeOptions) {
    modalSizeOptions.addEventListener("click", function (e) {
      const btn = e.target.closest("[data-size-id]");
      if (!btn) return;
      state.selectedSizeId = btn.dataset.sizeId;
      const print = getPrintById(state.activePrintId);
      if (print) renderModalContent(print);
    });
  }

  document.querySelectorAll("[data-view-mode]").forEach((btn) => {
    btn.addEventListener("click", function () {
      state.viewMode = btn.dataset.viewMode;
      updateModalViewMode();
    });
  });

  if (closePrintModal) closePrintModal.addEventListener("click", closePrintDetail);
  if (printModal) {
    printModal.addEventListener("click", function (e) {
      if (e.target === printModal) closePrintDetail();
    });
  }

  // Soundtrack Player Controls
  if (soundtrackPlayBtn && soundtrackAudio) {
    soundtrackPlayBtn.addEventListener("click", function () {
      const print = getPrintById(state.activePrintId);
      if (!print || !print.song) return;

      if (!print.song.audioFile && print.song.externalUrl) {
        window.open(print.song.externalUrl, "_blank", "noopener,noreferrer");
        return;
      }

      if (soundtrackAudio.paused) {
        soundtrackAudio.play().then(function () {
          soundtrackCard.classList.add("is-playing");
          soundtrackPlayBtn.innerHTML = "&#10074;&#10074;";
        }).catch(function () {
          showToast("Could not play audio file. Check the file path in js/catalog.js.");
        });
      } else {
        soundtrackAudio.pause();
        soundtrackCard.classList.remove("is-playing");
        soundtrackPlayBtn.innerHTML = "&#9654;";
      }
    });

    soundtrackAudio.addEventListener("timeupdate", function () {
      if (!soundtrackAudio.duration) return;
      const pct = (soundtrackAudio.currentTime / soundtrackAudio.duration) * 100;
      soundtrackScrubber.value = pct;
      soundtrackTime.textContent =
        formatAudioTime(soundtrackAudio.currentTime) +
        " / " +
        formatAudioTime(soundtrackAudio.duration);
    });

    soundtrackAudio.addEventListener("loadedmetadata", function () {
      soundtrackTime.textContent =
        "0:00 / " + formatAudioTime(soundtrackAudio.duration);
    });

    soundtrackAudio.addEventListener("ended", function () {
      soundtrackCard.classList.remove("is-playing");
      soundtrackPlayBtn.innerHTML = "&#9654;";
    });

    if (soundtrackScrubber) {
      soundtrackScrubber.addEventListener("input", function () {
        if (!soundtrackAudio.duration) return;
        soundtrackAudio.currentTime =
          (soundtrackScrubber.value / 100) * soundtrackAudio.duration;
      });
    }
  }

  if (openCartBtn) openCartBtn.addEventListener("click", openCart);
  if (closeCartBtn) closeCartBtn.addEventListener("click", closeCart);
  if (cartBackdrop) cartBackdrop.addEventListener("click", closeCart);

  if (cartItemsEl) {
    cartItemsEl.addEventListener("click", function (e) {
      const dec = e.target.closest("[data-qty-dec]");
      const inc = e.target.closest("[data-qty-inc]");
      const rem = e.target.closest("[data-remove-key]");
      if (dec) updateCartQuantity(dec.dataset.qtyDec, -1);
      if (inc) updateCartQuantity(inc.dataset.qtyInc, 1);
      if (rem) removeFromCart(rem.dataset.removeKey);
    });
  }

  if (checkoutBtn) checkoutBtn.addEventListener("click", handleCheckout);
  if (closeDemoCheckout) {
    closeDemoCheckout.addEventListener("click", closeDemoCheckoutModal);
  }
  if (demoCheckoutModal) {
    demoCheckoutModal.addEventListener("click", function (e) {
      if (e.target === demoCheckoutModal) closeDemoCheckoutModal();
    });
  }

  if (demoCheckoutForm) {
    demoCheckoutForm.addEventListener("submit", function (e) {
      e.preventDefault();
      const { total } = calculateTotals();
      const orderSummary = {
        name: document.getElementById("collectorName").value.trim(),
        email: document.getElementById("collectorEmail").value.trim(),
        items: state.cart,
        total: total
      };
      try {
        sessionStorage.setItem(
          "atelier_last_order",
          JSON.stringify(orderSummary)
        );
      } catch (err) {
        // ignore
      }
      window.location.href = "success.html";
    });
  }

  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") {
      closePrintDetail();
      closeCart();
      closeDemoCheckoutModal();
    }
  });

  // Initial render
  renderGallery();
  renderCart();
})();
