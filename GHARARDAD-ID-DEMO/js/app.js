
// منوی موبایل
const menuToggle = document.getElementById("menuToggle");
const nav = document.querySelector(".nav");

if (menuToggle && nav) {
    menuToggle.addEventListener("click", () => {
        nav.classList.toggle("show");
        menuToggle.textContent = nav.classList.contains("show") ? "✕" : "☰";
    });

    nav.querySelectorAll("a").forEach(link => {
        link.addEventListener("click", () => {
            nav.classList.remove("show");
            menuToggle.textContent = "☰";
        });
    });
}

// ثبت درخواست تماس آزمایشی
const contactForm = document.getElementById("contactForm");

if (contactForm) {
    contactForm.addEventListener("submit", function(event) {
        event.preventDefault();

        const name = document.getElementById("contactName").value.trim();
        const phone = document.getElementById("contactPhone").value.trim();
        const message = document.getElementById("contactMessage");

        const phoneRegex = /^09\d{9}$/;

        if (name.length < 2) {
            message.style.color = "#dc3545";
            message.textContent = "لطفاً نام خود را صحیح وارد کنید.";
            return;
        }

        if (!phoneRegex.test(phone)) {
            message.style.color = "#dc3545";
            message.textContent = "شماره موبایل باید ۱۱ رقم و با 09 شروع شود.";
            return;
        }

        const requests = JSON.parse(
            localStorage.getItem("gharardad_contact_requests") || "[]"
        );

        requests.push({
            id: "CALL-" + Date.now(),
            name: name,
            phone: phone,
            date: new Date().toLocaleString("fa-IR"),
            status: "جدید",
            note: ""
        });

        localStorage.setItem(
            "gharardad_contact_requests",
            JSON.stringify(requests)
        );

        message.style.color = "#24965b";
        message.textContent = "درخواست شما در نسخه نمایشی با موفقیت ثبت شد.";

        contactForm.reset();
    });
}
// ======================================
// ثبت سفارش و تولید کد رهگیری
// ======================================

const serviceButtons = document.querySelectorAll(".select-service");
const serviceFormBox = document.getElementById("serviceFormBox");
const orderForm = document.getElementById("orderForm");
const cancelOrder = document.getElementById("cancelOrder");

serviceButtons.forEach(button => {
    button.addEventListener("click", () => {
        const service = button.dataset.service;

        document.getElementById("serviceName").value = service;
        document.getElementById("selectedServiceTitle").textContent = service;

        serviceFormBox.style.display = "block";
        serviceFormBox.scrollIntoView({
            behavior: "smooth",
            block: "start"
        });
    });
});

if (cancelOrder) {
    cancelOrder.addEventListener("click", () => {
        orderForm.reset();
        serviceFormBox.style.display = "none";
    });
}

if (orderForm) {
    orderForm.addEventListener("submit", function(event) {
        event.preventDefault();

        const name = document.getElementById("customerName").value.trim();
        const phone = document.getElementById("customerPhone").value.trim();
        const nationalCode = document.getElementById("nationalCode").value.trim();
        const address = document.getElementById("propertyAddress").value.trim();
        const description = document.getElementById("orderDescription").value.trim();
        const service = document.getElementById("serviceName").value;

        const message = document.getElementById("orderMessage");

        if (!/^09\d{9}$/.test(phone)) {
            message.textContent = "لطفاً شماره موبایل معتبر وارد کنید.";
            message.style.color = "#dc3545";
            return;
        }

        const orders = JSON.parse(
            localStorage.getItem("gharardad_orders") || "[]"
        );

        const trackingCode =
            "GD-" + new Date().getFullYear() + "-" +
            Math.floor(10000 + Math.random() * 90000);

        const newOrder = {
            id: trackingCode,
            trackingCode: trackingCode,
            name: name,
            phone: phone,
            nationalCode: nationalCode,
            address: address,
            description: description,
            service: service,
            status: "ثبت اولیه",
            note: "درخواست شما با موفقیت ثبت شده است.",
            date: new Date().toLocaleString("fa-IR"),
            history: [
                {
                    status: "ثبت اولیه",
                    description: "درخواست شما ثبت شد.",
                    date: new Date().toLocaleString("fa-IR")
                }
            ]
        };

        orders.push(newOrder);

        localStorage.setItem(
            "gharardad_orders",
            JSON.stringify(orders)
        );

        message.style.color = "#198754";
        message.innerHTML = `
            درخواست شما با موفقیت ثبت شد.<br>
            کد رهگیری شما:
            <strong>${trackingCode}</strong>
        `;

        orderForm.reset();

        message.scrollIntoView({
            behavior: "smooth",
            block: "center"
        });
    });
}

