// main.js
document.addEventListener("DOMContentLoaded", function () {
  /* --------------------
     Mobile Menu Toggle
  -------------------- */
  const mobileToggle = document.querySelector(".mobile-toggle");
  const mainNav = document.querySelector(".main-nav");

  if (mobileToggle && mainNav) {
    mobileToggle.addEventListener("click", function () {
      this.classList.toggle("active");
      mainNav.classList.toggle("active");
    });
  }

  // Close mobile menu on link click
  document.querySelectorAll(".main-nav a").forEach((link) => {
    link.addEventListener("click", () => {
      mobileToggle.classList.remove("active");
      mainNav.classList.remove("active");
    });
  });

  /* --------------------
     Header Scroll Effect
  -------------------- */
  const header = document.querySelector(".header");
  window.addEventListener("scroll", () => {
    header.classList.toggle("scrolled", window.scrollY > 100);
  });

  /* --------------------
     Stats Counter Animation
  -------------------- */
  const statNumbers = document.querySelectorAll(".stat-number");
  let counted = false;

  function animateStats() {
    if (counted) return;
    const statsSection = document.querySelector(".stats");
    if (!statsSection) return;

    const statsTop = statsSection.getBoundingClientRect().top;
    if (statsTop < window.innerHeight - 100) {
      counted = true;

      statNumbers.forEach((stat) => {
        const target = parseInt(stat.dataset.count, 10);
        const duration = 2000;
        const frameDuration = 1000 / 60;
        const totalFrames = Math.round(duration / frameDuration);
        let frame = 0;

        const counter = setInterval(() => {
          frame++;
          const progress = frame / totalFrames;
          stat.textContent = Math.round(target * progress);

          if (frame === totalFrames) {
            clearInterval(counter);
            stat.textContent = target;
          }
        }, frameDuration);
      });
    }
  }

  window.addEventListener("scroll", animateStats);
  animateStats();

  /* --------------------
     Testimonial Slider
  -------------------- */
  const testimonials = document.querySelectorAll(".testimonial");
  const testimonialControls = document.querySelector(".testimonial-controls");
  let currentTestimonial = 0;

  if (testimonials.length > 1 && testimonialControls) {
    function showTestimonial(index) {
      testimonials.forEach((t) => t.classList.remove("active"));
      testimonialControls
        .querySelectorAll(".testimonial-control")
        .forEach((c) => c.classList.remove("active"));

      testimonials[index].classList.add("active");
      testimonialControls.children[index].classList.add("active");
      currentTestimonial = index;
    }

    for (let i = 0; i < testimonials.length; i++) {
      const btn = document.createElement("button");
      btn.classList.add("testimonial-control");
      if (i === 0) btn.classList.add("active");
      btn.addEventListener("click", () => showTestimonial(i));
      testimonialControls.appendChild(btn);
    }

    setInterval(() => {
      currentTestimonial = (currentTestimonial + 1) % testimonials.length;
      showTestimonial(currentTestimonial);
    }, 5000);

    showTestimonial(0);
  }

  /* --------------------
     Notification Helper
  -------------------- */
  function showPopup(message, type = "success") {
    const popup = document.createElement("div");
    popup.classList.add("popup-message");
    popup.textContent = message;

    // Basic styles
    popup.style.position = "fixed";
    popup.style.top = "20px";
    popup.style.right = "20px";
    popup.style.padding = "12px 20px";
    popup.style.borderRadius = "6px";
    popup.style.color = "#fff";
    popup.style.fontWeight = "500";
    popup.style.zIndex = "1000";
    popup.style.boxShadow = "0 4px 6px rgba(0,0,0,0.2)";
    popup.style.background = type === "success" ? "#4CAF50" : "#F44336";

    document.body.appendChild(popup);

    setTimeout(() => {
      popup.remove();
    }, 4000);
  }
/* --------------------
   Contact Form
-------------------- */
const contactForm = document.getElementById("contactForm");
if (contactForm) {
  const submitBtn = contactForm.querySelector('button[type="submit"]');

  contactForm.addEventListener("submit", function (e) {
    e.preventDefault();

    let isValid = true;
    const requiredFields = this.querySelectorAll("[required]");

    requiredFields.forEach((field) => {
      if (!field.value.trim()) {
        isValid = false;
        field.style.borderColor = "red";
      } else {
        field.style.borderColor = "";
      }
    });

    if (!isValid) {
      showPopup("❌ Please fill all required fields", "error");
      return;
    }

    const originalBtnText = submitBtn.textContent;
    submitBtn.textContent = "Sending...";
    submitBtn.disabled = true;

    // Collect form data
    const name = document.getElementById("name").value.trim();
    const email = document.getElementById("email").value.trim();
    const phone = document.getElementById("phone").value.trim();
    const service = document.getElementById("service").value.trim();
    const message = document.getElementById("message").value.trim();

    // Format WhatsApp message
    const whatsappMessage =
      `Hello 👋,%0A%0A` +
      `New contact form submission:%0A` +
      `------------------------%0A` +
      `👤 Name: ${name}%0A` +
      `📧 Email: ${email}%0A` +
      `📞 Phone: ${phone || "N/A"}%0A` +
      `🛠 Service: ${service}%0A` +
      `💬 Message:%0A${message}`;

    // WhatsApp number
    const phoneNumber = "+254705544528";

    // Build WhatsApp link
    const whatsappURL = `https://wa.me/${phoneNumber}?text=${whatsappMessage}`;

    // Open WhatsApp silently in new tab
    window.open(whatsappURL, "_blank");

    // Simulate sending + show popup
    setTimeout(() => {
      contactForm.reset();
      submitBtn.textContent = originalBtnText;
      submitBtn.disabled = false;
      showPopup("✅ Message sent successfully!", "success");
    }, 1500);
  });
}


  /* --------------------
     Back to Top Button
  -------------------- */
  const backToTop = document.createElement("a");
  backToTop.href = "#home";
  backToTop.classList.add("back-to-top");
  backToTop.innerHTML = '<i class="fas fa-arrow-up"></i>';
  document.body.appendChild(backToTop);

  window.addEventListener("scroll", () => {
    backToTop.classList.toggle("visible", window.scrollY > 500);
  });

  /* --------------------
     Smooth Scrolling
  -------------------- */
  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener("click", function (e) {
      if (this.getAttribute("href") === "#") return;

      const targetId = this.getAttribute("href");
      if (targetId.startsWith("#")) {
        e.preventDefault();
        const targetElement = document.querySelector(targetId);

        if (targetElement) {
          const headerHeight = document.querySelector(".header").offsetHeight;
          const targetPosition =
            targetElement.getBoundingClientRect().top +
            window.pageYOffset -
            headerHeight;

          window.scrollTo({
            top: targetPosition,
            behavior: "smooth",
          });
        }
      }
    });
  });

  /* --------------------
     Lazy Loading Images
  -------------------- */
  if ("IntersectionObserver" in window) {
    const lazyImages = document.querySelectorAll("img[data-src]");
    const imageObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const img = entry.target;
          img.src = img.dataset.src;
          if (img.dataset.srcset) img.srcset = img.dataset.srcset;
          img.removeAttribute("data-src");
          img.removeAttribute("data-srcset");
          imageObserver.unobserve(img);
        }
      });
    });
    lazyImages.forEach((img) => imageObserver.observe(img));
  }

  /* --------------------
     Animate on Scroll
  -------------------- */
  if ("IntersectionObserver" in window) {
    const animateElements = document.querySelectorAll(
      ".service-card, .value-card, .industry-item, .insight-card"
    );
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("animate-in");
          }
        });
      },
      { threshold: 0.1 }
    );
    animateElements.forEach((el) => observer.observe(el));
  }
});
