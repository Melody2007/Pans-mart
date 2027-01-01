import {
  DEFAULT_CATEGORIES,
  DEFAULT_TESTIMONIALS,
  SAMPLE_PRODUCTS,
  formatSellerWhatsapp,
  generateRefNo,
  getCurrentYearMonth,
} from "@/lib/utils";

const DB_STORAGE_KEY = "pansmart_standalone_db_v3";
const SESSION_USER_KEY = "pansmart_standalone_session_user_id";
const PRIVATE_FILE_PREFIX = "pansmart-file://";

function getInitialDb() {
  const currentMonth = getCurrentYearMonth();
  const demoUsers = [
    {
      id: "usr_seller_1",
      email: "chidinma.okafor@campus.edu.ng",
      password: "password123",
      full_name: "Chidinma Okafor (500L)",
      role: "user",
      is_verified: true,
      is_seller: true,
      seller_status: "verified",
      whatsapp: "+2348034521980",
      faculty_department: "Clinical Pharmacy & Pharmacy Management",
      academic_level: "500L Pharm.D",
      bio: "Available for textbook and lab coat handovers at the Faculty Library (10am - 4pm, Mon-Fri).",
      avatar_url: "",
      monthly_whatsapp_clicks: 18,
      whatsapp_clicks_month: currentMonth,
      welcome_email_sent: true,
      created_date: "2026-09-10T09:00:00.000Z",
    },
    {
      id: "usr_seller_2",
      email: "tunde.adeyemi@campus.edu.ng",
      password: "password123",
      full_name: "Tunde Adeyemi (400L)",
      role: "user",
      is_verified: true,
      is_seller: true,
      seller_status: "verified",
      whatsapp: "+2348091123400",
      faculty_department: "Pharmaceutical Chemistry",
      academic_level: "400L B.Pharm",
      bio: "Selling clean lab coats, goggles, and analytical chemistry manuals.",
      avatar_url: "",
      monthly_whatsapp_clicks: 12,
      whatsapp_clicks_month: currentMonth,
      welcome_email_sent: true,
      created_date: "2026-09-14T11:30:00.000Z",
    },
    {
      id: "usr_seller_3",
      email: "halima.yusuf@campus.edu.ng",
      password: "password123",
      full_name: "Dr. Halima Yusuf",
      role: "user",
      is_verified: true,
      is_seller: true,
      seller_status: "pending",
      whatsapp: "+2348127765432",
      faculty_department: "Pharmacology & Toxicology",
      academic_level: "Senior Lecturer",
      bio: "Passing on clinical reference textbooks and diagnostic instruments to senior students.",
      avatar_url: "",
      monthly_whatsapp_clicks: 9,
      whatsapp_clicks_month: currentMonth,
      welcome_email_sent: true,
      created_date: "2026-10-02T14:15:00.000Z",
    },
    {
      id: "usr_admin_1",
      email: "admin@pansmart.edu.ng",
      password: "admin123",
      full_name: "Prof. Kunle Adebayo (Admin)",
      role: "admin",
      is_verified: true,
      is_seller: true,
      seller_status: "verified",
      whatsapp: "+2348023009900",
      faculty_department: "Faculty of Pharmaceutical Sciences",
      academic_level: "Faculty Moderator",
      bio: "Pans Mart Faculty Administrator & Verification Coordinator.",
      avatar_url: "",
      monthly_whatsapp_clicks: 7,
      whatsapp_clicks_month: currentMonth,
      welcome_email_sent: true,
      created_date: "2026-08-01T08:00:00.000Z",
    },
  ];

  const seededProducts = [
    ...SAMPLE_PRODUCTS.map((p, index) => ({
      ...p,
      whatsapp: formatSellerWhatsapp(p.whatsapp),
      created_by:
        index % 2 === 0
          ? "chidinma.okafor@campus.edu.ng"
          : "tunde.adeyemi@campus.edu.ng",
      seller_id: index % 2 === 0 ? "usr_seller_1" : "usr_seller_2",
    })),
    {
      id: "pending-sample-1",
      name: "Martindale: The Complete Drug Reference (39th Edition)",
      description:
        "Hardcover reference copy in near-mint condition. Ideal for final-year clinical pharmacy seminar prep. Pickup at Department of Clinical Pharmacy.",
      price: 15000,
      category: "Textbooks & Manuals",
      condition: "Like New",
      image_url:
        "https://images.unsplash.com/photo-1497633762265-9d179a990aa6?auto=format&fit=crop&w=900&q=80",
      ref_no: generateRefNo(),
      seller: "Dr. Halima Yusuf",
      seller_id: "usr_seller_3",
      created_by: "halima.yusuf@campus.edu.ng",
      whatsapp: "+2348127765432",
      rating: 5.0,
      seller_status: "pending",
      status: "pending",
      created_date: new Date(Date.now() - 3600 * 1000 * 5).toISOString(),
    },
  ];

  const seededReviews = [
    {
      id: "rev_1",
      product_id: "sample-1",
      product_name: "Rang & Dale's Pharmacology (9th Edition)",
      seller_id: "usr_seller_1",
      reviewer_name: "kemi.balogun",
      rating: 5,
      comment:
        "Met at the faculty library within 20 minutes of messaging on WhatsApp. Textbook was super clean!",
      created_date: "2026-11-05T13:20:00.000Z",
    },
    {
      id: "rev_2",
      product_id: "sample-2",
      product_name: "Littmann Classic III Stethoscope (Burgundy Tube)",
      seller_id: "usr_seller_2",
      reviewer_name: "david.nwachukwu",
      rating: 5,
      comment:
        "Genuine Littmann stethoscope with spare ear tips included. Smooth WhatsApp chat and pickup.",
      created_date: "2026-11-09T16:40:00.000Z",
    },
  ];

  const seededWhatsappClicks = [
    { id: "wc_1", seller_id: "usr_seller_1", month: "2026-07", count: 14 },
    { id: "wc_2", seller_id: "usr_seller_2", month: "2026-08", count: 22 },
    { id: "wc_3", seller_id: "usr_seller_1", month: "2026-09", count: 31 },
    { id: "wc_4", seller_id: "usr_seller_2", month: "2026-10", count: 39 },
    { id: "wc_5", seller_id: "usr_seller_1", month: currentMonth, count: 18 },
    { id: "wc_6", seller_id: "usr_seller_2", month: currentMonth, count: 12 },
  ];

  return {
    users: demoUsers,
    products: seededProducts,
    categories: DEFAULT_CATEGORIES,
    testimonials: DEFAULT_TESTIMONIALS,
    reviews: seededReviews,
    inquiries: [],
    whatsapp_clicks: seededWhatsappClicks,
    files: {},
    otps: {},
  };
}

