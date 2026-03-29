/* ========================================
   Theme Module
   Dynamic Theme Loading System
   ======================================== */

const Themes = (function () {
  let THEMES = [
    // 粗野主义 (默认)
    {
      id: 'brutalism',
      name: '粗野主义',
      icon: '⬛',
      description: '粗犷边框风格',
      file: 'css/themes/brutalism.css',
      previewBg: '#FFFDF5',
      previewBorder: '2px solid #000',
      previewShadow: '2px 2px 0 #000'
    },
    // 深色影院
    {
      id: 'dark-cinema',
      name: '深色影院',
      icon: '🎬',
      description: '现代暗色调',
      file: 'css/themes/dark-cinema.css',
      previewBg: 'linear-gradient(135deg, #0a0a0c, #020203)',
      previewBorder: '1px solid rgba(255, 255, 255, 0.1)',
      previewBlob: '#5E6AD2'
    },
    // 新拟态
    {
      id: 'neumorphism',
      name: '新拟态',
      icon: '🌊',
      description: '柔和凸起阴影',
      file: 'css/themes/neumorphism.css',
      previewBg: '#E0E5EC',
      previewShadow: '-3px -3px 8px rgba(255, 255, 255, 0.8), 3px 3px 8px rgba(163, 177, 198, 0.6)'
    },
    // 复古浪潮
    {
      id: 'retrowave',
      name: '复古浪潮',
      icon: '🌈',
      description: '80年代霓虹风格',
      file: 'css/themes/retrowave.css',
      previewBg: 'linear-gradient(135deg, #1A1A2E, #0F0F23)',
      previewBorder: '1px solid #FF00FF',
      previewBlob: '#FF00FF'
    },
    // Bento Grid
    {
      id: 'bento',
      name: 'Bento Grid',
      icon: '📱',
      description: 'Apple风格模块卡片',
      file: 'css/themes/bento.css',
      previewBg: '#F5F5F7',
      previewBorder: '1px solid rgba(0,0,0,0.04)',
      previewShadow: '0 2px 8px rgba(0,0,0,0.04)'
    },
    // E-Ink
    {
      id: 'eink',
      name: 'E-Ink',
      icon: '📖',
      description: '纸质高对比极简',
      file: 'css/themes/eink.css',
      previewBg: '#FDFBF7',
      previewBorder: '1px solid #E0E0DC'
    },
    // Swiss
    {
      id: 'swiss',
      name: 'Swiss',
      icon: '📐',
      description: '网格系统高对比',
      file: 'css/themes/swiss.css',
      previewBg: '#FFFFFF',
      previewBorder: '1px solid #000'
    },
    // Spatial UI
    {
      id: 'spatial',
      name: 'Spatial UI',
      icon: '🥽',
      description: 'VisionOS玻璃深度',
      file: 'css/themes/spatial.css',
      previewBg: 'linear-gradient(135deg, #0A0A0F, #000000)',
      previewBorder: '1px solid rgba(255,255,255,0.1)'
    },
    // Cyberpunk
    {
      id: 'cyberpunk',
      name: 'Cyberpunk',
      icon: '🤖',
      description: '霓虹HUD科技感',
      file: 'css/themes/cyberpunk.css',
      previewBg: '#0A0A0F',
      previewBorder: '1px solid #00FF88'
    },
    // Material You
    {
      id: 'material',
      name: 'Material You',
      icon: '🎯',
      description: 'Google MD3圆润',
      file: 'css/themes/material.css',
      previewBg: '#FFFBFE',
      previewBorder: '1px solid #CAC4D0'
    },
    // Memphis
    {
      id: 'memphis',
      name: 'Memphis',
      icon: '🎨',
      description: '80s几何图形趣味',
      file: 'css/themes/memphis.css',
      previewBg: '#FFFBF0',
      previewBorder: '3px solid #2D2D2D',
      previewShadow: '3px 3px 0 #2D2D2D'
    },
    // Sketch
    {
      id: 'sketch',
      name: 'Sketch',
      icon: '✏️',
      description: '手绘涂鸦纸质感',
      file: 'css/themes/sketch.css',
      previewBg: '#FDFBF7',
      previewBorder: '2px dashed #2D2D2D'
    }
  ];

  let currentTheme = localStorage.getItem('theme') || 'brutalism';
  let dropdownOpen = false;
  let loadedThemes = { 'brutalism': true }; // 默认主题已在HTML中加载

  /* ========================================
     Public Methods
     ======================================== */

  function init() {
    apply(currentTheme);
    setupEvents();
  }

  function apply(themeId) {
    const theme = THEMES.find(t => t.id === themeId);
    if (!theme) {
      console.warn('[Themes] Theme not found:', themeId);
      return;
    }

    document.documentElement.setAttribute('data-theme', themeId);
    loadThemeCSS(themeId, theme.file);

    currentTheme = themeId;
    localStorage.setItem('theme', themeId);

    document.querySelectorAll('.theme-option').forEach(opt => {
      opt.classList.toggle('active', opt.dataset.theme === themeId);
    });

    const btn = document.querySelector('.theme-btn');
    if (btn) {
      btn.textContent = theme.icon;
    }
  }

  function loadThemeCSS(themeId, file) {
    if (loadedThemes[themeId]) return;

    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = file;
    link.id = `theme-${themeId}`;

    document.head.appendChild(link);
    loadedThemes[themeId] = true;
  }

  function toggleDropdown() {
    dropdownOpen = !dropdownOpen;
    const dropdown = document.querySelector('.theme-dropdown');
    if (dropdown) {
      dropdown.classList.toggle('open', dropdownOpen);
    }
  }

  function closeDropdown() {
    dropdownOpen = false;
    const dropdown = document.querySelector('.theme-dropdown');
    if (dropdown) {
      dropdown.classList.remove('open');
    }
  }

  function getCurrent() {
    return currentTheme;
  }

  function getList() {
    return THEMES;
  }

  /* ========================================
     Event Handling
     ======================================== */

  function setupEvents() {
    document.addEventListener('click', (e) => {
      const target = e.target;

      if (target.classList.contains('theme-btn') || target.closest('.theme-btn')) {
        e.stopPropagation();
        toggleDropdown();
        return;
      }

      const option = target.closest('.theme-option');
      if (option) {
        e.stopPropagation();
        const themeId = option.dataset.theme;
        if (themeId) {
          apply(themeId);
          closeDropdown();
        }
        return;
      }

      const selector = target.closest('.theme-selector');
      if (!selector && dropdownOpen) {
        closeDropdown();
      }
    });
  }

  /* ========================================
     Render
     ======================================== */

  function renderSelector() {
    const current = THEMES.find(t => t.id === currentTheme);

    return `
      <div class="theme-selector">
        <button class="theme-btn" type="button">
          ${current?.icon || '⬛'}
        </button>
        <div class="theme-dropdown">
          ${THEMES.map(theme => `
            <div class="theme-option ${theme.id === currentTheme ? 'active' : ''}"
                 data-theme="${theme.id}">
              <div class="theme-preview" style="${getPreviewStyle(theme)}"></div>
              <div class="theme-info">
                <div class="theme-name">${theme.name}</div>
                <div class="theme-desc">${theme.description}</div>
              </div>
            </div>
          `).join('')}
        </div>
      </div>
    `;
  }

  function getPreviewStyle(theme) {
    let style = `background: ${theme.previewBg};`;
    if (theme.previewBorder) style += ` border: ${theme.previewBorder};`;
    if (theme.previewShadow) style += ` box-shadow: ${theme.previewShadow};`;
    return style;
  }

  return {
    init,
    apply,
    getCurrent,
    getList,
    toggleDropdown,
    closeDropdown,
    renderSelector
  };
})();