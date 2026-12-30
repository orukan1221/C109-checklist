// ===================================
// 1. 購入状況の読み込み
// ===================================

// 保存されている購入状況を取得
let savedData = JSON.parse(
    localStorage.getItem("circleChecks") || "{}"
);

// HTMLの各要素を取得
const list = document.getElementById("circle-list");

const searchInput = document.getElementById("search-input");
const areaFilter = document.getElementById("area-filter");
const priorityFilter = document.getElementById("priority-filter");
const statusFilter = document.getElementById("status-filter");

const progressText = document.getElementById("progress-text");
const progressBar = document.getElementById("progress-bar");


// ===================================
// 2. ホールの表示順
// ===================================

const areaOrder = [
    "東1ホール",
    "東2ホール",
    "東3ホール",
    "東7ホール",
    "南1ホール",
    "南2ホール",
    "西1ホール",
    "西2ホール",
    "ホール未確認"
];


// ===================================
// 3. 場所の選択肢を作成
// ===================================

// サークルデータから場所を取得
const areas = [
    ...new Set(
        circles.map(circle => circle.area)
    )
];

// 指定されたホール順に並べる
const sortedFilterAreas = areas.sort((a, b) => {

    const indexA = areaOrder.indexOf(a);
    const indexB = areaOrder.indexOf(b);

    const orderA = indexA === -1
        ? areaOrder.length
        : indexA;

    const orderB = indexB === -1
        ? areaOrder.length
        : indexB;

    return orderA - orderB;
});

// 場所の選択肢を追加
sortedFilterAreas.forEach(area => {

    const option = document.createElement("option");

    option.value = area;
    option.textContent = area;

    areaFilter.appendChild(option);
});


// ===================================
// 4. 巡回進捗を更新
// ===================================

function updateProgress() {

    // 購入済みのサークル数
    const purchasedCount = circles.filter(circle => {
        return savedData[circle.id] === true;
    }).length;

    // 全サークル数
    const totalCount = circles.length;

    // 進捗率
    const percentage = totalCount === 0
        ? 0
        : (purchasedCount / totalCount) * 100;

    // 進捗テキスト
    progressText.textContent =
        `${purchasedCount} / ${totalCount} 件購入済み`;

    // 進捗バー
    progressBar.value = percentage;
}


// ===================================
// 5. サークル一覧を表示
// ===================================

