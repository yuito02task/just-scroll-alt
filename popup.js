// 初期デフォルト倍率
const DEFAULT_MULTIPLIER = 3;
let toastTimeout = null;

// i18nテキストの適用
function applyLocalization() {
  document.querySelectorAll('[data-locale]').forEach(elem => {
    const localeKey = elem.getAttribute('data-locale');
    const message = chrome.i18n.getMessage(localeKey);
    if (message) {
      elem.textContent = message;
    }
  });
}

// 設定を読み込み、UIに適用する
function loadSettings() {
  chrome.storage.local.get({ multiplier: DEFAULT_MULTIPLIER }, (items) => {
    if (chrome.runtime.lastError) {
      console.error('Failed to load settings:', chrome.runtime.lastError);
      return;
    }
    const val = items.multiplier;
    updateUI(val);
  });
}

// UIの値を更新する
function updateUI(value) {
  const number = document.getElementById('multiplierNumber');
  number.value = value;
}

// 保存完了インジケータ（ラベル横）を表示する
function showSavedIndicator() {
  const indicator = document.getElementById('savedIndicator');
  indicator.classList.remove('hidden');
  
  // DOMレンダリング後のトランジション開始のためのタイマー
  setTimeout(() => {
    indicator.classList.add('show');
  }, 10);

  if (toastTimeout) {
    clearTimeout(toastTimeout);
  }

  // 1秒後にフェードアウト
  toastTimeout = setTimeout(() => {
    indicator.classList.remove('show');
    // トランジション（0.2秒）終了後に要素を非表示にする
    setTimeout(() => {
      if (!indicator.classList.contains('show')) {
        indicator.classList.add('hidden');
      }
    }, 200);
  }, 1000);
}

// 設定をストレージに保存する
function saveMultiplier(value) {
  const intValue = parseInt(value, 10);
  if (isNaN(intValue) || intValue < 1) {
    return;
  }
  
  chrome.storage.local.set({ multiplier: intValue }, () => {
    if (chrome.runtime.lastError) {
      console.error('Failed to save settings:', chrome.runtime.lastError);
      return;
    }
    showSavedIndicator();
  });
}

// イベントリスナーのセットアップ
function setupEventListeners() {
  const number = document.getElementById('multiplierNumber');
  const decBtn = document.getElementById('decrementBtn');
  const incBtn = document.getElementById('incrementBtn');

  // 数値入力値の変更時に保存
  number.addEventListener('change', (e) => {
    let val = parseInt(e.target.value, 10);
    
    // 入力値の制限（下限のみ）
    if (isNaN(val) || val < 1) val = 1;
    
    e.target.value = val;
    saveMultiplier(val);
  });

  // マイナスボタンクリック時
  decBtn.addEventListener('click', () => {
    let val = parseInt(number.value, 10);
    if (isNaN(val)) val = DEFAULT_MULTIPLIER;
    val = Math.max(1, val - 1);
    number.value = val;
    saveMultiplier(val);
  });

  // プラスボタンクリック時
  incBtn.addEventListener('click', () => {
    let val = parseInt(number.value, 10);
    if (isNaN(val)) val = DEFAULT_MULTIPLIER;
    val = val + 1;
    number.value = val;
    saveMultiplier(val);
  });
}

// 起動処理
document.addEventListener('DOMContentLoaded', () => {
  applyLocalization();
  loadSettings();
  setupEventListeners();
});
