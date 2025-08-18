<template>
  <div class="sidebar" v-if="shape">
    <h3><InfoCircleOutlined /> Selected Shape Info</h3>
    <p>
      <strong><BorderOutlined /> Type:</strong> {{ shape.type }}
    </p>
    <div v-if="shape.type === 'line'">
      <p>
        <strong><AimOutlined /> Start:</strong> ({{ shape.startX.toFixed(2) }},
        {{ shape.startY.toFixed(2) }})
      </p>
      <p>
        <strong><AimOutlined /> End:</strong> ({{ shape.endX.toFixed(2) }},
        {{ shape.endY.toFixed(2) }})
      </p>
    </div>
    <div v-else-if="shape.type === 'polygon'">
      <p>
        <strong><LineOutlined /> Points:</strong>
      </p>
      <div v-for="(point, index) in shape.points" :key="index">
        {{ String.fromCharCode(65 + index) }} : ({{ point.x.toFixed(2) }},
        {{ point.y.toFixed(2) }})
      </div>
      <a-divider />
      <h4>Dimensions</h4>
      <a-form layout="vertical">
        <a-form-item label="Longueur (m)">
          <a-input-number
            v-model:value="shape.longueur"
            :min="0"
            @change="updateDimensions"
            style="width: 100%"
          />
        </a-form-item>
        <a-form-item label="Largeur (m)">
          <a-input-number
            v-model:value="shape.largeur"
            :min="0"
            @change="updateDimensions"
            style="width: 100%"
          />
        </a-form-item>
        <a-form-item label="Surface (m²)">
          <a-input v-model:value="shape.surface" readonly />
        </a-form-item>
      </a-form>
    </div>
    <div v-else-if="shape.type === 'cotation'">
      <p>
        <strong><AimOutlined /> Start:</strong> ({{ shape.startX.toFixed(2) }},
        {{ shape.startY.toFixed(2) }})
      </p>
      <p>
        <strong><AimOutlined /> End:</strong> ({{ shape.endX.toFixed(2) }},
        {{ shape.endY.toFixed(2) }})
      </p>
      <p>
        <strong><LineOutlined /> Length:</strong> {{ shape.length }}px
      </p>
    </div>
    <a-divider />
    <a-button type="danger" @click="emit('delete-shape', shape.id)" block>
      <DeleteOutlined /> Delete Shape
    </a-button>
    <a-button type="primary" @click="emit('activate-edit-mode', shape.id)" block style="margin-top: 10px;">
      <EditOutlined /> Edit Mode
    </a-button>
  </div>
</template>

<script setup>
import { defineProps, defineEmits } from 'vue';
import {
  InfoCircleOutlined,
  BorderOutlined,
  AimOutlined,
  LineOutlined,
  DeleteOutlined,
  EditOutlined,
} from "@ant-design/icons-vue";
import { Form, InputNumber, Input, Divider } from 'ant-design-vue';

const props = defineProps({
  shape: Object,
});

const emit = defineEmits(["update:shape-dimensions", "delete-shape", "activate-edit-mode"]);

const updateDimensions = () => {
  emit("update:shape-dimensions", {
    longueur: props.shape.longueur,
    largeur: props.shape.largeur,
    id: props.shape.id, // Assuming shape has an ID for identification
  });
};
</script>

<style scoped>
.sidebar {
  background-color: #f0f0f0;
  border-left: 1px solid #ccc;
  padding: 16px;
  box-sizing: border-box;
  overflow-y: auto;
  height: 100%; /* Ensure it takes full height of its parent sider */
}
</style>