// ======================================
// TRACKING SYSTEM - GHARARDADID
// ======================================

const trackingForm = document.getElementById("trackingForm");

if (trackingForm) {
    trackingForm.addEventListener("submit", function(event) {
        event.preventDefault();

        const code = document
            .getElementById("trackingCode")
            .value.trim()
            .toUpperCase();

        const message = document.getElementById("trackingMessage");
        const result = document.getElementById("trackingResult");

        const orders = JSON.parse(
            localStorage.getItem("gharardad_orders") || "[]"
        );

        const order = orders.find(item =>
            item.trackingCode.toUpperCase() === code
        );

        if (!order) {
            result.style.display = "none";
            message.textContent =
                "درخواستی با این کد رهگیری پیدا نشد. لطفاً کد را بررسی کنید.";
            return;
        }

        message.textContent = "";
        result.style.display = "block";

        // اطلاعات اصلی سفارش
        document.getElementById("resultCode").textContent =
            order.trackingCode;

        document.getElementById("resultName").textContent =
            order.name;

        document.getElementById("resultService").textContent =
            order.service;

        document.getElementById("resultDate").textContent =
            order.date;

        document.getElementById("resultStatus").textContent =
            order.status;

        document.getElementById("resultNote").textContent =
            order.note || "توضیحات جدیدی ثبت نشده است.";

        // نمایش مراحل
        const timeline = document.getElementById("trackingTimeline");

        timeline.innerHTML = "";

        const history = order.history || [];

        history.forEach((step, index) => {
            const item = document.createElement("div");
            item.className = "timeline-item completed";

            const title = document.createElement("h4");
            title.textContent = step.status;

            const description = document.createElement("p");
            description.textContent = step.description || "";

            const date = document.createElement("small");
            date.textContent = step.date || "";

            const dot = document.createElement("span");
            dot.className = "timeline-dot";

            item.appendChild(dot);
            item.appendChild(title);
            item.appendChild(description);
            item.appendChild(date);

            timeline.appendChild(item);
        });

        result.scrollIntoView({
            behavior: "smooth",
            block: "start"
        });
    });
}

/* ======================================
   LOGIN SYSTEM - GHARARDADID
   DEMO OTP: 123456
====================================== */

const phoneLoginForm = document.getElementById("phoneLoginForm");
const otpLoginForm = document.getElementById("otpLoginForm");

let demoLoginPhone = "";

if (phoneLoginForm) {
    phoneLoginForm.addEventListener("submit", function(event) {
        event.preventDefault();

        const phone = document.getElementById("loginPhone").value.trim();
        const message = document.getElementById("loginMessage");

        if (!/^09\d{9}$/.test(phone)) {
            message.textContent = "شماره موبایل معتبر وارد کنید.";
            return;
        }

        demoLoginPhone = phone;

        document.getElementById("otpPhoneDisplay").textContent = phone;

        document.getElementById("loginStepPhone").style.display = "none";
        document.getElementById("loginStepOtp").style.display = "block";

        document.getElementById("demoOtpHint").textContent =
            "کد تأیید آزمایشی شما: 123456";

        message.textContent = "";
    });
}

if (otpLoginForm) {
    otpLoginForm.addEventListener("submit", function(event) {
        event.preventDefault();

        const otp = document.getElementById("loginOtp").value.trim();
        const message = document.getElementById("loginMessage");

        if (otp !== "123456") {
            message.textContent = "کد تأیید اشتباه است.";
            return;
        }

        if (!demoLoginPhone) {
            message.textContent = "لطفاً ابتدا شماره موبایل خود را وارد کنید.";
            return;
        }

        localStorage.setItem("gharardad_current_user", JSON.stringify({
            phone: demoLoginPhone,
            loginDate: new Date().toLocaleString("fa-IR")
        }));

        window.location.href = "dashboard.html";
    });
}

