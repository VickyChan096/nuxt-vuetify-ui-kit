<script setup lang="ts">
const isOpen = ref(false)
const listId = useId()
</script>

<template>
  <div class="field-notes">
    <button
      type="button"
      class="notes-toggle showcase-text-body-medium"
      :aria-expanded="isOpen"
      :aria-controls="listId"
      @click="isOpen = !isOpen"
    >
      欄位共用說明
      <VIcon :icon="isOpen ? 'mdi:chevron-up' : 'mdi:chevron-down'" size="1.25rem" aria-hidden="true" />
    </button>
    <ul v-show="isOpen" :id="listId" class="showcase-notes showcase-text-body">
      <li>元件不做驗證：由頁面檢查後，把錯誤文字傳給 <code>error-messages</code></li>
      <li>未設定 <code>placeholder</code> 時，自動顯示動作文字加上標籤文字</li>
      <li>樣式由 <code>variant</code> 控制：outlined、underlined；underlined 固定使用 compact</li>
      <li>
        框線透明度客製：一般狀態改用 <code>--component-VControl-outline-opacity</code>；滑過、聚焦、錯誤時維持 Vuetify
        預設
      </li>
      <li>停用狀態的透明度客製為 <code>--component-VControl-disabled-opacity</code></li>
      <li>保留 <code>readonly</code> 模式：可看到內容但不能修改，也不顯示清除按鈕</li>
      <li>
        outlined 的左右內距客製為
        <code>--component-Common-details-padding-inline</code>：文字左側，以及有前、後圖示時圖示外側的距離
      </li>
      <li>
        錯誤訊息列的上下間距客製：上方 <code>--component-Common-details-padding-top</code>、下方
        <code>--component-Common-details-padding-bottom</code>；後面接 hint 時下方不留間距
      </li>
      <li>
        outlined 的錯誤訊息左右縮排客製為 <code>--component-Common-details-padding-inline</code>，與輸入文字對齊；hint
        也套用相同縮排
      </li>
      <li>
        <code>hint</code> 為客製功能（Vuetify 原生的 hint
        有錯誤時會被錯誤訊息取代，所以未使用）：固定顯示在欄位下方，有錯誤時仍保留、排在錯誤訊息下方；寬度與輸入框相同，字級與錯誤訊息相同
      </li>
      <li><code>unit</code> 為客製功能：單位顯示在輸入框右側，與輸入文字對齊，文字樣式與標籤相同</li>
      <li>
        <code>append-inner-icon</code> 圖示按鈕客製：可用鍵盤操作並有聚焦外框，按鈕名稱由
        <code>append-inner-icon-label</code> 設定
      </li>
      <li>標籤有三種位置：上方（預設）、行內、隱藏（畫面上不顯示，報讀軟體仍會念出）</li>
      <li>
        多個行內標籤要對齊時，在外層設 <code>--field-label-width</code> 統一欄寬、<code>--field-label-align</code>
        控制靠左或靠右；標籤與第一行文字垂直置中對齊，換行時從欄位頂端往下延伸
      </li>
      <li>
        說明文字有三種：<code>hint</code> 固定顯示在欄位下方、<code>tooltip</code> 聚焦時顯示、<code>label-info</code>
        在標籤旁加說明圖示
      </li>
      <li>沒有錯誤時不保留訊息列的空間（<code>hide-details</code> 預設開啟），有錯誤時才顯示</li>
    </ul>
  </div>
</template>

<style lang="scss" scoped>
.field-notes {
  display: grid;
  gap: 0.5rem;
  margin-block-start: 0.75rem;
  padding: 0.75rem 1rem;
  border-radius: 4px;
  background-color: var(--color-background-secondary);
}

.notes-toggle {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0;
  border: 0;
  border-radius: 4px;
  background: none;
  color: var(--color-primary);
  cursor: pointer;

  &:focus-visible {
    outline: var(--focus-visible);
    outline-offset: 2px;
  }
}
</style>
