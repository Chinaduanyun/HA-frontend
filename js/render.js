/* ========================================
   Render Module
   Modern Dark Cinema Style
   ======================================== */

const Render = (function() {
  let currentPage = 'home';
  let currentRoom = 'living';
  let currentDeviceTab = 'lights';

  // 收藏管理
  const FAVORITES_KEY = 'sensor_favorites';

  function getFavorites() {
    try {
      return JSON.parse(localStorage.getItem(FAVORITES_KEY) || '[]');
    } catch {
      return [];
    }
  }

  function toggleFavorite(entityId) {
    const favorites = getFavorites();
    const index = favorites.indexOf(entityId);

    if (index === -1) {
      favorites.push(entityId);
    } else {
      favorites.splice(index, 1);
    }

    localStorage.setItem(FAVORITES_KEY, JSON.stringify(favorites));
    renderStatus(); // 重新渲染以更新排序
  }

  /* ========================================
     Main Render
     ======================================== */

  function init() {
    renderNavigation();
    showPage('home');
  }

  function showPage(page) {
    currentPage = page;

    // Update navigation active state
    document.querySelectorAll('.nav-item, .sidebar-item').forEach(item => {
      item.classList.toggle('active', item.dataset.page === page);
    });

    // Hide all pages, show current
    document.querySelectorAll('.page').forEach(p => {
      p.classList.toggle('hidden', p.id !== `page-${page}`);
    });

    // Render page content
    switch (page) {
      case 'home': renderHome(); break;
      case 'rooms': renderRooms(); break;
      case 'devices': renderDevices(); break;
      case 'status': renderStatus(); break;
      case 'settings': renderSettings(); break;
    }
  }

  /* ========================================
     Navigation
     ======================================== */

  function renderNavigation() {
    // Top nav weather
    renderWeather();

    // Sidebar theme selector
    const themeContainer = document.getElementById('themeSelector');
    if (themeContainer) {
      themeContainer.innerHTML = Themes.renderSelector();
    }
  }

  function renderWeather() {
    const weather = WS.getState('weather.wo_de_jia');
    const tempEl = document.getElementById('weatherTemp');
    const statusEl = document.getElementById('weatherStatus');

    if (weather) {
      if (tempEl) tempEl.textContent = `${weather.attributes?.temperature || '--'}°C`;
      if (statusEl) statusEl.textContent = weather.state || '--';
    }
  }

  function renderConnectionStatus(connected) {
    const dot = document.getElementById('statusDot');
    const mobileDot = document.getElementById('statusDotMobile');
    const text = document.getElementById('statusText');

    if (dot) {
      dot.classList.toggle('connected', connected);
    }
    if (mobileDot) {
      mobileDot.classList.toggle('connected', connected);
    }
    if (text) {
      text.textContent = connected ? '已连接' : '未连接';
      text.style.color = connected ? 'var(--success)' : 'var(--danger)';
    }
  }

  /* ========================================
     Home Page
     ======================================== */

  function renderHome() {
    renderSunInfo();
    renderRoomCards();
    renderHeater();
  }

  function renderSunInfo() {
    const sun = WS.getState('sun.sun');
    const sunriseEl = document.getElementById('sunrise');
    const sunsetEl = document.getElementById('sunset');
    const sunStateEl = document.getElementById('sunState');

    if (sun) {
      const rise = new Date(sun.attributes?.next_rising).toLocaleTimeString('zh-CN', {
        hour: '2-digit', minute: '2-digit'
      });
      const set = new Date(sun.attributes?.next_setting).toLocaleTimeString('zh-CN', {
        hour: '2-digit', minute: '2-digit'
      });

      if (sunriseEl) sunriseEl.textContent = rise;
      if (sunsetEl) sunsetEl.textContent = set;
      if (sunStateEl) sunStateEl.textContent = sun.state === 'above_horizon' ? '☀️ 白天' : '🌙 夜间';
    }
  }

  function renderRoomCards() {
    const container = document.getElementById('roomCards');
    if (!container) return;

    let html = '';

    Object.entries(ROOMS).forEach(([key, room]) => {
      const climate = room.devices.climate;
      const lights = room.devices.lights || [];
      const switches = room.devices.switches || [];

      // Get status
      let statusText = '';
      let statusClass = '';

      if (climate) {
        const state = WS.getState(climate.id);
        if (state) {
          statusText = `${state.attributes?.current_temperature || '--'}°C`;
          statusClass = state.state !== 'off' ? 'text-accent' : '';
        }
      } else if (lights.length > 0) {
        const onCount = lights.filter(l => WS.getState(l.id)?.state === 'on').length;
        statusText = `${onCount}/${lights.length}灯`;
      }

      html += `
        <div class="card room-card" onclick="Render.showRoom('${key}')">
          <div class="room-name">${room.name}</div>
          <div class="room-status ${statusClass}" style="color: ${statusClass ? '' : 'var(--fg-muted)'}">
            ${statusText || '—'}
          </div>
        </div>
      `;
    });

    container.innerHTML = html;
  }

  function renderHeater() {
    const heater = WS.getState('water_heater.208907210068081_water_heater');
    const power = WS.getState('switch.208907210068081_power');

    const tempEl = document.getElementById('heaterTemp');
    const statusEl = document.getElementById('heaterStatus');
    const switchEl = document.getElementById('heaterSwitch');

    if (heater) {
      if (tempEl) tempEl.textContent = heater.attributes?.temperature || '--';
    }

    if (power) {
      const isOn = power.state === 'on';
      if (statusEl) {
        statusEl.textContent = isOn ? '已开启' : '关闭';
        statusEl.style.color = isOn ? 'var(--success)' : 'var(--fg-muted)';
      }
      if (switchEl) {
        switchEl.classList.toggle('on', isOn);
      }
    }
  }

  /* ========================================
     Rooms Page
     ======================================== */

  function showRoom(roomId) {
    currentRoom = roomId;
    showPage('rooms');

    // Update tabs
    document.querySelectorAll('.room-tab').forEach(tab => {
      tab.classList.toggle('active', tab.dataset.room === roomId);
    });

    renderRoomContent();
  }

  function renderRooms() {
    renderRoomTabs();
    renderRoomContent();
  }

  function renderRoomTabs() {
    const container = document.getElementById('roomTabs');
    if (!container) return;

    container.innerHTML = Object.entries(ROOMS).map(([key, room]) => `
      <div class="tab room-tab ${key === currentRoom ? 'active' : ''}"
           data-room="${key}"
           onclick="Render.showRoom('${key}')">
        ${room.name}
      </div>
    `).join('');
  }

  function renderRoomContent() {
    const container = document.getElementById('roomContent');
    if (!container) return;

    const room = ROOMS[currentRoom];
    if (!room) return;

    let html = '';

    // Climate
    if (room.devices.climate) {
      html += renderClimateCard(room.devices.climate);
    }

    // Lights
    if (room.devices.lights?.length) {
      room.devices.lights.forEach(light => {
        html += renderDeviceCard(light, 'light');
      });
    }

    // Switches
    if (room.devices.switches?.length) {
      room.devices.switches.forEach(sw => {
        html += renderDeviceCard(sw, 'switch');
      });
    }

    container.innerHTML = html || '<div class="empty-state"><div class="empty-state-icon">🏠</div><div class="empty-state-text">暂无设备</div></div>';
  }

  function renderClimateCard(climate) {
    const state = WS.getState(climate.id);
    if (!state) return '';

    const isOn = state.state !== 'off';
    const temp = state.attributes?.temperature || 24;
    const currentTemp = state.attributes?.current_temperature || '--';
    const mode = state.state;
    const fanMode = state.attributes?.fan_mode || 'auto';

    return `
      <div class="card">
        <div class="card-header">
          <div>
            <div class="card-title">${climate.name}</div>
            <div class="card-subtitle">室温: ${currentTemp}°C</div>
          </div>
          <div class="switch ${isOn ? 'on' : ''}" onclick="Services.toggleClimate('${climate.id}')">
            <div class="switch-knob"></div>
          </div>
        </div>

        ${isOn ? `
          <div class="climate-display">
            <div class="climate-label">设定温度 <span>${temp}°C</span></div>
            <div class="climate-temp">${temp}<small>°C</small></div>
            <input type="range" class="slider" min="16" max="30" value="${temp}" step="0.5"
                   onchange="Services.setClimateTemp('${climate.id}', this.value)">
          </div>

          <div class="mode-buttons">
            ${['cool', 'heat', 'dry', 'fan_only', 'auto'].map(m => `
              <div class="mode-btn ${mode === m ? 'active' : ''}"
                   onclick="Services.setClimateMode('${climate.id}', '${m}')">
                ${HVAC_MODES[m] || m}
              </div>
            `).join('')}
          </div>
        ` : ''}
      </div>
    `;
  }

  function renderDeviceCard(device, type) {
    const state = WS.getState(device.id);
    const isOn = state?.state === 'on';

    return `
      <div class="card device-card" onclick="Services.toggle${type === 'light' ? 'Light' : 'Switch'}('${device.id}')">
        <div class="device-info">
          <div class="device-name">${device.name}</div>
          <div class="device-status ${isOn ? 'on' : ''}">${isOn ? '已开启' : '关闭'}</div>
        </div>
        <div class="switch ${isOn ? 'on' : ''}">
          <div class="switch-knob"></div>
        </div>
      </div>
    `;
  }

  /* ========================================
     Devices Page
     ======================================== */

  function showDeviceTab(tab) {
    currentDeviceTab = tab;

    document.querySelectorAll('.device-tab').forEach(t => {
      t.classList.toggle('active', t.dataset.tab === tab);
    });

    renderDevices();
  }

  function renderDevices() {
    const container = document.getElementById('deviceContent');
    if (!container) return;

    let html = '';

    switch (currentDeviceTab) {
      case 'lights':
        DEVICES.lights.forEach(light => {
          html += renderDeviceCard(light, 'light');
        });
        html += `
          <div class="flex gap-4 mt-6">
            <button class="btn btn-primary flex-1" onclick="quickAction('allLightsOn')">全部开启</button>
            <button class="btn flex-1" onclick="quickAction('allLightsOff')">全部关闭</button>
          </div>
        `;
        break;

      case 'climates':
        DEVICES.climates.forEach(climate => {
          html += renderClimateCard(climate);
        });
        break;

      case 'heater':
        html += renderHeaterCard();
        break;

      case 'vacuum':
        html += renderVacuumCard();
        break;

      case 'media':
        html += renderMediaCard();
        break;
    }

    container.innerHTML = html || '<div class="empty-state"><div class="empty-state-icon">📱</div><div class="empty-state-text">暂无设备</div></div>';
  }

  function renderHeaterCard() {
    const heater = WS.getState(DEVICES.heater.id);
    const power = WS.getState(DEVICES.heater.powerSwitch);

    if (!heater && !power) return '';

    const isOn = power?.state === 'on';
    const temp = heater?.attributes?.temperature || 42;

    return `
      <div class="card">
        <div class="card-header">
          <div>
            <div class="card-title">🔥 ${DEVICES.heater.name}</div>
            <div class="card-subtitle">设定温度: ${temp}°C</div>
          </div>
          <div class="switch ${isOn ? 'on' : ''}" onclick="Services.toggleSwitch('${DEVICES.heater.powerSwitch}')">
            <div class="switch-knob"></div>
          </div>
        </div>
        ${isOn ? `
          <div class="climate-display">
            <div class="climate-temp">${temp}<small>°C</small></div>
            <input type="range" class="slider" min="35" max="65" value="${temp}" step="1"
                   onchange="WS.callService('water_heater', 'set_temperature', '${DEVICES.heater.id}', {temperature: parseInt(this.value)})">
          </div>
        ` : ''}
      </div>
    `;
  }

  function renderVacuumCard() {
    const vacuum = WS.getState(DEVICES.vacuum.id);
    const status = vacuum?.state || 'idle';

    return `
      <div class="card">
        <div class="card-header">
          <div>
            <div class="card-title">🤖 ${DEVICES.vacuum.name}</div>
            <div class="card-subtitle">状态: ${VACUUM_STATES[status] || status}</div>
          </div>
        </div>
        <div class="grid grid-3 gap-4 mt-4">
          <button class="btn btn-primary" onclick="Services.vacuumCommand('${DEVICES.vacuum.id}', 'start')">开始</button>
          <button class="btn" onclick="Services.vacuumCommand('${DEVICES.vacuum.id}', 'pause')">暂停</button>
          <button class="btn" onclick="Services.vacuumCommand('${DEVICES.vacuum.id}', 'return_to_base')">回充</button>
        </div>
      </div>
    `;
  }

  function renderMediaCard() {
    const media = WS.getState(DEVICES.media.id);
    const status = media?.state || '--';

    return `
      <div class="card">
        <div class="card-header">
          <div>
            <div class="card-title">📺 ${DEVICES.media.name}</div>
            <div class="card-subtitle">状态: ${status}</div>
          </div>
        </div>
        <div class="grid grid-4 gap-4 mt-4">
          <button class="btn btn-icon" onclick="Services.mediaCommand('${DEVICES.media.id}', 'media_play_pause')">▶️</button>
          <button class="btn btn-icon" onclick="Services.mediaCommand('${DEVICES.media.id}', 'volume_up')">🔊</button>
          <button class="btn btn-icon" onclick="Services.mediaCommand('${DEVICES.media.id}', 'volume_down')">🔉</button>
          <button class="btn btn-icon" onclick="Services.mediaCommand('${DEVICES.media.id}', 'media_stop')">⏹️</button>
        </div>
      </div>
    `;
  }

  /* ========================================
     Status Page
     ======================================== */

  function renderStatus() {
    const container = document.getElementById('sensorList');
    if (!container) return;

    const states = WS.getAllStates();
    const favorites = getFavorites();

    // 获取所有传感器
    const sensors = Object.entries(states)
      .filter(([id, state]) => id.startsWith('sensor.') && state.attributes?.friendly_name)
      .filter(([id, state]) => state.state !== 'unknown' && state.state !== 'unavailable')
      .map(([id, state]) => ({
        id,
        name: state.attributes.friendly_name,
        value: state.state,
        unit: state.attributes?.unit_of_measurement || '',
        isFavorite: favorites.includes(id)
      }));

    // 排序：收藏的在前
    sensors.sort((a, b) => {
      if (a.isFavorite && !b.isFavorite) return -1;
      if (!a.isFavorite && b.isFavorite) return 1;
      return a.name.localeCompare(b.name, 'zh-CN');
    });

    let html = '';

    sensors.forEach(sensor => {
      html += `
        <div class="card mb-2">
          <div class="sensor-item">
            <button class="favorite-btn ${sensor.isFavorite ? 'active' : ''}"
                    onclick="Render.toggleFavorite('${sensor.id}')"
                    title="${sensor.isFavorite ? '取消收藏' : '添加收藏'}">
              <svg viewBox="0 0 24 24" fill="${sensor.isFavorite ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="2">
                <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>
              </svg>
            </button>
            <div class="sensor-content">
              <span class="text-secondary">${sensor.name}</span>
              <span class="font-semibold">${sensor.value}${sensor.unit}</span>
            </div>
          </div>
        </div>
      `;
    });

    container.innerHTML = html || '<div class="empty-state"><div class="empty-state-icon">📊</div><div class="empty-state-text">暂无传感器</div></div>';
  }

  /* ========================================
     Settings Page
     ======================================== */

  function renderSettings() {
    const urlEl = document.getElementById('settingsUrl');
    const countEl = document.getElementById('deviceCount');

    if (urlEl) urlEl.textContent = HA_CONFIG.url;
    if (countEl) countEl.textContent = Object.keys(WS.getAllStates()).length;
  }

  /* ========================================
     Update Handlers
     ======================================== */

  function updateOnStateChange(entityId) {
    renderWeather();
    renderRoomCards();
    renderHeater();

    // Update current page if needed
    if (currentPage === 'rooms') {
      renderRoomContent();
    } else if (currentPage === 'devices') {
      renderDevices();
    }
  }

  /* ========================================
     Exports
     ======================================== */

  return {
    init,
    showPage,
    showRoom,
    showDeviceTab,
    renderConnectionStatus,
    updateOnStateChange,
    toggleFavorite
  };
})();

/* ========================================
   Quick Actions
   ======================================== */

function quickAction(action) {
  switch (action) {
    case 'allLightsOn':
      DEVICES.lights.forEach(l => {
        const domain = l.id.startsWith('light.') ? 'light' : 'switch';
        WS.callService(domain, 'turn_on', l.id);
      });
      break;

    case 'allLightsOff':
      DEVICES.lights.forEach(l => {
        const domain = l.id.startsWith('light.') ? 'light' : 'switch';
        WS.callService(domain, 'turn_off', l.id);
      });
      break;

    case 'allClimateOff':
      DEVICES.climates.forEach(c => {
        WS.callService('climate', 'turn_off', c.id);
      });
      break;

    case 'startVacuum':
      WS.callService('vacuum', 'start', DEVICES.vacuum.id);
      break;
  }
}