function loadDb() {
  if (typeof window === "undefined") return getInitialDb();
  try {
    const raw = localStorage.getItem(DB_STORAGE_KEY);
    if (!raw) {
      const initial = getInitialDb();
      localStorage.setItem(DB_STORAGE_KEY, JSON.stringify(initial));
      return initial;
    }
    const parsed = JSON.parse(raw);
    return {
      ...getInitialDb(),
      ...parsed,
    };
  } catch {
    return getInitialDb();
  }
}

function saveDb(db) {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(DB_STORAGE_KEY, JSON.stringify(db));
  } catch {
    // Ignore storage quota errors
  }
}

function getCurrentSessionUser(db) {
  if (typeof window === "undefined") return null;
  const userId = localStorage.getItem(SESSION_USER_KEY);
  if (!userId) return null;
  return db.users.find((u) => u.id === userId) || null;
}

function sanitizeUser(user) {
  if (!user) return null;
  const { password, ...rest } = user;
  return rest;
}

function sortRecords(records, sortKey = "-created_date") {
  if (!sortKey) return [...records];
  const desc = sortKey.startsWith("-");
  const field = desc ? sortKey.slice(1) : sortKey;

  return [...records].sort((a, b) => {
    const valA = a?.[field] ?? "";
    const valB = b?.[field] ?? "";
    if (valA === valB) return 0;
    const cmp = valA > valB ? 1 : -1;
    return desc ? -cmp : cmp;
  });
}

