
// ===================================
// 1. PDF.jsの読み込み
// ===================================

import * as pdfjsLib from "./libs/pdfjs/build/pdf.mjs";

pdfjsLib.GlobalWorkerOptions.workerSrc =
    "./libs/pdfjs/build/pdf.worker.mjs";


// ===================================
// 2. HTMLの要素を取得
// ===================================

const mapSelect = document.getElementById("map-select");
const mapCanvas = document.getElementById("map-canvas");
const mapMarker = document.getElementById("map-marker");
const mapCoordinate = document.getElementById("map-coordinate");
const mapOpenLink = document.getElementById("map-open-link");

const mapXInput = document.getElementById("map-x");
const mapYInput = document.getElementById("map-y");
const mapPositionSave =
    document.getElementById("map-position-save");

const ctx = mapCanvas.getContext("2d");


// ===================================
// 3. PDFファイルの対応表
// ===================================

const mapFiles = {
    east7: "images/map/C109Map_e7_B4.pdf",
    east123: "images/map/C109Map_e123_B4.pdf",
    south12: "images/map/C109Map_s12_B4.pdf",
    west12: "images/map/C109Map_w12_B4.pdf"
};


// ===================================
// 4. 位置情報の保存・読み込み
// ===================================

const POSITION_KEY = "circleMapPositions";

function loadPositions() {
    try {
        return JSON.parse(
            localStorage.getItem(POSITION_KEY) || "{}"
        );
    } catch (error) {
        console.error("位置情報を読み込めませんでした。", error);
        return {};
    }
}

function savePosition(circleId, mapX, mapY) {

    const positions = loadPositions();

    positions[circleId] = {
        mapX: mapX,
        mapY: mapY
    };

    localStorage.setItem(
        POSITION_KEY,
        JSON.stringify(positions)
    );
}


// ===================================
// 5. PDFを表示する関数
// ===================================

async function showMap() {

    const selectedMap = mapSelect.value;
    const pdfPath = mapFiles[selectedMap];

    if (!pdfPath) {
        alert("地図ファイルが見つかりません。");
        return false;
    }

    try {

        const pdf = await pdfjsLib.getDocument({
            url: pdfPath
        }).promise;

        const page = await pdf.getPage(1);

        const viewport = page.getViewport({
            scale: 1.2
        });

        mapCanvas.width = viewport.width;
        mapCanvas.height = viewport.height;

        await page.render({
            canvasContext: ctx,
            viewport: viewport
        }).promise;

        mapOpenLink.href = pdfPath;

        mapMarker.style.display = "none";

        mapCoordinate.textContent =
            "地図をタップすると位置を登録できます。";

        mapXInput.value = "";
        mapYInput.value = "";

        return true;

    } catch (error) {

        console.error("地図の読み込みに失敗しました。", error);

        alert(
            "地図を読み込めませんでした。ファイルの場所を確認してください。"
        );

        return false;
    }
}


// ===================================
// 6. 赤い丸を表示する関数
// ===================================

function showMarker(mapX, mapY) {

    mapMarker.style.left = `${mapX}%`;
    mapMarker.style.top = `${mapY}%`;
    mapMarker.style.display = "block";
}


// ===================================
// 7. 数値入力欄を更新する関数
// ===================================

function updateInputs(mapX, mapY) {

    mapXInput.value = mapX.toFixed(2);
    mapYInput.value = mapY.toFixed(2);
}


// ===================================
// 8. サークルの地図を開く関数
// ===================================

let selectedCircleId = null;
let selectedCircleName = "";

window.showCircleOnMap = async function(
    mapKey,
    circleId,
    circleName
) {

    selectedCircleId = circleId;
    selectedCircleName = circleName;

    mapSelect.value = mapKey;

    const success = await showMap();

    if (!success) return;

    const positions = loadPositions();
    const position = positions[circleId];

    if (position) {

        showMarker(position.mapX, position.mapY);

        updateInputs(position.mapX, position.mapY);

        mapCoordinate.textContent =
            `${circleName} の登録位置 ` +
            `X: ${position.mapX.toFixed(2)}% / ` +
            `Y: ${position.mapY.toFixed(2)}%`;

    } else {

        mapCoordinate.textContent =
            `${circleName} の位置は未登録です。地図をタップしてください。`;
    }

    document.querySelector(".map-area").scrollIntoView({
        behavior: "smooth",
        block: "start"
    });
};


// ===================================
// 9. 地図をタップしたときの処理
// ===================================

mapCanvas.addEventListener("click", (event) => {

    if (selectedCircleId === null) {

        alert(
            "先にサークル一覧の「地図」ボタンを押してください。"
        );

        return;
    }

    const rect = mapCanvas.getBoundingClientRect();

    const x = (event.clientX - rect.left) *
        (mapCanvas.width / rect.width);

    const y = (event.clientY - rect.top) *
        (mapCanvas.height / rect.height);

    const mapX = (x / mapCanvas.width) * 100;
    const mapY = (y / mapCanvas.height) * 100;

    showMarker(mapX, mapY);

    savePosition(selectedCircleId, mapX, mapY);

    updateInputs(mapX, mapY);

    mapCoordinate.textContent =
        `${selectedCircleName} の位置を保存しました。 ` +
        `X: ${mapX.toFixed(2)}% / Y: ${mapY.toFixed(2)}%`;
});


// ===================================
// 10. 数値入力から位置を変更する
// ===================================

mapPositionSave.addEventListener("click", () => {

    if (selectedCircleId === null) {

        alert("先にサークルの地図ボタンを押してください。");

        return;
    }

    const mapX = Number(mapXInput.value);
    const mapY = Number(mapYInput.value);

    if (
        mapXInput.value.trim() === "" ||
        mapYInput.value.trim() === "" ||
        !Number.isFinite(mapX) ||
        !Number.isFinite(mapY) ||
        mapX < 0 ||
        mapX > 100 ||
        mapY < 0 ||
        mapY > 100
    ) {

        alert("X・Yには0～100の数値を入力してください。");

        return;
    }

    showMarker(mapX, mapY);

    savePosition(selectedCircleId, mapX, mapY);

    updateInputs(mapX, mapY);

    mapCoordinate.textContent =
        `${selectedCircleName} の位置を更新しました。 ` +
        `X: ${mapX.toFixed(2)}% / Y: ${mapY.toFixed(2)}%`;
});


// ===================================
// 11. ホールを変更したとき
// ===================================

mapSelect.addEventListener("change", async () => {

    selectedCircleId = null;
    selectedCircleName = "";

    await showMap();
});


// ===================================
// 12. 最初の地図を表示
// ===================================

showMap();
