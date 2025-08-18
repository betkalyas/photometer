<template>
  <a-layout-sider 
    :collapsed="collapsed" 
    collapsible 
    @update:collapsed="newValue => emit('update:collapsed', newValue)"
    class="custom-sider"
  >
    <div class="logo">
      <router-link to="/">
        <img src="../assets/logo.svg" alt="logo" />
      </router-link>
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
      <a-menu-item key="dashboard" title="Dashboard">
        <template #default>
          <router-link to="/app/dashboard">
            <DashboardOutlined />
            <span>Dashboard</span>
          </router-link>
        </template>
      </a-menu-item>
      <a-menu-item key="chlore" title="Chlore">
        <template #default>
          <router-link to="/app/chlore">
            <ExperimentOutlined />
            <span>Chlore</span>
          </router-link>
        </template>
      </a-menu-item>
      <a-menu-item key="metrics" title="Metrics">
        <template #default>
          <router-link to="/app/metrics">
            <LineChartOutlined />
            <span>Metrics</span>
          </router-link>
        </template>
      </a-menu-item>
      <a-menu-item key="settings" title="Settings">
        <template #default>
          <router-link to="/app/settings">
            <SettingOutlined />
            <span>Settings</span>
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
import { ref, watch } from 'vue';
import { useRoute } from 'vue-router';
import { HomeOutlined, PictureOutlined, DashboardOutlined, ExperimentOutlined, LineChartOutlined, SettingOutlined } from '@ant-design/icons-vue';

defineProps({
  collapsed: Boolean,
});
const emit = defineEmits(['update:collapsed']);

const selectedKeys = ref([]); // Initialize as empty
const route = useRoute();

watch(route, (newRoute) => {
  if (newRoute.path.includes('/app/home')) {
    selectedKeys.value = ['home'];
  } else if (newRoute.path.includes('/app/dashboard')) {
    selectedKeys.value = ['dashboard'];
  } else if (newRoute.path.includes('/app/chlore')) {
    selectedKeys.value = ['chlore'];
  } else if (newRoute.path.includes('/app/metrics')) {
    selectedKeys.value = ['metrics'];
  } else if (newRoute.path.includes('/app/settings')) {
    selectedKeys.value = ['settings'];
  } else if (newRoute.path.includes('/app/canvas')) {
    selectedKeys.value = ['canvas'];
  } else {
    selectedKeys.value = []; // No matching route, no selection
  }
}, { immediate: true }); // Run immediately on component mount
</script>

<style scoped>
.logo {
  height: 64px;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: #001529; /* Match landing page dark background */
}
.logo img {
  height: 32px;
}

.custom-sider {
  background-color: #001529 !important; /* Ensure it overrides default Ant Design styles */
}
</style>