function createEntityStore(collectionName) {
  return {
    async list(sort = "-created_date", limit = 200, skip = 0) {
      const db = loadDb();
      const all = db[collectionName] || [];
      const sorted = sortRecords(all, sort);
      return sorted.slice(skip, skip + limit);
    },

    async filter(query = {}, sort = "-created_date", limit = 200, skip = 0) {
      const db = loadDb();
      const all = db[collectionName] || [];
      const matched = all.filter((item) =>
        Object.entries(query).every(([key, expected]) => {
          if (expected === undefined) return true;
          return item?.[key] === expected;
        })
      );
      const sorted = sortRecords(matched, sort);
      return sorted.slice(skip, skip + limit);
    },

    async get(id) {
      const db = loadDb();
      const all = db[collectionName] || [];
      return all.find((item) => item.id === id) || null;
    },

    async create(payload = {}) {
      const db = loadDb();
      const currentUser = getCurrentSessionUser(db);
      const newRecord = {
        id:
          payload.id ||
          `${collectionName.slice(0, 3)}_${Date.now()}_${Math.random()
            .toString(36)
            .slice(2, 7)}`,
        created_date: new Date().toISOString(),
        created_by: payload.created_by || currentUser?.email || "campus.member@edu.ng",
        ...payload,
      };
      db[collectionName] = [newRecord, ...(db[collectionName] || [])];
      saveDb(db);
      return newRecord;
    },

    async update(id, patch = {}) {
      const db = loadDb();
      const list = db[collectionName] || [];
      const index = list.findIndex((item) => item.id === id);
      if (index === -1) {
        throw new Error(`Record not found in ${collectionName}`);
      }
      const updated = {
        ...list[index],
        ...patch,
        updated_date: new Date().toISOString(),
      };
      list[index] = updated;
      db[collectionName] = list;
      saveDb(db);
      return updated;
    },

    async delete(id) {
      const db = loadDb();
      db[collectionName] = (db[collectionName] || []).filter((item) => item.id !== id);
      saveDb(db);
      return { success: true };
    },
  };
}

function readFileAsDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ""));
    reader.onerror = () => reject(new Error("Failed to read image file."));
    reader.readAsDataURL(file);
  });
}

async function validateImageMagicBytes(file) {
  const buffer = await file.slice(0, 12).arrayBuffer();
  const bytes = new Uint8Array(buffer);

  const isJpeg = bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
  const isPng =
    bytes[0] === 0x89 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x4e &&
    bytes[3] === 0x47;
  const isWebp =
    bytes[0] === 0x52 &&
    bytes[1] === 0x49 &&
    bytes[2] === 0x46 &&
    bytes[3] === 0x46 &&
    bytes[8] === 0x57 &&
    bytes[9] === 0x45 &&
    bytes[10] === 0x42 &&
    bytes[11] === 0x50;

  if (!isJpeg && !isPng && !isWebp) {
    throw new Error("Invalid image file header. Please upload a JPEG, PNG, or WebP photo.");
  }
}

