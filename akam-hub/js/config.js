
const $=id=>document.getElementById(id);
const HOOK="";
const GOOGLE_ID="";/* Dán Client ID của Google (dạng ....apps.googleusercontent.com) để bật nút đăng nhập Google */
const API="";/* Dán URL Cloudflare Worker của bạn vào đây, ví dụ "https://akam.ten-ban.workers.dev" (không có dấu / ở cuối) */
const LS={get(k,d){try{const v=localStorage.getItem(k);return v?JSON.parse(v):d}catch(e){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
