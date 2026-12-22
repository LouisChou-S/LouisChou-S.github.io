// 1. 複製到剪貼簿功能（含 fallback）
function copyToClipboard(text, type) {
    const showSuccess = () => {
        const toast = document.getElementById("toast");
        if (toast) {
            toast.innerText = type ? (type + " 已成功複製：" + text) : ("已複製：" + text);
            toast.className = "show";
            clearTimeout(window.__toastTimer);
            window.__toastTimer = setTimeout(() => {
                toast.className = toast.className.replace("show", "").trim();
            }, 2800);
        }
    };

    if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(showSuccess).catch(() => {
            fallbackCopyText(text);
            showSuccess();
        });
    } else {
        fallbackCopyText(text);
        showSuccess();
    }
}

function fallbackCopyText(text) {
    const textarea = document.createElement("textarea");
    textarea.value = text;
    textarea.style.position = "fixed";
    textarea.style.opacity = "0";
    document.body.appendChild(textarea);
    textarea.select();
    try {
        document.execCommand("copy");
    } catch (e) {
        // ignore
    }
    document.body.removeChild(textarea);
}

// 2. 右下角按鈕：平滑滾動回到網頁最上方
function scrollToTop() {
    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });
}

// 3. 固定橫幅輪播邏輯 (支援自動切換、左右手動切換與圓點切換)
let currentSlide = 0;
let slideInterval;

function showSlide(index) {
    const slides = document.querySelectorAll(".carousel-slide");
    const dots = document.querySelectorAll(".carousel-dot");
    if (slides.length === 0) return;

    slides[currentSlide].classList.remove("active");
    if (dots[currentSlide]) dots[currentSlide].classList.remove("active");

    currentSlide = (index + slides.length) % slides.length;

    slides[currentSlide].classList.add("active");
    if (dots[currentSlide]) dots[currentSlide].classList.add("active");
}

function changeSlide(direction) {
    showSlide(currentSlide + direction);
    resetTimer();
}

function goToSlide(index) {
    showSlide(index);
    resetTimer();
}

function startTimer() {
    clearInterval(slideInterval);
    slideInterval = setInterval(() => {
        showSlide(currentSlide + 1);
    }, 6000);
}

function resetTimer() {
    clearInterval(slideInterval);
    startTimer();
}

// 4. 整理線上需求評估表單摘要文字
function buildInquirySummary() {
    const name = (document.getElementById("clientName")?.value || "").trim() || "（未填寫）";
    const contact = (document.getElementById("clientContact")?.value || "").trim() || "（未填寫）";
    const moduleType = document.getElementById("moduleType")?.value || "";
    const tagScale = document.getElementById("tagScale")?.value || "";
    const note = (document.getElementById("projectNote")?.value || "").trim() || "（尚未填寫詳細說明）";

    return [
        "【Minen SCADA / iFIX 專案需求評估】",
        "聯絡人 / 公司：" + name,
        "聯繫方式：" + contact,
        "需求模組類型：" + moduleType,
        "預估點位數規模：" + tagScale,
        "需求簡述：" + note
    ].join("\n");
}