function renderCircles() {

    // 現在の一覧を消去
    list.replaceChildren();

    // 検索・絞り込み条件を取得
    const keyword = searchInput.value.trim().toLowerCase();

    const selectedArea = areaFilter.value;
    const selectedPriority = priorityFilter.value;
    const selectedStatus = statusFilter.value;


    // ===================================
    // 6. 条件に合うサークルを抽出
    // ===================================

    const filteredCircles = circles.filter(circle => {

        // サークル名検索
        const matchesName =
            circle.name.toLowerCase().includes(keyword);

        // ホール検索
        const matchesArea =
            selectedArea === "all" ||
            circle.area === selectedArea;

        // 優先度検索
        const matchesPriority =
            selectedPriority === "all" ||
            circle.priority === selectedPriority ||
            (
                selectedPriority === "sa" &&
                (
                    circle.priority === "S" ||
                    circle.priority === "A"
                )
            );

        // 購入状態
        const isPurchased =
            savedData[circle.id] === true;

        // 購入状況による絞り込み
        const matchesStatus =
            selectedStatus === "all" ||
            (
                selectedStatus === "paid" &&
                isPurchased
            ) ||
            (
                selectedStatus === "unpaid" &&
                !isPurchased
            );

        // すべての条件に一致するか
        return (
            matchesName &&
            matchesArea &&
            matchesPriority &&
            matchesStatus
        );
    });


    // ===================================
    // 7. ホールごとに分類
    // ===================================

    const groupedCircles = {};

    filteredCircles.forEach(circle => {

        if (!groupedCircles[circle.area]) {
            groupedCircles[circle.area] = [];
        }

        groupedCircles[circle.area].push(circle);
    });


    // ===================================
    // 8. ホールの表示順を決定
    // ===================================

    // 指定順にホールを取得
    const sortedAreas = areaOrder.filter(area => {
        return groupedCircles[area] !== undefined;
    });

    // 指定リストにないホールを最後に追加
    Object.keys(groupedCircles).forEach(area => {

        if (!areaOrder.includes(area)) {
            sortedAreas.push(area);
        }
    });


    // ===================================
    // 9. ホールごとに表示
    // ===================================

    sortedAreas.forEach(area => {

        // ホールの見出しを作成
        const heading = document.createElement("h2");

        heading.textContent = area;

        list.appendChild(heading);


        // ===================================
        // 10. ホール内のサークルを表示
        // ===================================

        groupedCircles[area].forEach(circle => {

            // 1件分の行
            const row = document.createElement("div");

            row.className = "circle-row";


            // ===================================
            // チェックボックス
            // ===================================

            const checkbox = document.createElement("input");

            checkbox.type = "checkbox";

            checkbox.checked =
                savedData[circle.id] === true;


            // ===================================
            // サークル名
            // ===================================

            const name = document.createElement("button");

            name.type = "button";
            name.className = "circle-name";
            name.textContent = circle.name;

            // お品書きへのリンク
            name.addEventListener("click", () => {

                if (circle.menuUrl) {

                    window.open(
                        circle.menuUrl,
                        "_blank",
                        "noopener,noreferrer"
                    );

                } else {

                    alert(
                        "お品書きのリンクはまだ登録されていません。"
                    );
                }
            });


            // ===================================
            // 配置場所
            // ===================================

            const location = document.createElement("span");

            location.className = "location";
            location.textContent = circle.location;


            // ===================================
            // 優先度
            // ===================================

            const priority = document.createElement("span");

            priority.className =
                "priority priority-" + circle.priority;

            priority.textContent = circle.priority;


            // ===================================
            // 地図ボタン（優先度S・Aのみ）
            // ===================================

            let mapButton = null;

            if (
                circle.priority === "S" ||
                circle.priority === "A"
            ) {

                mapButton = document.createElement("button");

                mapButton.type = "button";
                mapButton.className = "circle-map-button";
                mapButton.textContent = "地図";


                // 地図ボタンを押したとき
                mapButton.addEventListener("click", () => {

                    let mapKey = null;


                    // 東7ホール
                    if (circle.area === "東7ホール") {

                        mapKey = "east7";

                    }

                    // 東1・東2・東3ホール
                    else if (
                        [
                            "東1ホール",
                            "東2ホール",
                            "東3ホール"
                        ].includes(circle.area)
                    ) {

                        mapKey = "east123";

                    }

                    // 南1・南2ホール
                    else if (
                        [
                            "南1ホール",
                            "南2ホール",
                            "南12ホール"
                        ].includes(circle.area)
                    ) {

                        mapKey = "south12";

                    }

                    // 西1・西2ホール
                    else if (
                        [
                            "西1ホール",
                            "西2ホール"
                        ].includes(circle.area)
                    ) {

                        mapKey = "west12";

                    }


                    // 地図の種類が決定できない場合
                    if (!mapKey) {

                        alert(
                            "このサークルのホールは未確認です。"
                        );

                        return;
                    }


                    // 地図表示機能を呼び出す
                    if (
                        typeof window.showCircleOnMap === "function"
                    ) {

                        window.showCircleOnMap(
                            mapKey,
                            circle.id,
                            circle.name
                        );

                    } else {

                        alert(
                            "地図機能を読み込めていません。"
                        );
                    }
                });
            }


            // ===================================
            // 購入済みの見た目
            // ===================================

            if (checkbox.checked) {

                row.classList.add("purchased");

            }


            // ===================================
            // チェックボックスの変更
            // ===================================

            checkbox.addEventListener("change", () => {

                // 購入状態を更新
                savedData[circle.id] = checkbox.checked;

                // ブラウザに保存
                localStorage.setItem(
                    "circleChecks",
                    JSON.stringify(savedData)
                );

                // 行の見た目を変更
                row.classList.toggle(
                    "purchased",
                    checkbox.checked
                );

                // 進捗を更新
                updateProgress();

                // 一覧を再表示
                renderCircles();
            });


            // ===================================
            // 11. 行に各要素を追加
            // ===================================

            row.appendChild(checkbox);

            row.appendChild(name);

            row.appendChild(location);

            row.appendChild(priority);

            // S・Aのみ地図ボタンを追加
            if (mapButton) {

                row.appendChild(mapButton);

            }

            // サークル一覧に追加
            list.appendChild(row);

        }); // groupedCircles[area].forEach の終了

    }); // sortedAreas.forEach の終了


    // ===================================
    // 12. 検索結果がない場合
    // ===================================

    if (filteredCircles.length === 0) {

        const message = document.createElement("p");

        message.textContent =
            "条件に合うサークルはありません。";

        list.appendChild(message);
    }

} // renderCircles() の終了


// ===================================
// 13. 検索・絞り込みのイベント
// ===================================

// サークル名検索
searchInput.addEventListener(
    "input",
    renderCircles
);

// ホール絞り込み
areaFilter.addEventListener(
    "change",
    renderCircles
);

// 優先度絞り込み
priorityFilter.addEventListener(
    "change",
    renderCircles
);

// 購入状況絞り込み
statusFilter.addEventListener(
    "change",
    renderCircles
);


// ===================================
// 14. 最初の画面を表示
// ===================================

updateProgress();

renderCircles();