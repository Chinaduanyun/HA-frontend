/* ========================================
   Home Assistant Configuration
   ======================================== */

const DEFAULT_HA_CONFIG = {
  url: 'http://127.0.0.1:8123',
  wsUrl: 'ws://127.0.0.1:8123/api/websocket',
  token: 'REPLACE_WITH_LONG_LIVED_ACCESS_TOKEN'
};

const HA_LOCAL_CONFIG = window.HA_LOCAL_CONFIG || {};

const HA_CONFIG = {
  ...DEFAULT_HA_CONFIG,
  ...HA_LOCAL_CONFIG
};

if (HA_CONFIG.token === DEFAULT_HA_CONFIG.token) {
  console.warn('[Config] Missing local token, update js/config.local.js before connecting.');
}

/* ========================================
   Room Definitions
   ======================================== */

const ROOMS = {
  living: {
    name: '🛋️ 主厅',
    devices: {
      lights: [
        { id: 'switch.lemesh_cn_1089778290_sw0a04_on_p_2_1', name: '客厅灯带' },
        { id: 'switch.xiaomi_cn_710409068_86v1_on_p_10_1', name: '客厅左筒灯' },
        { id: 'switch.xiaomi_cn_710409068_86v1_on_p_11_1', name: '客厅射灯' },
        { id: 'switch.xiaomi_cn_710409068_86v1_on_p_12_1', name: '客厅右筒灯' },
        { id: 'switch.lemesh_cn_1156340901_sw0a04_on_p_2_1', name: '氛围灯带' }
      ]
    }
  },
  dining: {
    name: '🍽️ 餐厅',
    devices: {
      lights: [
        { id: 'switch.lemesh_cn_1156257548_sw0a04_on_p_2_1', name: '餐厅右筒灯' },
        { id: 'switch.lemesh_cn_1156340403_sw0a04_on_p_2_1', name: '餐厅射灯' },
        { id: 'switch.lemesh_cn_1156340455_sw0a04_on_p_2_1', name: '餐厅左筒灯' }
      ]
    }
  },
  master: {
    name: '🛏️ 主卧',
    devices: {
      climate: { id: 'climate.210006721828445_climate', name: '主卧空调' },
      lights: []
    }
  },
  second: {
    name: '🛏️ 次卧',
    devices: {
      climate: { id: 'climate.208907210230145_climate', name: '次卧空调' },
      lights: []
    }
  },
  bathroom: {
    name: '🚿 浴室',
    devices: {
      lights: [
        { id: 'light.topwit_cn_2142859589_rzw76_s_2_light', name: '浴霸照明' },
        { id: 'switch.lemesh_cn_1156340819_sw0a04_on_p_2_1', name: '镜前灯' }
      ],
      switches: [
        { id: 'switch.topwit_cn_2142859589_rzw76_blow_p_4_7', name: '浴霸吹风' },
        { id: 'switch.topwit_cn_2142859589_rzw76_ventilation_p_4_8', name: '浴霸换气' }
      ]
    }
  },
  kitchen: {
    name: '🍳 厨房',
    devices: {
      lights: [
        { id: 'switch.lemesh_cn_1156340123_sw0a04_on_p_2_1', name: '厨房灯' }
      ]
    }
  },
  corridor: {
    name: '🚪 过道',
    devices: {
      lights: [
        { id: 'switch.lemesh_cn_1156340153_sw0a04_on_p_2_1', name: '进门灯' },
        { id: 'switch.lemesh_cn_1156257886_sw0a04_on_p_2_1', name: '过道灯' }
      ]
    }
  }
};

/* ========================================
   Device Categories
   ======================================== */

const DEVICES = {
  climates: [
    { id: 'climate.210006721828445_climate', name: '主卧空调', room: 'master' },
    { id: 'climate.208907210230145_climate', name: '次卧空调', room: 'second' }
  ],
  lights: [
    { id: 'switch.lemesh_cn_1089778290_sw0a04_on_p_2_1', name: '客厅灯带', room: 'living' },
    { id: 'switch.xiaomi_cn_710409068_86v1_on_p_10_1', name: '客厅左筒灯', room: 'living' },
    { id: 'switch.xiaomi_cn_710409068_86v1_on_p_11_1', name: '客厅射灯', room: 'living' },
    { id: 'switch.xiaomi_cn_710409068_86v1_on_p_12_1', name: '客厅右筒灯', room: 'living' },
    { id: 'switch.lemesh_cn_1156340901_sw0a04_on_p_2_1', name: '氛围灯带', room: 'living' },
    { id: 'switch.lemesh_cn_1156257548_sw0a04_on_p_2_1', name: '餐厅右筒灯', room: 'dining' },
    { id: 'switch.lemesh_cn_1156340403_sw0a04_on_p_2_1', name: '餐厅射灯', room: 'dining' },
    { id: 'switch.lemesh_cn_1156340455_sw0a04_on_p_2_1', name: '餐厅左筒灯', room: 'dining' },
    { id: 'light.topwit_cn_2142859589_rzw76_s_2_light', name: '浴霸照明', room: 'bathroom' },
    { id: 'switch.lemesh_cn_1156340819_sw0a04_on_p_2_1', name: '镜前灯', room: 'bathroom' },
    { id: 'switch.lemesh_cn_1156340123_sw0a04_on_p_2_1', name: '厨房灯', room: 'kitchen' },
    { id: 'switch.lemesh_cn_1156340153_sw0a04_on_p_2_1', name: '进门灯', room: 'corridor' },
    { id: 'switch.lemesh_cn_1156257886_sw0a04_on_p_2_1', name: '过道灯', room: 'corridor' }
  ],
  heater: {
    id: 'water_heater.208907210068081_water_heater',
    powerSwitch: 'switch.208907210068081_power',
    name: '燃气热水器'
  },
  vacuum: {
    id: 'vacuum.dreame_cn_639125127_r2228',
    name: '扫地机器人'
  },
  media: {
    id: 'media_player.ke_ting_dian_shi_dlnatou_ping',
    name: '客厅电视'
  }
};

/* ========================================
   Mode Mappings
   ======================================== */

const HVAC_MODES = {
  off: '关闭',
  cool: '制冷',
  heat: '制热',
  dry: '除湿',
  fan_only: '送风',
  auto: '自动'
};

const FAN_MODES = {
  silent: '静音',
  low: '低速',
  medium: '中速',
  high: '高速',
  auto: '自动'
};

const VACUUM_STATES = {
  docked: '已回充',
  cleaning: '清扫中',
  idle: '待机',
  paused: '已暂停',
  returning: '回充中',
  error: '错误'
};