document.addEventListener("DOMContentLoaded", () => {
        // CONFIG: replace with your real contact details
        const PHONE_NUMBER = "+919999999999"; // international format with +
        const EMAIL = "motherlyfoods@example.com";

        // Products - filenames must exist in images/ folder
        const products = [
          {
            id: "gur_patti",
            name: "Gur Patti",
            desc: "Traditional jaggery candy",
            price: 150,
            gallery: ["images/gur_patti.jpeg"],
          },
          {
            id: "til_ladoo",
            name: "Til Ladoo",
            desc: "Sesame & jaggery laddoo",
            price: 140,
            gallery: ["images/til_ladoo.jpeg"],
          },
          {
            id: "gol_mathri",
            name: "Gol Mathri",
            desc: "Punjabi mathri",
            price: 180,
            gallery: ["images/gol_mathri.jpeg"],
          },
          {
            id: "besan_ladoo",
            name: "Besan Ladoo",
            desc: "Classic besan laddoo",
            price: 160,
            gallery: ["images/besan_ladoo.jpeg"],
          },
          {
            id: "namak_pare",
            name: "Namak Pare",
            desc: "Long soft mathri",
            price: 180,
            gallery: ["images/namak_pare.jpeg"],
          },
          {
            id: "achari_mathri",
            name: "Achari Mathri",
            desc: "Pickled-spice mathri",
            price: 190,
            gallery: ["images/achari_mathri.jpeg"],
          },
          {
            id: "masala_mathri",
            name: "Masala Mathri",
            desc: "Spiced savory mathri",
            price: 190,
            gallery: ["images/masala_mathri.jpeg"],
          },
          {
            id: "shakar_para",
            name: "Shakar Para",
            desc: "Sweet fried shakar para",
            price: 170,
            gallery: ["images/shakar_para.jpeg"],
          },
          {
            id: "moong_dal_namkeen",
            name: "Moong Dal Namkeen",
            desc: "Crispy moong dal namkeen",
            price: 130,
            gallery: ["images/moong_dal_namkeen.jpeg", "images/shakar_para.jpeg", "images/masala_mathri.jpeg"],
          },
        ];

        // Elements
        const productsGrid = document.getElementById("products-grid");
        const cartBtn = document.getElementById("cart-btn");
        const cartCountElm = document.getElementById("cart-count");
        const shopPage = document.getElementById("shop-page");
        const cartPage = document.getElementById("cart-page");
        const cartContent = document.getElementById("cart-content");
        const orderWsBtn = document.getElementById("order-ws");
        const orderMailBtn = document.getElementById("order-mail");
        const continueShopBtn = document.getElementById("continue-shop");

        const lightbox = document.getElementById("lightbox");
        const lbImage = document.getElementById("lb-image");
        const lbClose = document.getElementById("lb-close");
        const lbPrev = document.getElementById("lb-prev");
        const lbNext = document.getElementById("lb-next");

        // state
        let cart = loadCart();
        let lbProductIndex = 0;
        let lbSlideIndex = 0;
        let touchStartX = null;

        function renderProducts() {
          productsGrid.innerHTML = "";
          products.forEach((p, idx) => {
            const el = document.createElement("article");
            el.className = "card";
            el.innerHTML = `\n          <img data-prod-index="${idx}" src="${p.gallery[0]}" alt="${p.name}">\n          <div class=\"card-body\">\n            <h3>${p.name}</h3>\n            <p class=\"muted\">${p.desc}</p>\n            <div class=\"price-row\">\n              <div class=\"price\">₹${p.price}</div>\n              <div style=\"display:flex;gap:.5rem\">\n                <button class=\"btn order-now\" data-idx=\"${idx}\">Order</button>\n                <button class=\"btn add-cart\" data-id=\"${p.id}\">Add</button>\n              </div>\n            </div>\n          </div>`;
            productsGrid.appendChild(el);
          });
        }

        // cart helpers
        function saveCart() {
          try {
            localStorage.setItem("mf_cart", JSON.stringify(cart));
          } catch (e) {}
        }
        function loadCart() {
          try {
            const raw = localStorage.getItem("mf_cart");
            return raw ? JSON.parse(raw) : [];
          } catch (e) {
            return [];
          }
        }
        function cartItemCount() {
          return cart.reduce((s, i) => s + i.qty, 0);
        }
        function findCartItem(id) {
          return cart.find((it) => it.id === id);
        }

        function updateCartUI() {
          cartCountElm.textContent = cartItemCount();
          saveCart();
        }
        function addToCart(productId, qty = 1) {
          const existing = findCartItem(productId);
          if (existing) existing.qty += qty;
          else cart.push({ id: productId, qty });
          updateCartUI();
          flash("Added to cart");
        }

        function renderCartPage() {
          if (cart.length === 0) {
            cartContent.innerHTML = "<p><em>Your cart is empty.</em></p>";
            return;
          }
          const rows = cart
            .map((it) => {
              const p = products.find((pr) => pr.id === it.id);
              const lineTotal = p.price * it.qty;
              return `<tr>\n<td style=\"text-align:left\">${p.name}</td>\n<td>₹${p.price}</td>\n<td>\n <button class=\"qty-btn dec\" data-id=\"${p.id}\">−</button>\n <span style=\"margin:0 .6rem\">${it.qty}</span>\n <button class=\"qty-btn inc\" data-id=\"${p.id}\">+</button>\n</td>\n<td>₹${lineTotal}</td>\n<td><button class=\"qty-btn remove\" data-id=\"${p.id}\">Remove</button></td>\n</tr>`;
            })
            .join("");
          const total = cart.reduce((s, it) => {
            const p = products.find((pr) => pr.id === it.id);
            return s + p.price * it.qty;
          }, 0);
          cartContent.innerHTML = `<div style="overflow:auto"><table><thead><tr><th>Product</th><th>Price</th><th>Qty</th><th>Total</th><th></th></tr></thead><tbody>${rows}</tbody></table></div><div style="margin-top:0.8rem;font-weight:700">Grand Total: ₹${total}</div>`;
          // attach handlers
          cartContent.querySelectorAll(".inc").forEach((btn) =>
            btn.addEventListener("click", () => {
              const id = btn.dataset.id;
              const item = findCartItem(id);
              if (item) {
                item.qty++;
                saveCart();
                renderCartPage();
                updateCartUI();
              }
            })
          );
          cartContent.querySelectorAll(".dec").forEach((btn) =>
            btn.addEventListener("click", () => {
              const id = btn.dataset.id;
              const item = findCartItem(id);
              if (item) {
                item.qty = Math.max(1, item.qty - 1);
                saveCart();
                renderCartPage();
                updateCartUI();
              }
            })
          );
          cartContent.querySelectorAll(".remove").forEach((btn) =>
            btn.addEventListener("click", () => {
              const id = btn.dataset.id;
              cart = cart.filter((it) => it.id !== id);
              saveCart();
              renderCartPage();
              updateCartUI();
            })
          );
        }

        function showCartPage() {
          shopPage.style.display = "none";
          cartPage.style.display = "block";
          renderCartPage();
          window.scrollTo({ top: 0, behavior: "smooth" });
        }
        function showShopPage() {
          cartPage.style.display = "none";
          shopPage.style.display = "block";
          window.scrollTo({ top: 0, behavior: "smooth" });
        }
        function scrollToProducts() {
          window.scrollTo({
            top: productsGrid.getBoundingClientRect().top + window.scrollY - 70,
            behavior: "smooth",
          });
        }

        function orderViaWhatsApp() {
          if (cart.length === 0) {
            alert("Cart is empty");
            return;
          }
          const lines = cart.map((it) => {
            const p = products.find((pr) => pr.id === it.id);
            return `${p.name} x ${it.qty} = ₹${p.price * it.qty}`;
          });
          const total = cart.reduce((s, it) => {
            const p = products.find((pr) => pr.id === it.id);
            return s + p.price * it.qty;
          }, 0);
          const message = `Hello, I'd like to place an order from Motherly Foods:\n\n${lines.join(
            "\n"
          )}\n\nTotal: ₹${total}\n\nName:\nAddress:\nPhone:`;
          const url = `https://wa.me/${PHONE_NUMBER.replace(
            /\D/g,
            ""
          )}?text=${encodeURIComponent(message)}`;
          window.open(url, "_blank");
        }
        function orderViaEmail() {
          if (cart.length === 0) {
            alert("Cart is empty");
            return;
          }
          const lines = cart.map((it) => {
            const p = products.find((pr) => pr.id === it.id);
            return `${p.name} x ${it.qty} = ₹${p.price * it.qty}`;
          });
          const total = cart.reduce((s, it) => {
            const p = products.find((pr) => pr.id === it.id);
            return s + p.price * it.qty;
          }, 0);
          const subject = "Order from Motherly Foods";
          const body = `Hello,\n\nI would like to order:\n\n${lines.join(
            "\n"
          )}\n\nTotal: ₹${total}\n\nName:\nAddress:\nPhone:`;
          window.location.href = `mailto:${encodeURIComponent(
            EMAIL
          )}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(
            body
          )}`;
        }

        // LIGHTBOX
        function openLightbox(prodIndex, slideIndex = 0) {
          lbProductIndex = prodIndex;
          lbSlideIndex = slideIndex;
          lbImage.src = products[prodIndex].gallery[slideIndex];
          lightbox.style.display = "flex";
          lightbox.setAttribute("aria-hidden", "false");
        }
        function closeLightbox() {
          lightbox.style.display = "none";
          lightbox.setAttribute("aria-hidden", "true");
          lbImage.src = "";
        }
        function changeSlide(delta) {
          const gallery = products[lbProductIndex].gallery;
          lbSlideIndex =
            (lbSlideIndex + delta + gallery.length) % gallery.length;
          lbImage.src = gallery[lbSlideIndex];
        }

        // simple flash
        function flash(msg) {
          const el = document.createElement("div");
          el.textContent = msg;
          Object.assign(el.style, {
            position: "fixed",
            right: "16px",
            top: "64px",
            background: "#222",
            color: "#fff",
            padding: "8px 12px",
            borderRadius: "8px",
            zIndex: 210,
            opacity: 0,
            transition: "opacity .2s",
          });
          document.body.appendChild(el);
          requestAnimationFrame(() => (el.style.opacity = "1"));
          setTimeout(() => {
            el.style.opacity = "0";
            setTimeout(() => el.remove(), 250);
          }, 1000);
        }

        // events
        productsGrid.addEventListener("click", (ev) => {
          const img = ev.target.closest("img[data-prod-index]");
          if (img) {
            openLightbox(Number(img.dataset.prodIndex), 0);
            return;
          }
          const addBtn = ev.target.closest(".add-cart");
          if (addBtn) {
            addToCart(addBtn.dataset.id, 1);
            return;
          }
          const orderBtn = ev.target.closest(".order-now");
          if (orderBtn) {
            const idx = Number(orderBtn.dataset.idx);
            const p = products[idx];
            const msg = `Hello, I would like to order:\n${p.name} x 1 = ₹${p.price}\n\nName:\nAddress:\nPhone:`;
            const url = `https://wa.me/${PHONE_NUMBER.replace(
              /\D/g,
              ""
            )}?text=${encodeURIComponent(msg)}`;
            window.open(url, "_blank");
            return;
          }
        });

        cartBtn.addEventListener("click", showCartPage);
        continueShopBtn.addEventListener("click", showShopPage);
        orderWsBtn.addEventListener("click", orderViaWhatsApp);
        orderMailBtn.addEventListener("click", orderViaEmail);
        lbClose.addEventListener("click", closeLightbox);
        lbPrev.addEventListener("click", () => changeSlide(-1));
        lbNext.addEventListener("click", () => changeSlide(1));
        lightbox.addEventListener("click", (e) => {
          if (e.target === lightbox) closeLightbox();
        });
        document.addEventListener("keydown", (e) => {
          if (lightbox.style.display === "flex") {
            if (e.key === "ArrowLeft") changeSlide(-1);
            if (e.key === "ArrowRight") changeSlide(1);
            if (e.key === "Escape") closeLightbox();
          }
        });

        // touch for lb
        lbImage.addEventListener("touchstart", (e) => {
          touchStartX = e.changedTouches[0].clientX;
        });
        lbImage.addEventListener("touchend", (e) => {
          if (touchStartX === null) return;
          const dx = e.changedTouches[0].clientX - touchStartX;
          if (Math.abs(dx) > 50) {
            if (dx < 0) changeSlide(1);
            else changeSlide(-1);
          }
          touchStartX = null;
        });

        // init
        renderProducts();
        updateCartUI();
        if (location.hash === "#cart") showCartPage();

        // expose for debug
        window.MF = {
          products,
          cart,
          addToCart,
          openLightbox,
          showCartPage,
          showShopPage,
        };
      }); // DOMContentLoaded