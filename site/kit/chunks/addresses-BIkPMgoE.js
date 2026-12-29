// src/agui/addresses.ts
var e = (e) => typeof e == "string" && !/[\u0000-\u001f\u007f]/.test(e), t = (t) => e(t) && /^(https:|mailto:|tel:|\/(?![\\/])|#)/.test(t) ? t : void 0, n = (t) => e(t) && /^(https:\/\/|\/(?![\\/]))/.test(t) ? t : void 0;
export { n, t };
