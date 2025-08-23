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
            class="dimension-input"
          />
        </a-form-item>
        <a-form-item label="Largeur (m)">
          <a-input-number
            v-model:value="shape.largeur"
            :min="0"
            @change="updateDimensions"
            class="dimension-input"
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
    <a-button type="primary" @click="emit('activate-edit-mode', shape.id)" block class="edit-button">
      <EditOutlined /> Edit Mode
    </a-button>
    <a-divider />
    <h4>Appearance</h4>
    <a-form layout="vertical">
      <a-form-item label="Color">
        <a-select 
          :value="shape.color || getDefaultColor(shape.type)" 
          @change="updateShapeColor" 
          class="color-select"
        >
          <a-select-option value="#ff0000">Red</a-select-option>
          <a-select-option value="#0000ff">Blue</a-select-option>
          <a-select-option value="#008000">Green</a-select-option>
          <a-select-option value="#ffff00">Yellow</a-select-option>
          <a-select-option value="#ffa500">Orange</a-select-option>
          <a-select-option value="#800080">Purple</a-select-option>
          <a-select-option value="#000000">Black</a-select-option>
          <a-select-option value="#ffffff">White</a-select-option>
        </a-select>
      </a-form-item>
    </a-form>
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
import { Form, InputNumber, Input, Divider, Select } from 'ant-design-vue';
import '../assets/css/shape-info-sidebar.css';

const props = defineProps({
  shape: Object,
});

const emit = defineEmits(["update:shape-dimensions", "delete-shape", "activate-edit-mode", "update:shape-color"]);

const updateDimensions = () => {
  emit("update:shape-dimensions", {
    longueur: props.shape.longueur,
    largeur: props.shape.largeur,
    id: props.shape.id, // Assuming shape has an ID for identification
  });
};

const getDefaultColor = (type) => {
  switch (type) {
    case 'line':
      return '#ff0000'; // red
    case 'polygon':
      return '#0000ff'; // blue
    case 'cotation':
      return '#008000'; // green
    default:
      return '#000000'; // black
  }
};

const updateShapeColor = (color) => {
  emit("update:shape-color", {
    id: props.shape.id,
    color: color
  });
};
</script>

<style scoped>
/* Styles moved to ../assets/css/shape-info-sidebar.css */
</style>