// 5. 初始化所有互動功能
document.addEventListener("DOMContentLoaded", function () {
    // 手機版漢堡選單
    const mobileMenu = document.getElementById("mobile-menu");
    const navMenu = document.getElementById("navMenu");

    if (mobileMenu && navMenu) {
        const toggleNav = () => navMenu.classList.toggle("active");
        mobileMenu.addEventListener("click", toggleNav);
        mobileMenu.addEventListener("keydown", (e) => {
            if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                toggleNav();
            }
        });

        // 點擊選單連結後自動收合（手機版體驗優化）
        navMenu.querySelectorAll("a").forEach((link) => {
            link.addEventListener("click", () => {
                if (navMenu.classList.contains("active")) {
                    navMenu.classList.remove("active");
                }
            });
        });
    }

    // 啟動 Banner 自動輪播
    const slides = document.querySelectorAll(".carousel-slide");
    if (slides.length > 0) {
        startTimer();
        const banner = document.getElementById("carouselBanner");
        if (banner) {
            banner.addEventListener("mouseenter", () => clearInterval(slideInterval));
            banner.addEventListener("mouseleave", () => startTimer());
        }
    }

    // 互動 SCADA 冰水機房 Demo 邏輯
    const btnToggle = document.getElementById("btnTogglePump");
    const btnAlarm = document.getElementById("btnTriggerAlarm");
    const btnReset = document.getElementById("btnResetAlarm");
    const badge = document.getElementById("statusBadge");
    const alarmBox = document.getElementById("alarmBox");
    const valLoad = document.getElementById("valLoad");
    const valAmp = document.getElementById("valAmp");
    const valFlow = document.getElementById("valFlow");
    const valPress = document.getElementById("valPress");
    const valTempOut = document.getElementById("valTempOut");

    if (btnToggle && btnAlarm && btnReset && badge && alarmBox) {
        let isRunning = true;

        btnToggle.addEventListener("click", () => {
            isRunning = !isRunning;
            if (isRunning) {
                badge.className = "status-pill status-running font-mono-tech";
                badge.innerHTML = '<span class="pill-dot"></span> RUNNING';
                valLoad.textContent = "82%";
                valAmp.textContent = "245 A";
                valFlow.textContent = "180 LPM";
                valTempOut.innerHTML = '7.2 <span class="console-unit">°C</span>';
            } else {
                badge.className = "status-pill status-stopped font-mono-tech";
                badge.innerHTML = '<span class="pill-dot"></span> STOPPED';
                valLoad.textContent = "0%";
                valAmp.textContent = "0 A";
                valFlow.textContent = "0 LPM";
                valTempOut.innerHTML = '11.8 <span class="console-unit">°C</span>';
            }
        });

        btnAlarm.addEventListener("click", () => {
            alarmBox.className = "alarm-log-box alarm-warn font-mono-tech";
            alarmBox.textContent = "[WARN] CH-01 冷凝壓力過高 (11.2 bar) — 已自動觸發 GSM / LINE 行動告警推播";
            valPress.textContent = "11.2 bar";
            valPress.className = "tile-val font-mono-tech text-amber";
        });

        btnReset.addEventListener("click", () => {
            alarmBox.className = "alarm-log-box alarm-ok font-mono-tech";
            alarmBox.textContent = "[OK] 目前無未確認之異常警報";
            valPress.textContent = "8.4 bar";
            valPress.className = "tile-val font-mono-tech";
        });
    }

    // 線上專案需求評估表單（串接 Formspree AJAX 自動寄信，並保留 LINE 摘要複製輔助）
    const inquiryForm = document.getElementById("inquiryForm");
    const btnSubmitInquiry = document.getElementById("btnSubmitInquiry");
    const btnCopyInquiry = document.getElementById("btnCopyInquiry");
    const formFeedback = document.getElementById("formFeedback");

    if (inquiryForm && formFeedback) {
        inquiryForm.addEventListener("submit", async (e) => {
            e.preventDefault();

            const name = (document.getElementById("clientName")?.value || "").trim();
            const contact = (document.getElementById("clientContact")?.value || "").trim();
            const moduleType = document.getElementById("moduleType")?.value || "SCADA 系統整合";
            const subjectInput = document.getElementById("formSubject");

            if (subjectInput) {
                subjectInput.value = "【Minen 官網詢價】" + moduleType + (name ? " - " + name : "");
            }

            const formData = new FormData(inquiryForm);
            // 若客戶留下的聯繫方式是 Email，自動帶入 _replyto 方便在 Gmail 直接回覆
            if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contact)) {
                formData.set("_replyto", contact);
            }

            const originalBtnText = btnSubmitInquiry ? btnSubmitInquiry.textContent : "送出需求評估表單";
            if (btnSubmitInquiry) {
                btnSubmitInquiry.disabled = true;
                btnSubmitInquiry.textContent = "傳送中，請稍候...";
            }

            formFeedback.classList.add("hidden");
            formFeedback.classList.remove("is-error");

            try {
                const response = await fetch(inquiryForm.action, {
                    method: "POST",
                    body: formData,
                    headers: {
                        "Accept": "application/json"
                    }
                });

                if (response.ok) {
                    formFeedback.textContent = "感謝您的填寫！專案需求已成功送出至 Minen 團隊，我將儘速透過您留下的方式聯繫評估與報價。";
                    formFeedback.classList.remove("hidden");
                    inquiryForm.reset();

                    const toast = document.getElementById("toast");
                    if (toast) {
                        toast.innerText = "專案需求評估已成功送出！";
                        toast.className = "show";
                        clearTimeout(window.__toastTimer);
                        window.__toastTimer = setTimeout(() => {
                            toast.className = toast.className.replace("show", "").trim();
                        }, 3000);
                    }
                } else {
                    const data = await response.json().catch(() => null);
                    const errDetail = data && Array.isArray(data.errors)
                        ? data.errors.map((err) => err.message).join("、")
                        : "";
                    throw new Error(errDetail || "伺服器回應異常");
                }
            } catch (err) {
                const summary = buildInquirySummary();
                copyToClipboard(summary, "專案需求摘要");
                formFeedback.classList.add("is-error");
                formFeedback.textContent = "線上送出暫時發生異常，已自動為您複製需求摘要至剪貼簿！您可直接加左側 LINE 貼上傳送，或寄信至 MinenSystem@gmail.com。";
                formFeedback.classList.remove("hidden");
            } finally {
                if (btnSubmitInquiry) {
                    btnSubmitInquiry.disabled = false;
                    btnSubmitInquiry.textContent = originalBtnText;
                }
            }
        });
    }

    if (btnCopyInquiry && formFeedback) {
        btnCopyInquiry.addEventListener("click", () => {
            const summary = buildInquirySummary();
            copyToClipboard(summary, "專案需求摘要");
            formFeedback.classList.remove("is-error");
            formFeedback.textContent = "已複製標準格式的需求摘要！現在可直接加左側 LINE 好友並貼上傳送，我將儘速回覆評估與報價。";
            formFeedback.classList.remove("hidden");
        });
    }
});
