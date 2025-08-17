<template>
  <a-layout-header style="background: #fff; padding: 0 24px; display: flex; justify-content: space-between; align-items: center;">
    <h2>Photometer</h2>
    <a-dropdown>
      <a class="ant-dropdown-link" @click.prevent>
        <a-avatar>
          <template #icon><UserOutlined /></template>
        </a-avatar>
        <span style="margin-left: 8px;">User Name</span>
      </a>
      <template #overlay>
        <a-menu>
          <a-menu-item key="profile">
            <template #icon>
              <ProfileOutlined />
            </template>
            <span>Profile</span>
          </a-menu-item>
          <a-menu-item key="settings">
            <template #icon>
              <SettingOutlined />
            </template>
            <span>Settings</span>
          </a-menu-item>
          <a-menu-divider />
          <a-menu-item key="logout">
            <template #icon>
              <LogoutOutlined />
            </template>
            <span>Logout</span>
          </a-menu-item>
        </a-menu>
      </template>
    </a-dropdown>
  </a-layout-header>
</template>

<script setup>
import { 
  UserOutlined,
  ProfileOutlined,
  SettingOutlined,
  LogoutOutlined
} from '@ant-design/icons-vue';
</script>
