/* ========================================
   WebSocket Module
   Home Assistant WebSocket Connection
   ======================================== */

const WS = (function () {
  let ws = null;
  let msgId = 1;
  let states = {};
  let connected = false;
  let listeners = [];

  /* ========================================
     Public Methods
     ======================================== */

  function connect() {
    updateStatus('connecting', '正在连接...');

    ws = new WebSocket(HA_CONFIG.wsUrl);

    ws.onopen = () => {
      updateStatus('auth', '正在认证...');
    };

    ws.onmessage = (event) => {
      const data = JSON.parse(event.data);
      handleMessage(data);
    };

    ws.onclose = () => {
      connected = false;
      updateStatus('disconnected', '连接断开');
      emit('connection', { connected: false });
      setTimeout(connect, 3000);
    };

    ws.onerror = (err) => {
      console.error('[WS] Error:', err);
      updateStatus('error', '连接错误');
    };
  }

  function callService(domain, service, entityId, data = {}) {
    if (!ws || !connected) return;

    ws.send(JSON.stringify({
      id: msgId++,
      type: 'call_service',
      domain: domain,
      service: service,
      target: { entity_id: entityId },
      service_data: data
    }));
  }

  function getState(entityId) {
    return states[entityId] || null;
  }

  function getAllStates() {
    return { ...states };
  }

  function isConnected() {
    return connected;
  }

  function on(event, callback) {
    listeners.push({ event, callback });
  }

  /* ========================================
     Private Methods
     ======================================== */

  function handleMessage(data) {
    switch (data.type) {
      case 'auth_required':
        sendAuth();
        break;

      case 'auth_ok':
        connected = true;
        updateStatus('connected', '已连接');
        emit('connection', { connected: true });
        requestStates();
        subscribeEvents();
        break;

      case 'auth_invalid':
        updateStatus('error', '认证失败');
        console.error('[WS] Auth failed');
        break;

      case 'result':
        if (data.success && Array.isArray(data.result)) {
          states = {};
          data.result.forEach(s => {
            states[s.entity_id] = s;
          });
          emit('states', { states, loaded: true });
        }
        break;

      case 'event':
        if (data.event?.event_type === 'state_changed') {
          const entityId = data.event.data.entity_id;
          const newState = data.event.data.new_state;
          if (newState) {
            states[entityId] = newState;
            emit('stateChanged', { entityId, state: newState });
          }
        }
        break;
    }
  }

  function sendAuth() {
    ws.send(JSON.stringify({
      type: 'auth',
      access_token: HA_CONFIG.token
    }));
  }

  function requestStates() {
    ws.send(JSON.stringify({
      id: msgId++,
      type: 'get_states'
    }));
  }

  function subscribeEvents() {
    ws.send(JSON.stringify({
      id: msgId++,
      type: 'subscribe_events',
      event_type: 'state_changed'
    }));
  }

  function updateStatus(status, message) {
    emit('status', { status, message });
  }

  function emit(event, data) {
    listeners
      .filter(l => l.event === event)
      .forEach(l => l.callback(data));
  }

  /* ========================================
     Exports
     ======================================== */

  return {
    connect,
    callService,
    getState,
    getAllStates,
    isConnected,
    on
  };
})();

/* ========================================
   Service Helpers
   ======================================== */

const Services = {
  toggleLight(entityId) {
    const state = WS.getState(entityId);
    const domain = entityId.startsWith('light.') ? 'light' : 'switch';
    const service = state?.state === 'on' ? 'turn_off' : 'turn_on';
    WS.callService(domain, service, entityId);
  },

  toggleSwitch(entityId) {
    const state = WS.getState(entityId);
    const service = state?.state === 'on' ? 'turn_off' : 'turn_on';
    WS.callService('switch', service, entityId);
  },

  toggleClimate(entityId) {
    const state = WS.getState(entityId);
    const service = state?.state === 'off' ? 'turn_on' : 'turn_off';
    WS.callService('climate', service, entityId);
  },

  setClimateTemp(entityId, temp) {
    WS.callService('climate', 'set_temperature', entityId, {
      temperature: parseFloat(temp)
    });
  },

  setClimateMode(entityId, mode) {
    WS.callService('climate', 'set_hvac_mode', entityId, {
      hvac_mode: mode
    });
  },

  setClimateFan(entityId, fanMode) {
    WS.callService('climate', 'set_fan_mode', entityId, {
      fan_mode: fanMode
    });
  },

  vacuumCommand(entityId, command) {
    WS.callService('vacuum', command, entityId);
  },

  mediaCommand(entityId, command) {
    WS.callService('media_player', command, entityId);
  }
};