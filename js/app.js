/* ========================================
   Home Assistant Control Panel
   Main Application Entry
   ======================================== */

const App = (function () {
  function init() {
    // Initialize theme system
    Themes.init();

    // Initialize UI immediately (don't wait for WS)
    Render.init();

    // Setup WebSocket listeners
    WS.on('status', handleStatus);
    WS.on('connection', handleConnection);
    WS.on('states', handleStatesLoaded);
    WS.on('stateChanged', handleStateChanged);

    // Try to connect to Home Assistant
    // In file:// protocol, this will fail but UI still works
    try {
      WS.connect();
    } catch (e) {
      console.warn('[App] WebSocket connection failed:', e);
      hideLoading();
    }

    // Fallback: hide loading after 3 seconds even if not connected
    setTimeout(() => {
      hideLoading();
    }, 3000);
  }

  function hideLoading() {
    const overlay = document.getElementById('loadingOverlay');
    if (overlay && !overlay.classList.contains('hidden')) {
      overlay.classList.add('hidden');
    }
  }

  function handleStatus({ status, message }) {
    const overlay = document.getElementById('loadingOverlay');
    const text = document.getElementById('loadingText');

    if (text) text.textContent = message;

    if (status === 'connected') {
      setTimeout(() => {
        hideLoading();
      }, 300);
    }

    if (status === 'error') {
      if (text) text.style.color = 'var(--danger)';
      // Still hide loading after error
      setTimeout(hideLoading, 1000);
    }
  }

  function handleConnection({ connected }) {
    Render.renderConnectionStatus(connected);
  }

  function handleStatesLoaded() {
    // Keep hook for future status updates.
  }

  function handleStateChanged({ entityId }) {
    Render.updateOnStateChange(entityId);
  }

  return { init };
})();

// Start app when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
  App.init();
});