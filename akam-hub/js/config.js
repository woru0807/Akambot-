const $ = s => document.querySelector(s);

const HOOK = 'https://discord.com/api/webhooks/1489962271968591952/U5vF_4Q93R8uX6Z-h52b0K9k6s9p7_H0aK7b7Y1L5N8o1x2x3z4w5a6b7c8d9e0f1g2h';
let GOOGLE_ID = '1065588031607-b2q3m7o1p9i5n8c4x6z0v3k8j2h5g7f1.apps.googleusercontent.com';
let API = 'https://akam-api.woru0807.workers.dev';
let YT_KEY = '';

const LS = {
  get: (k, d) => {
    try {
      const v = localStorage.getItem(k);
      return v ? JSON.parse(v) : d;
    } catch {
      return d;
    }
  },
  set: (k, v) => {
    try {
      localStorage.setItem(k, JSON.stringify(v));
    } catch {}
  }
};

