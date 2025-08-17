<template>
  <a-layout-sider 
    :collapsed="collapsed" 
    collapsible 
    @update:collapsed="newValue => emit('update:collapsed', newValue)"
  >
    <div class="logo">
      <img src="../assets/logo.svg" alt="logo" />
    </div>
    <a-menu 
      theme="dark" 
      mode="inline" 
      v-model:selectedKeys="selectedKeys"
    >
      <a-menu-item key="home" title="Home">
        <template #default>
          <router-link to="/app/home">
            <HomeOutlined />
            <span>Home</span>
          </router-link>
        </template>
      </a-menu-item>
      <a-menu-item key="canvas" title="Canvas">
        <template #default>
          <router-link to="/app/canvas">
            <PictureOutlined />
            <span>Canvas</span>
          </router-link>
        </template>
      </a-menu-item>
    </a-menu>
  </a-layout-sider>
</template>

<script setup>
import { ref } from 'vue';
import { HomeOutlined, PictureOutlined } from '@ant-design/icons-vue';

defineProps({
  collapsed: Boolean,
});
const emit = defineEmits(['update:collapsed']);

const selectedKeys = ref(['home']);
</script>

<style scoped>
.logo {
  height: 64px;
  display: flex;
  align-items: center;
  justify-content: center;
}
.logo img {
  height: 32px;
}
</style>
