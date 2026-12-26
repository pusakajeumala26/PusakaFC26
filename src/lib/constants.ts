// App-wide constants for PusakaFC26

export const APP_NAME = "PusakaFC26";
export const APP_TAGLINE = "Sistem Pendaftaran Jersey";
export const APP_VERSION = "v0.1.0";

export const UPDATE_NOTIFICATION = {
  label: `Update ${APP_VERSION}`,
  summary: "Submit Bukti Transfer · Status Pembayaran · Struk Generator Admin",
  href: `https://github.com/pusakajeumala26/PusakaFC26/releases`,
};

export const SUPER_ADMIN = {
  name: "Alfiz Ilham",
  whatsapp: "0852-1389-6460",
  // E.164 format for wa.me links (Indonesia +62, strip leading 0)
  whatsappHref: "https://wa.me/6285213896460",
};

export const ADMIN_CONTACT = {
  name: "Ata Sidqi",
  whatsapp: "0813-6173-909",
  whatsappHref: "https://wa.me/628136173909",
};

export const TREASURER_CONTACT = {
  name: "Raisya Zumara",
  whatsapp: "0812-6204-0241",
  whatsappHref: "https://wa.me/6281262040241",
};

export const SECRETARY_CONTACT = {
  name: "Naurah Syifa",
  whatsapp: "0822-7724-7480",
  whatsappHref: "https://wa.me/6282277247480",
};

export const ADMIN_PASSWORD_ENV = "ADMIN_PASSWORD";
export const SUPER_ADMIN_PASSWORD_ENV = "SUPER_ADMIN_PASSWORD";
export const ADMIN_SESSION_COOKIE = "jc26_admin";
export const SUPER_ADMIN_SESSION_COOKIE = "jc26_super_admin";
export const PUBLIC_SUPER_ADMIN_SESSION_COOKIE = "jc26_public_super_admin";
export const ADMIN_SESSION_MAX_AGE = 60 * 60 * 8; // 8 hours
export const SUPER_ADMIN_SESSION_MAX_AGE = 60 * 60; // 1 hour
// Public Super Admin Mode: locked for 5 minutes after 2 wrong passwords.
export const SUPER_ADMIN_MAX_ATTEMPTS = 2;
export const SUPER_ADMIN_LOCK_MS = 5 * 60 * 1000;

export const RECEIPT_STATUS = {
  PENDING_VERIFICATION: "PENDING_VERIFICATION",
  VERIFIED: "VERIFIED",
  REJECTED: "REJECTED",
} as const;

// Rate limiting config
export const LOGIN_MAX_ATTEMPTS = 5;
export const LOGIN_LOCK_MINUTES = 15;
export const LOGIN_LOCK_MS = LOGIN_LOCK_MINUTES * 60 * 1000;