export const pansMart = {
  entities: {
    Product: createEntityStore("products"),
    Category: createEntityStore("categories"),
    Testimonial: createEntityStore("testimonials"),
    Review: createEntityStore("reviews"),
    Inquiry: createEntityStore("inquiries"),
    WhatsappClick: createEntityStore("whatsapp_clicks"),
    User: createEntityStore("users"),
  },

  auth: {
    async me() {
      const db = loadDb();
      const user = getCurrentSessionUser(db);
      return sanitizeUser(user);
    },

    async loginViaEmailPassword(email, password) {
      const db = loadDb();
      const normalizedEmail = String(email || "").trim().toLowerCase();
      const user = db.users.find(
        (u) => u.email.toLowerCase() === normalizedEmail
      );

      if (!user || (user.password && user.password !== password)) {
        throw new Error("Invalid student email or password.");
      }

      if (!user.is_verified) {
        const err = new Error("Please verify your email address before signing in.");
        err.code = "EMAIL_NOT_VERIFIED";
        throw err;
      }

      localStorage.setItem(SESSION_USER_KEY, user.id);
      return { user: sanitizeUser(user) };
    },

    async loginAsDemo(roleOrEmail = "seller") {
      const db = loadDb();
      const targetEmail =
        roleOrEmail === "admin"
          ? "admin@pansmart.edu.ng"
          : roleOrEmail === "seller"
          ? "chidinma.okafor@campus.edu.ng"
          : roleOrEmail;

      const user =
        db.users.find((u) => u.email.toLowerCase() === targetEmail.toLowerCase()) ||
        db.users[0];

      if (user) {
        localStorage.setItem(SESSION_USER_KEY, user.id);
      }
      return sanitizeUser(user);
    },

    async register({ email, password, full_name }) {
      const db = loadDb();
      const normalizedEmail = String(email || "").trim().toLowerCase();
      if (!normalizedEmail || !password) {
        throw new Error("Email and password are required.");
      }

      const existing = db.users.find(
        (u) => u.email.toLowerCase() === normalizedEmail
      );
      if (existing) {
        throw new Error("An account with this student email already exists.");
      }

      const newUser = {
        id: `usr_${Date.now()}`,
        email: normalizedEmail,
        password,
        full_name: full_name || normalizedEmail.split("@")[0],
        role: "user",
        is_verified: false,
        is_seller: false,
        seller_status: "unverified",
        whatsapp: "+234",
        faculty_department: "Faculty of Pharmaceutical Sciences",
        academic_level: "",
        bio: "",
        avatar_url: "",
        monthly_whatsapp_clicks: 0,
        whatsapp_clicks_month: getCurrentYearMonth(),
        welcome_email_sent: false,
        created_date: new Date().toISOString(),
      };

      const otpCode = "123456";
      db.users.push(newUser);
      db.otps[normalizedEmail] = otpCode;
      saveDb(db);

      return {
        email: normalizedEmail,
        otp_hint: otpCode,
        message: "Verification code generated (use 123456 or any 6-digit code in local mode).",
      };
    },

    async verifyOtp({ email, otpCode }) {
      const db = loadDb();
      const normalizedEmail = String(email || "").trim().toLowerCase();
      const user = db.users.find(
        (u) => u.email.toLowerCase() === normalizedEmail
      );
      if (!user) {
        throw new Error("Account not found for verification.");
      }
      if (!otpCode || String(otpCode).trim().length < 4) {
        throw new Error("Please enter a valid 6-digit verification code.");
      }

      user.is_verified = true;
      delete db.otps[normalizedEmail];
      saveDb(db);
      return { verified: true };
    },

    async resendOtp(email) {
      const db = loadDb();
      const normalizedEmail = String(email || "").trim().toLowerCase();
      db.otps[normalizedEmail] = "123456";
      saveDb(db);
      return { sent: true, otp_hint: "123456" };
    },

    async resetPasswordRequest(email) {
      const db = loadDb();
      const normalizedEmail = String(email || "").trim().toLowerCase();
      db.otps[normalizedEmail] = "123456";
      saveDb(db);
      return { sent: true };
    },

    async resetPassword({ email, otpCode, token, newPassword }) {
      const db = loadDb();
      const normalizedEmail = String(email || "").trim().toLowerCase();
      const user =
        db.users.find((u) => u.email.toLowerCase() === normalizedEmail) ||
        db.users[0];

      if (!user) {
        throw new Error("Account not found.");
      }
      if (!otpCode && !token) {
        throw new Error("Reset code is required.");
      }
      user.password = newPassword;
      user.is_verified = true;
      saveDb(db);
      return { success: true };
    },

    loginWithProvider(_provider = "google", redirectUrl = "/welcome") {
      const db = loadDb();
      const defaultUser = db.users[0];
      if (defaultUser) {
        localStorage.setItem(SESSION_USER_KEY, defaultUser.id);
      }
      if (typeof window !== "undefined") {
        window.location.assign(redirectUrl);
      }
    },

    async updateMe(patch = {}) {
      const db = loadDb();
      const current = getCurrentSessionUser(db);
      if (!current) {
        throw new Error("Not signed in.");
      }
      const index = db.users.findIndex((u) => u.id === current.id);
      const updated = {
        ...db.users[index],
        ...patch,
        updated_date: new Date().toISOString(),
      };
      db.users[index] = updated;
      saveDb(db);
      return sanitizeUser(updated);
    },

    logout(redirectUrl = "/login") {
      if (typeof window !== "undefined") {
        localStorage.removeItem(SESSION_USER_KEY);
        if (redirectUrl) {
          window.location.assign(redirectUrl);
        }
      }
    },
  },

  integrations: {
    Core: {
      async CreateFileSignedUrl({ file_uri }) {
        if (!file_uri) return { signed_url: "" };
        if (!file_uri.startsWith(PRIVATE_FILE_PREFIX)) {
          return { signed_url: file_uri };
        }
        const db = loadDb();
        const storedDataUrl = db.files?.[file_uri] || "";
        return { signed_url: storedDataUrl };
      },
    },
  },

  functions: {
    async invoke(functionName, payload = {}) {
      const db = loadDb();
      const currentMonth = getCurrentYearMonth();

      switch (functionName) {
        case "logWhatsappClick": {
          const { productId, sellerId } = payload;
          const product = db.products.find((p) => p.id === productId);
          const resolvedSellerId = sellerId || product?.seller_id || "usr_seller_1";

          let clickRow = db.whatsapp_clicks.find(
            (r) => r.seller_id === resolvedSellerId && r.month === currentMonth
          );
          if (clickRow) {
            clickRow.count = (Number(clickRow.count) || 0) + 1;
          } else {
            clickRow = {
              id: `wc_${Date.now()}`,
              seller_id: resolvedSellerId,
              month: currentMonth,
              count: 1,
            };
            db.whatsapp_clicks.push(clickRow);
          }

          const sellerUser = db.users.find((u) => u.id === resolvedSellerId);
          if (sellerUser) {
            if (sellerUser.whatsapp_clicks_month === currentMonth) {
              sellerUser.monthly_whatsapp_clicks =
                (Number(sellerUser.monthly_whatsapp_clicks) || 0) + 1;
            } else {
              sellerUser.whatsapp_clicks_month = currentMonth;
              sellerUser.monthly_whatsapp_clicks = 1;
            }
          }

          saveDb(db);
          return {
            data: {
              success: true,
              month: currentMonth,
              monthly_clicks: clickRow.count,
            },
          };
        }

        case "notifySellerContact": {
          return {
            data: {
              success: true,
              notified_at: new Date().toISOString(),
            },
          };
        }

        case "requestSellerVerification": {
          const current = getCurrentSessionUser(db);
          if (!current) {
            throw new Error("Please sign in to request seller verification.");
          }
          const idx = db.users.findIndex((u) => u.id === current.id);
          db.users[idx].seller_status = "pending";
          db.users[idx].is_seller = true;
          if (payload.whatsapp) {
            db.users[idx].whatsapp = formatSellerWhatsapp(payload.whatsapp);
          }
          saveDb(db);
          return {
            data: {
              success: true,
              seller_status: "pending",
            },
          };
        }

        case "reviewSellerVerification": {
          const { sellerId, userId, decision, status } = payload;
          const targetId = sellerId || userId;
          const resolvedStatus =
            status || (decision === "approve" || decision === "verified" ? "verified" : "rejected");

          const userIdx = db.users.findIndex((u) => u.id === targetId);
          if (userIdx !== -1) {
            db.users[userIdx].seller_status = resolvedStatus;
            db.users[userIdx].is_seller = resolvedStatus === "verified";
          }

          db.products = db.products.map((p) =>
            p.seller_id === targetId ? { ...p, seller_status: resolvedStatus } : p
          );

          saveDb(db);
          return {
            data: {
              success: true,
              seller_status: resolvedStatus,
            },
          };
        }

        case "secureUploadImage": {
          const { file } = payload;
          if (!file) {
            throw new Error("No image file provided.");
          }
          await validateImageMagicBytes(file);
          const dataUrl = await readFileAsDataUrl(file);
          const fileUri = `${PRIVATE_FILE_PREFIX}${Date.now()}_${
            file.name?.replace(/[^a-zA-Z0-9._-]/g, "") || "image.jpg"
          }`;
          db.files = db.files || {};
          db.files[fileUri] = dataUrl;
          saveDb(db);

          return {
            data: {
              file_uri: fileUri,
              signed_url: dataUrl,
            },
          };
        }

        case "sendWelcomeEmail": {
          const current = getCurrentSessionUser(db);
          if (current) {
            const idx = db.users.findIndex((u) => u.id === current.id);
            if (idx !== -1) {
              db.users[idx].welcome_email_sent = true;
              saveDb(db);
            }
          }
          return {
            data: {
              success: true,
            },
          };
        }

        default:
          return { data: { success: true } };
      }
    },
  },
};

export default pansMart;