const backToPhone = document.getElementById("backToPhone");

if (backToPhone) {
    backToPhone.addEventListener("click", function() {
        document.getElementById("loginStepOtp").style.display = "none";
        document.getElementById("loginStepPhone").style.display = "block";

        document.getElementById("loginMessage").textContent = "";
        document.getElementById("loginOtp").value = "";

        demoLoginPhone = "";
    });
}
/* ======================================
   CUSTOMER DASHBOARD - GHARARDADID
====================================== */

const customerOrdersContainer = document.getElementById("customerOrders");

if (customerOrdersContainer) {

    // بررسی کاربر واردشده
    const currentUser = JSON.parse(
        localStorage.getItem("gharardad_current_user") || "null"
    );

    // اگر کاربر وارد نشده باشد
    if (!currentUser || !currentUser.phone) {
        window.location.href = "login.html";
    } else {

        // نمایش شماره موبایل
        const userPhoneElement = document.getElementById("userPhone");

        if (userPhoneElement) {
            userPhoneElement.textContent = currentUser.phone;
        }

        // دریافت سفارش‌ها
        const allOrders = JSON.parse(
            localStorage.getItem("gharardad_orders") || "[]"
        );

        // فقط سفارش‌های همین کاربر
        const myOrders = allOrders.filter(order =>
            order.phone === currentUser.phone
        );

        // محاسبه آمار
        const totalOrders = myOrders.length;

        const completedOrders = myOrders.filter(order =>
            ["تکمیل‌شده", "تکمیل شده", "پایان‌یافته"].includes(order.status)
        ).length;

        const pendingOrders = totalOrders - completedOrders;

        document.getElementById("totalOrders").textContent = totalOrders;
        document.getElementById("pendingOrders").textContent = pendingOrders;
        document.getElementById("completedOrders").textContent = completedOrders;

        // نمایش سفارش‌ها
        if (myOrders.length > 0) {

            customerOrdersContainer.innerHTML = "";

            myOrders.slice().reverse().forEach(order => {

                const orderCard = document.createElement("div");
                orderCard.className = "customer-order-card";

                const info = document.createElement("div");
                info.className = "customer-order-info";

                const title = document.createElement("h3");
                title.textContent = order.service || "درخواست ثبت‌شده";

                const tracking = document.createElement("p");
                tracking.textContent = "کد پیگیری: " + order.trackingCode;

                const date = document.createElement("p");
                date.textContent = "تاریخ ثبت: " + order.date;

                const status = document.createElement("span");
                status.className = "customer-order-status";
                status.textContent = order.status || "در حال بررسی";

                info.appendChild(title);
                info.appendChild(tracking);
                info.appendChild(date);
                info.appendChild(status);

                const actions = document.createElement("div");
                actions.className = "customer-order-actions";

                const trackLink = document.createElement("a");
                trackLink.className = "order-track-btn";
                trackLink.href = "tracking.html?code=" + encodeURIComponent(order.trackingCode);
                trackLink.textContent = "پیگیری پرونده";

                actions.appendChild(trackLink);

                orderCard.appendChild(info);
                orderCard.appendChild(actions);

                customerOrdersContainer.appendChild(orderCard);
            });
        }
    }
}

// خروج از حساب کاربری
const logoutBtn = document.getElementById("logoutBtn");

if (logoutBtn) {
    logoutBtn.addEventListener("click", function () {
        localStorage.removeItem("gharardad_current_user");
        window.location.href = "login.html";
    });
}
/* ======================================
   ADMIN PANEL - GHARARDADID
====================================== */

const adminOrdersTable = document.getElementById("adminOrdersTable");

