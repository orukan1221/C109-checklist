
// キャッシュの名前
// v3に変更して古いキャッシュを更新する
const CACHE_NAME = "circle-list-v3";

// オフラインでも使うファイル
const FILES_TO_CACHE = [
    "./",
    "./index.html",
    "./style.css",
    "./script.js",
    "./circles.js",
    "./manifest.json",

    // 会場マップPDF
    "./images/map/C109Map_e7_B4.pdf",
    "./images/map/C109Map_e123_B4.pdf",
    "./images/map/C109Map_s12_B4.pdf",
    "./images/map/C109Map_w12_B4.pdf",

    // PDF.js
    "./pdf-viewer.js",
    "./libs/pdfjs/build/pdf.mjs",
    "./libs/pdfjs/build/pdf.worker.mjs"
];

// インストール時に新しいファイルを保存
self.addEventListener("install", event => {
    event.waitUntil(
        caches.open(CACHE_NAME)
            .then(cache => cache.addAll(FILES_TO_CACHE))
            .then(() => self.skipWaiting())
    );
});

// 古いキャッシュを削除
self.addEventListener("activate", event => {
    event.waitUntil(
        caches.keys().then(keys => {
            return Promise.all(
                keys
                    .filter(key => key !== CACHE_NAME)
                    .map(key => caches.delete(key))
            );
        }).then(() => self.clients.claim())
    );
});

// ページを開くときの処理
self.addEventListener("fetch", event => {
    event.respondWith(
        caches.match(event.request)
            .then(response => {
                if (response) {
                    return response;
                }

                return fetch(event.request);
            })
    );
});
