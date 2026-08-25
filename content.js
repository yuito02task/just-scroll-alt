// スクロール倍率のデフォルト値
let scrollMultiplier = 3;

// ストレージから設定値を読み込む
function loadSettings() {
  try {
    chrome.storage.local.get({ multiplier: 3 }, (items) => {
      if (chrome.runtime.lastError) {
        console.error('[Alt Scroll Booster] Failed to load settings:', chrome.runtime.lastError);
        return;
      }
      if (items && typeof items.multiplier === 'number') {
        scrollMultiplier = Math.round(items.multiplier);
      }
    });
  } catch (error) {
    console.error('[Alt Scroll Booster] Exception while loading settings:', error);
  }
}

// ストレージの変更検知リスナーを設定する
function setupStorageListener() {
  try {
    chrome.storage.onChanged.addListener((changes, areaName) => {
      if (areaName === 'local' && changes.multiplier) {
        const newValue = changes.multiplier.newValue;
        if (typeof newValue === 'number') {
          scrollMultiplier = Math.round(newValue);
        }
      }
    });
  } catch (error) {
    console.error('[Alt Scroll Booster] Exception while setting up storage listener:', error);
  }
}

// イベントターゲットから上に向かって垂直方向にスクロール可能な親要素を探す
function findScrollableParent(element) {
  let parent = element;
  
  try {
    while (parent) {
      // documentElement または body に達した場合は window を返す
      if (parent === document.documentElement || parent === document.body) {
        return window;
      }
      
      // 親要素のCSSスタイルを取得
      const style = window.getComputedStyle(parent);
      const overflowY = style.overflowY;
      
      // スクロール可能なスタイル設定か（auto または scroll）
      const isScrollableStyle = overflowY === 'auto' || overflowY === 'scroll';
      
      // 実際にスクロール可能な高さがあるか（スクロール領域が存在するか）
      const hasScrollableContent = parent.scrollHeight > parent.clientHeight;
      
      if (isScrollableStyle && hasScrollableContent) {
        return parent;
      }
      
      parent = parent.parentElement;
    }
  } catch (error) {
    console.error('[Alt Scroll Booster] Error while finding scrollable parent:', error);
  }
  
  return window;
}

// マウスホイールのイベントハンドラー
function handleWheelEvent(e) {
  // Altキーが押されていない場合は通常のスクロールを行うため処理をスキップ
  if (!e.altKey) {
    return;
  }
  
  // デフォルトのスクロール動作を抑止
  e.preventDefault();
  
  try {
    // イベントが発生した要素から、スクロールすべき親要素を特定する
    const scrollTarget = findScrollableParent(e.target);
    
    // スクロール量を計算（通常の移動量 deltaY * 設定された倍率）
    const scrollAmount = e.deltaY * scrollMultiplier;
    
    // スクロールを実行する（スムーズスクロールではなく、VSCode同様に 'auto' (即時) で実行）
    if (scrollTarget === window) {
      window.scrollBy({
        top: scrollAmount,
        left: 0,
        behavior: 'auto'
      });
    } else {
      scrollTarget.scrollBy({
        top: scrollAmount,
        left: 0,
        behavior: 'auto'
      });
    }
  } catch (error) {
    console.error('[Alt Scroll Booster] Error during scroll execution:', error);
  }
}

// 初期化処理
function initialize() {
  // 設定を読み込む
  loadSettings();
  
  // 設定変更の監視を開始する
  setupStorageListener();
  
  // ホイールイベントリスナーを登録（passive: false でデフォルト挙動のキャンセルを可能にする）
  window.addEventListener('wheel', handleWheelEvent, { passive: false });
}

// 処理を開始する
initialize();