if (adminOrdersTable) {

    const adminSearch = document.getElementById("adminSearch");
    const adminStatusFilter = document.getElementById("adminStatusFilter");
    const adminEditForm = document.getElementById("adminEditForm");
    const adminEditSection = document.getElementById("adminEditSection");
    const adminEditMessage = document.getElementById("adminEditMessage");

    let adminOrders = JSON.parse(
        localStorage.getItem("gharardad_orders") || "[]"
    );

    // تاریخ بالای پنل
    const adminDate = document.getElementById("adminDate");

    if (adminDate) {
        adminDate.textContent = new Date().toLocaleDateString("fa-IR");
    }

    // ذخیره سفارش‌ها
    function saveAdminOrders() {
        localStorage.setItem(
            "gharardad_orders",
            JSON.stringify(adminOrders)
        );
    }

    // محاسبه آمار
    function updateAdminStats() {

        const total = adminOrders.length;

        const newOrders = adminOrders.filter(order =>
            order.status === "ثبت اولیه"
        ).length;

        const reviewOrders = adminOrders.filter(order =>
            order.status === "در حال بررسی"
        ).length;

        const completedOrders = adminOrders.filter(order =>
            ["تکمیل‌شده", "تکمیل شده", "پایان‌یافته"].includes(order.status)
        ).length;

        document.getElementById("adminTotalOrders").textContent = total;
        document.getElementById("adminNewOrders").textContent = newOrders;
        document.getElementById("adminReviewOrders").textContent = reviewOrders;
        document.getElementById("adminCompletedOrders").textContent = completedOrders;
    }

    // تعیین کلاس وضعیت
    function getStatusClass(status) {

        if (["تکمیل‌شده", "تکمیل شده", "پایان‌یافته"].includes(status)) {
            return "completed";
        }

        if (status === "در حال بررسی") {
            return "review";
        }

        if (status === "نیازمند اصلاح") {
            return "revision";
        }

        return "";
    }

    // نمایش سفارش‌ها
    function renderAdminOrders() {

        const searchValue = adminSearch.value.trim().toLowerCase();
        const selectedStatus = adminStatusFilter.value;

        const filteredOrders = adminOrders.filter(order => {

            const searchableText = [
                order.trackingCode,
                order.name,
                order.phone,
                order.service
            ].join(" ").toLowerCase();

            const matchesSearch = searchableText.includes(searchValue);

            const matchesStatus =
                selectedStatus === "all" ||
                order.status === selectedStatus;

            return matchesSearch && matchesStatus;
        });

        adminOrdersTable.innerHTML = "";

        if (filteredOrders.length === 0) {

            const emptyRow = document.createElement("tr");
            const emptyCell = document.createElement("td");

            emptyCell.colSpan = 7;
            emptyCell.className = "admin-empty";
            emptyCell.textContent = "درخواستی با این مشخصات پیدا نشد.";

            emptyRow.appendChild(emptyCell);
            adminOrdersTable.appendChild(emptyRow);

            return;
        }

        filteredOrders.slice().reverse().forEach(order => {

            const row = document.createElement("tr");

            const values = [
                order.trackingCode || "-",
                order.name || "-",
                order.phone || "-",
                order.service || "-",
                order.date || "-"
            ];

            values.forEach(value => {
                const cell = document.createElement("td");
                cell.textContent = value;
                row.appendChild(cell);
            });

            const statusCell = document.createElement("td");
            const statusBadge = document.createElement("span");

            statusBadge.className =
                "admin-status-badge " + getStatusClass(order.status);

            statusBadge.textContent = order.status || "ثبت اولیه";

            statusCell.appendChild(statusBadge);
            row.appendChild(statusCell);

            const actionCell = document.createElement("td");
            const editButton = document.createElement("button");

            editButton.type = "button";
            editButton.className = "admin-action-btn";
            editButton.textContent = "مدیریت پرونده";

            editButton.addEventListener("click", function () {
                openAdminEdit(order.id);
            });

            actionCell.appendChild(editButton);
            row.appendChild(actionCell);

            adminOrdersTable.appendChild(row);
        });
    }

    // باز کردن فرم ویرایش
    function openAdminEdit(orderId) {

        const order = adminOrders.find(item =>
            String(item.id) === String(orderId)
        );

        if (!order) return;

        document.getElementById("adminEditingId").value = order.id;
        document.getElementById("adminEditStatus").value =
            order.status || "ثبت اولیه";

        document.getElementById("adminEditNote").value =
            order.note || "";

        adminEditMessage.textContent = "";

        adminEditSection.scrollIntoView({
            behavior: "smooth",
            block: "start"
        });
    }

    // ذخیره تغییرات پرونده
    adminEditForm.addEventListener("submit", function (event) {

        event.preventDefault();

        const orderId = document.getElementById("adminEditingId").value;

        const orderIndex = adminOrders.findIndex(order =>
            String(order.id) === String(orderId)
        );

        if (orderIndex === -1) {
            adminEditMessage.textContent = "پرونده موردنظر پیدا نشد.";
            return;
        }

        const newStatus = document.getElementById("adminEditStatus").value;
        const newNote = document.getElementById("adminEditNote").value.trim();

        const order = adminOrders[orderIndex];

        // ثبت تاریخچه تغییر وضعیت
        if (!Array.isArray(order.history)) {
            order.history = [];
        }

        if (order.status !== newStatus || order.note !== newNote) {

            order.history.push({
                status: newStatus,
                description: newNote || "وضعیت پرونده به‌روزرسانی شد.",
                date: new Date().toLocaleString("fa-IR")
            });
        }

        order.status = newStatus;
        order.note = newNote;
        order.updatedAt = new Date().toLocaleString("fa-IR");

        saveAdminOrders();

        updateAdminStats();
        renderAdminOrders();

        adminEditMessage.textContent =
            "تغییرات پرونده با موفقیت ذخیره شد.";

        adminEditMessage.style.color = "#20834d";

        document.getElementById("adminEditingId").value = "";
    });

    // انصراف از ویرایش
    document.getElementById("adminCancelEdit").addEventListener("click", function () {

        adminEditForm.reset();

        document.getElementById("adminEditingId").value = "";

        adminEditMessage.textContent = "";
    });

    // جستجو
    adminSearch.addEventListener("input", renderAdminOrders);

    // فیلتر وضعیت
    adminStatusFilter.addEventListener("change", renderAdminOrders);

    // اجرای اولیه
    updateAdminStats();
    renderAdminOrders();
}
/* ======================================
   CONTACT REQUESTS MANAGEMENT
   GHARARDADID
====================================== */

