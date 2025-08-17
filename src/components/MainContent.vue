<template>
  <a-layout-content style="margin: 0;">
    <div :style="{ padding: '24px', background: '#fff', minHeight: 'calc(100vh - 64px)' }">
      <router-view />
    </div>
  </a-layout-content>
</template>