
(function () {
    "use strict";


    if (window.__plpLoaded) return;
    window.__plpLoaded = true;

    var plp = {


        state: {
            products: [],
            cart: new Map(),
            pickedVariants: {},
            drawerOpen: false,
            toastTimeout: null
        },


        selectors: {
            gridMount: "[data-grid-mount]",
            drawerMount: "[data-drawer-mount]",
            productCount: "[data-product-count]",
            grid: ".plpGrid",
            scrim: ".plpScrim",
            drawer: ".plpDrawer",
            drawerList: ".plpDrawerList",
            subtotal: ".plpSubtotalVal",
            badge: ".plpBadge",
            toast: ".plpToast"
        },

        constants: {
            KEY_SEP: "::",
            TOAST_HIDE_DELAY: 2400
        },


        render: {


            grid: function () {
                var mount = document.querySelector(plp.selectors.gridMount);
                if (!mount) return;

                var rows = plp.state.products.map(function (product) {
                    return plp.render.card(product);
                });

                mount.innerHTML = '<div class="plpGrid">' + rows.join("") + "</div>";

                var countEl = document.querySelector(plp.selectors.productCount);
                if (countEl) countEl.textContent = plp.state.products.length + " items";
            },


            card: function (product) {
                var pickedId = plp.state.pickedVariants[product.id] || product.variants[0].id;
                var picked = plp.utility.variantById(product, pickedId);

                var compareHTML = product.comparePrice
                    ? '<span class="plpCompare">' + plp.utility.money(product.comparePrice) + "</span>"
                    : "";

                var salePip = product.comparePrice
                    ? '<span class="plpSalePip">Sale</span>'
                    : "";

                var options = product.variants.map(function (v) {
                    var sel = v.id === pickedId ? " selected" : "";
                    return '<option value="' + v.id + '"' + sel + ">" + v.title + "</option>";
                }).join("");

                return [
                    '<article class="plpCard" data-pid="' + product.id + '">',
                    '<div class="plpCardImg" style="background:' + product.gradient + '">',
                    salePip,
                    "</div>",
                    '<div class="plpCardBody">',
                    '<h2 class="plpCardName">' + product.title + "</h2>",
                    '<span class="plpCategory">' + product.category + "</span>",

                    '<div class="plpPriceRow">',
                    '<span class="plpPrice" data-price>' + plp.utility.money(picked.price) + "</span>",
                    compareHTML,
                    "</div>",
                    '<select class="plpVariantPick" data-vpick data-pid="' + product.id + '">',
                    options,
                    "</select>",
                    '<button class="plpAddBtn" data-addbtn data-pid="' + product.id + '">',
                    "Add to Cart",
                    "</button>",
                    "</div>",
                    "</article>"
                ].join("");
            },

            drawerShell: function () {
                var mount = document.querySelector(plp.selectors.drawerMount);
                if (!mount) return;

                var closeSvg = [
                    '<svg width="12" height="12" viewBox="0 0 12 12" fill="none"',
                    ' stroke="currentColor" stroke-width="1.8" stroke-linecap="round">',
                    '<line x1="1" y1="1" x2="11" y2="11"/>',
                    '<line x1="11" y1="1" x2="1" y2="11"/>',
                    "</svg>"
                ].join("");

                mount.innerHTML = [
                    '<div class="plpScrim" data-scrim></div>',
                    '<aside class="plpDrawer" role="dialog" aria-modal="true" aria-hidden="true" aria-label="Shopping cart">',
                    '<div class="plpDrawerTop">',
                    '<span class="plpDrawerHeading">Cart</span>',
                    '<button class="plpDrawerCloseBtn" data-closebtn aria-label="Close cart">' + closeSvg + "</button>",
                    "</div>",
                    '<div class="plpDrawerList" data-drawerlist></div>',
                    '<div class="plpDrawerFoot">',
                    '<div class="plpSubtotalRow">',
                    '<span class="plpSubtotalLabel">Subtotal</span>',
                    '<span class="plpSubtotalVal">₹0.00</span>',
                    "</div>",
                    '<button class="plpCheckoutBtn" data-checkoutbtn>Checkout</button>',
                    "</div>",
                    "</aside>"
                ].join("");
            },

            cartContents: function () {
                var list = document.querySelector(plp.selectors.drawerList);
                var subtotalEl = document.querySelector(plp.selectors.subtotal);
                if (!list || !subtotalEl) return;

                if (plp.state.cart.size === 0) {
                    list.innerHTML = plp.render.emptyState();
                    subtotalEl.textContent = plp.utility.money(0);
                    return;
                }

                var subtotal = 0;
                var html = "";

                plp.state.cart.forEach(function (entry, key) {
                    var linePrice = entry.variant.price * entry.qty;
                    subtotal += linePrice;
                    html += plp.render.cartRow(entry, key);
                });

                list.innerHTML = html;
                subtotalEl.textContent = plp.utility.money(subtotal);
            },


            cartRow: function (entry, key) {
                return [
                    '<div class="plpCartRow" data-cartrow data-ckey="' + key + '">',
                    '<div class="plpCartThumb" style="background:' + entry.product.gradient + '"></div>',
                    '<div class="plpCartInfo">',
                    '<span class="plpCartName">' + entry.product.title + "</span>",
                    '<span class="plpCartVariant">' + entry.variant.title + "</span>",
                    '<span class="plpCartLineTotal">' + plp.utility.money(entry.variant.price * entry.qty) + "</span>",
                    "</div>",
                    '<div class="plpCartControls">',
                    '<div class="plpStepper">',
                    '<button class="plpStepBtn" data-step="-1" data-ckey="' + key + '" aria-label="Decrease">−</button>',
                    '<span class="plpStepQty">' + entry.qty + "</span>",
                    '<button class="plpStepBtn" data-step="1"  data-ckey="' + key + '" aria-label="Increase">+</button>',
                    "</div>",
                    '<button class="plpRemove" data-removebtn data-ckey="' + key + '">Remove</button>',
                    "</div>",
                    "</div>"
                ].join("");
            },


            emptyState: function () {
                var bagSvg = [
                    '<svg class="plpEmptyIcon" width="48" height="48" viewBox="0 0 24 24"',
                    ' fill="none" stroke="currentColor" stroke-width="1" stroke-linecap="round" stroke-linejoin="round">',
                    '<circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/>',
                    '<path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/>',
                    "</svg>"
                ].join("");

                return [
                    '<div class="plpEmpty">',
                    bagSvg,
                    '<span class="plpEmptyText">Nothing here yet</span>',
                    "</div>"
                ].join("");
            },


            badge: function () {
                var el = document.querySelector(plp.selectors.badge);
                if (!el) return;

                var qty = plp.utility.totalQty();
                el.textContent = qty;

                if (qty > 0) {
                    el.classList.add("plpBadge--on");
                } else {
                    el.classList.remove("plpBadge--on");
                }
            },


            cardPrice: function (productId, variant) {

                var card = document.querySelector('.plpCard[data-pid="' + productId + '"]');
                if (!card) return;
                var priceEl = card.querySelector("[data-price]");
                if (priceEl) priceEl.textContent = plp.utility.money(variant.price);
            }
        },


        handlers: {

            addToCart: function (productId) {
                var product = plp.utility.productById(productId);
                if (!product) return;

                var variantId = plp.state.pickedVariants[productId] || product.variants[0].id;
                var variant = plp.utility.variantById(product, variantId);
                if (!variant) return;

                var key = plp.utility.cartKey(productId, variantId);
                var current = plp.state.cart.get(key);

                if (current) {

                    current.qty += 1;
                } else {

                    plp.state.cart.set(key, { product: product, variant: variant, qty: 1 });
                }


                document.dispatchEvent(new CustomEvent("plp:cartUpdated", {
                    detail: { action: "add", key: key, productId: productId }
                }));

                plp.domUtils.showToast("Added to cart");
            },

            variantChanged: function (productId, newVariantId) {
                plp.state.pickedVariants[productId] = newVariantId;

                var product = plp.utility.productById(productId);
                if (!product) return;

                var variant = plp.utility.variantById(product, newVariantId);
                if (variant) plp.render.cardPrice(productId, variant);

            },

            stepQty: function (key, delta) {
                var entry = plp.state.cart.get(key);
                if (!entry) return;

                var next = entry.qty + delta;

                if (next <= 0) {
                    plp.state.cart.delete(key);
                } else {
                    entry.qty = next;
                }

                document.dispatchEvent(new CustomEvent("plp:cartUpdated", {
                    detail: { action: "step", key: key, newQty: next }
                }));
            },

            removeItem: function (key) {
                plp.state.cart.delete(key);

                document.dispatchEvent(new CustomEvent("plp:cartUpdated", {
                    detail: { action: "remove", key: key }
                }));
            },

            openDrawer: function () {
                plp.state.lastFocusedElement = document.activeElement;
                plp.state.drawerOpen = true;
                plp.domUtils.syncDrawer();
            },

            closeDrawer: function () {
                plp.state.drawerOpen = false;
                plp.domUtils.syncDrawer();
                if (plp.state.lastFocusedElement) {
                    plp.state.lastFocusedElement.focus();
                }
            },

            checkout: function () {

                alert("Checkout stub — would redirect to /checkout");
            }
        },


        domUtils: {

            syncDrawer: function () {
                var drawer = document.querySelector(plp.selectors.drawer);
                var scrim = document.querySelector(plp.selectors.scrim);
                if (!drawer || !scrim) return;

                if (plp.state.drawerOpen) {
                    drawer.classList.add("plpDrawer--open");
                    scrim.classList.add("plpScrim--show");

                    drawer.setAttribute("aria-hidden", "false");

                } else {
                    drawer.classList.remove("plpDrawer--open");
                    scrim.classList.remove("plpScrim--show");
                    drawer.setAttribute("aria-hidden", "true");
                }
            },

            showToast: function (msg) {
                var el = document.querySelector(plp.selectors.toast);
                if (!el) return;

                el.textContent = msg;
                el.classList.add("plpToast--show");


                clearTimeout(plp.state.toastTimeout);
                plp.state.toastTimeout = setTimeout(function () {
                    el.classList.remove("plpToast--show");
                }, plp.constants.TOAST_HIDE_DELAY);
            }
        },


        utility: {

            cartKey: function (productId, variantId) {
                return productId + plp.constants.KEY_SEP + variantId;
            },

            productById: function (id) {
                for (var i = 0; i < plp.state.products.length; i++) {
                    if (plp.state.products[i].id === id) return plp.state.products[i];
                }
                return null;
            },

            variantById: function (product, variantId) {
                for (var i = 0; i < product.variants.length; i++) {
                    if (product.variants[i].id === variantId) return product.variants[i];
                }
                return product.variants[0];
            },

            totalQty: function () {
                var n = 0;
                plp.state.cart.forEach(function (entry) { n += entry.qty; });
                return n;
            },

            money: function (pence) {
                return "₹" + pence.toLocaleString("en-IN");
            }
        },


        bootstrap: function () {


            plp.state.products = window.shopifyLiquidValuesPLP || [];


            plp.state.products.forEach(function (p) {
                plp.state.pickedVariants[p.id] = p.variants[0].id;
            });
            plp.render.drawerShell();
            plp.render.grid();
            plp.render.cartContents();
            plp.render.badge();

            var toast = document.createElement("div");
            toast.className = "plpToast";
            toast.setAttribute("role", "status");
            toast.setAttribute("aria-live", "polite");
            document.body.appendChild(toast);

            document.addEventListener("click", function (e) {
                var t = e.target;


                var addBtn = t.closest("[data-addbtn]");
                if (addBtn) {
                    plp.handlers.addToCart(addBtn.dataset.pid);
                    return;
                }


                if (t.matches("[data-step]")) {
                    var delta = parseInt(t.dataset.step, 10);
                    plp.handlers.stepQty(t.dataset.ckey, delta);
                    return;
                }


                var removeBtn = t.closest("[data-removebtn]");
                if (removeBtn) {
                    plp.handlers.removeItem(removeBtn.dataset.ckey);
                    return;
                }

                var cartToggle = t.closest(".plpCartToggle");
                if (cartToggle) {
                    plp.handlers.openDrawer();
                    return;
                }


                if (t.closest("[data-closebtn]")) {
                    plp.handlers.closeDrawer();
                    return;
                }

                if (t.matches("[data-scrim]")) {
                    plp.handlers.closeDrawer();
                    return;
                }

                if (t.matches("[data-checkoutbtn]")) {
                    plp.handlers.checkout();
                    return;
                }
            });

            document.addEventListener("change", function (e) {
                var t = e.target;
                if (t.matches("[data-vpick]")) {
                    plp.handlers.variantChanged(t.dataset.pid, t.value);
                }
            });

            document.addEventListener("keydown", function (e) {
                if (e.key === "Escape" && plp.state.drawerOpen) {
                    plp.handlers.closeDrawer();
                }
            });


            document.addEventListener("plp:cartUpdated", function () {
                plp.render.cartContents();
                plp.render.badge();
            });
        }
    };

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", function () { plp.bootstrap(); });
    } else {
        plp.bootstrap();
    }

})();