const contactRequestsTable = document.getElementById("contactRequestsTable");

if (contactRequestsTable) {

    const contactSearch = document.getElementById("contactSearch");
    const contactStatusFilter = document.getElementById("contactStatusFilter");
    const contactEditForm = document.getElementById("contactEditForm");
    const contactEditMessage = document.getElementById("contactEditMessage");

    let contactRequests = JSON.parse(
        localStorage.getItem("gharardad_contact_requests") || "[]"
    );

    // ذخیره اطلاعات
    function saveContactRequests() {
        localStorage.setItem(
            "gharardad_contact_requests",
            JSON.stringify(contactRequests)
        );
    }

    // آمار درخواست‌ها
    function updateContactStats() {

        document.getElementById("contactTotal").textContent =
            contactRequests.length;

        document.getElementById("contactNew").textContent =
            contactRequests.filter(item => item.status === "جدید").length;

        document.getElementById("contactPending").textContent =
            contactRequests.filter(item => item.status === "در حال پیگیری").length;

        document.getElementById("contactDone").textContent =
            contactRequests.filter(item => item.status === "تماس گرفته شد").length;
    }

    // کلاس وضعیت
    function getContactStatusClass(status) {

        if (status === "در حال پیگیری") return "pending";

        if (status === "تماس گرفته شد") return "done";

        return "";
    }

    // نمایش درخواست‌ها
    function renderContactRequests() {

        const searchValue = contactSearch.value.trim().toLowerCase();
        const selectedStatus = contactStatusFilter.value;

        const filteredRequests = contactRequests.filter(item => {

            const searchableText = [
                item.name,
                item.phone
            ].join(" ").toLowerCase();

            const matchesSearch = searchableText.includes(searchValue);

            const matchesStatus =
                selectedStatus === "all" ||
                item.status === selectedStatus;

            return matchesSearch && matchesStatus;
        });

        contactRequestsTable.innerHTML = "";

        if (filteredRequests.length === 0) {

            const row = document.createElement("tr");
            const cell = document.createElement("td");

            cell.colSpan = 6;
            cell.className = "contact-empty";
            cell.textContent = "درخواستی با این مشخصات پیدا نشد.";

            row.appendChild(cell);
            contactRequestsTable.appendChild(row);

            return;
        }

        filteredRequests.slice().reverse().forEach(item => {

            const row = document.createElement("tr");

            const values = [
                item.name || "-",
                item.phone || "-",
                item.date || "-"
            ];

            values.forEach(value => {
                const cell = document.createElement("td");
                cell.textContent = value;
                row.appendChild(cell);
            });

            const statusCell = document.createElement("td");
            const statusBadge = document.createElement("span");

            statusBadge.className =
                "contact-status-badge " +
                getContactStatusClass(item.status);

            statusBadge.textContent = item.status || "جدید";

            statusCell.appendChild(statusBadge);
            row.appendChild(statusCell);

            const noteCell = document.createElement("td");
            noteCell.textContent = item.note || "بدون توضیحات";
            row.appendChild(noteCell);

            const actionCell = document.createElement("td");
            const editButton = document.createElement("button");

            editButton.type = "button";
            editButton.className = "contact-action-btn";
            editButton.textContent = "مدیریت";

            editButton.addEventListener("click", function () {
                openContactEdit(item.id);
            });

            actionCell.appendChild(editButton);
            row.appendChild(actionCell);

            contactRequestsTable.appendChild(row);
        });
    }

    // باز کردن فرم ویرایش
    function openContactEdit(requestId) {

        const request = contactRequests.find(item =>
            String(item.id) === String(requestId)
        );

        if (!request) return;

        document.getElementById("contactEditingId").value = request.id;
        document.getElementById("contactEditStatus").value =
            request.status || "جدید";

        document.getElementById("contactEditNote").value =
            request.note || "";

        contactEditMessage.textContent = "";

        document.querySelector(".contact-edit-section").scrollIntoView({
            behavior: "smooth"
        });
    }

    // ذخیره تغییرات
    contactEditForm.addEventListener("submit", function (event) {

        event.preventDefault();

        const requestId =
            document.getElementById("contactEditingId").value;

        const requestIndex = contactRequests.findIndex(item =>
            String(item.id) === String(requestId)
        );

        if (requestIndex === -1) {
            contactEditMessage.textContent = "درخواست موردنظر پیدا نشد.";
            return;
        }

        const newStatus =
            document.getElementById("contactEditStatus").value;

        const newNote =
            document.getElementById("contactEditNote").value.trim();

        contactRequests[requestIndex].status = newStatus;
        contactRequests[requestIndex].note = newNote;
        contactRequests[requestIndex].updatedAt =
            new Date().toLocaleString("fa-IR");

        saveContactRequests();

        updateContactStats();
        renderContactRequests();

        contactEditMessage.textContent =
            "تغییرات با موفقیت ذخیره شد.";

        contactEditMessage.style.color = "#20834d";

        document.getElementById("contactEditingId").value = "";
    });

    // انصراف
    document.getElementById("contactCancelEdit").addEventListener("click", function () {

        contactEditForm.reset();

        document.getElementById("contactEditingId").value = "";

        contactEditMessage.textContent = "";
    });

    // جستجو و فیلتر
    contactSearch.addEventListener("input", renderContactRequests);

    contactStatusFilter.addEventListener("change", renderContactRequests);

    // خروجی Excel-compatible
    document.getElementById("exportContactsBtn").addEventListener("click", function () {

        if (contactRequests.length === 0) {
            alert("درخواستی برای دریافت خروجی وجود ندارد.");
            return;
        }

        const headers = [
            "نام مشتری",
            "شماره موبایل",
            "تاریخ ثبت",
            "وضعیت",
            "توضیحات"
        ];

        const rows = contactRequests.map(item => [
            item.name || "",
            item.phone || "",
            item.date || "",
            item.status || "",
            item.note || ""
        ]);

        function escapeCSV(value) {
            return '"' + String(value).replace(/"/g, '""') + '"';
        }

        const csvContent = [
            headers,
            ...rows
        ].map(row => row.map(escapeCSV).join(",")).join("\r\n");

        const blob = new Blob(
            ["\uFEFF" + csvContent],
            { type: "text/csv;charset=utf-8;" }
        );

        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");

        link.href = url;
        link.download = "gharardad-contact-requests.csv";

        document.body.appendChild(link);
        link.click();
        link.remove();

        URL.revokeObjectURL(url);
    });

    // اجرای اولیه
    updateContactStats();
    renderContactRequests();
}
