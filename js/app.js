(() => {
  const MAX_ACCOUNTS = 3;
  const STORAGE_KEY = 'koneat_lite_state_v1';

  const defaultState = {
    profileName: 'Usuário Koneat',
    activeFilter: 'todos',
    theme: 'Claro',
    language: 'Português (Brasil)',
    privacy: 'Conta privada',
    activeAccountId: 1,
    accounts: [
      { id: 1, handle: '@usuário', name: 'Usuário Koneat' },
      { id: 2, handle: '@koneat_alt', name: 'Conta Secundária' },
      { id: 3, handle: '@estudio_sys', name: 'Estúdio Systendance' }
    ].slice(0, MAX_ACCOUNTS),
    feed: [
      { id: 1, type: 'todos', badge: 'Post', text: 'Bem-vindo ao KONEΛT Lite.' },
      { id: 2, type: 'reposts', badge: 'Repost', text: 'Repostado: atualizações da comunidade.' },
      { id: 3, type: 'marcacoes', badge: 'Marcação', text: 'Você foi marcado em um viral.' }
    ]
  };

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return structuredClone(defaultState);
      const parsed = JSON.parse(raw);
      return {
        ...defaultState,
        ...parsed,
        accounts: Array.isArray(parsed.accounts)
          ? parsed.accounts.slice(0, MAX_ACCOUNTS)
          : defaultState.accounts
      };
    } catch {
      return structuredClone(defaultState);
    }
  }

  let state = loadState();

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Fallback silencioso se storage estiver indisponível
    }
  }

  function toast(message) {
    const el = document.getElementById('miniToast');
    if (!el) return;
    el.textContent = message;
    el.classList.add('show');
    clearTimeout(toast._timer);
    toast._timer = setTimeout(() => el.classList.remove('show'), 1800);
  }

  function applyTheme() {
    const app = document.getElementById('app');
    if (!app) return;
    if (state.theme === 'Escuro') {
      app.classList.add('theme-dark');
    } else if (state.theme === 'Claro') {
      app.classList.remove('theme-dark');
    } else {
      const prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
      app.classList.toggle('theme-dark', prefersDark);
    }
  }

  function openSettingsDrawer(screenId = 'config') {
    const drawer = document.getElementById('settingsDrawer');
    if (!drawer) return;
    drawer.classList.add('open');
    drawer.setAttribute('aria-hidden', 'false');
    goSettingsScreen(screenId);
  }

  function closeSettingsDrawer() {
    const drawer = document.getElementById('settingsDrawer');
    if (!drawer) return;
    drawer.classList.remove('open');
    drawer.setAttribute('aria-hidden', 'true');
  }

  function goSettingsScreen(screenId) {
    document.querySelectorAll('#settingsDrawer .cfg-screen').forEach((sec) => {
      sec.classList.toggle('active', sec.id === `screen-${screenId}`);
    });
    if (screenId === 'mudar-conta' || screenId === 'config') {
      renderAccountSlots();
    }
  }

  function renderFeed() {
    const list = document.getElementById('feedList');
    if (!list) return;
    const items = state.activeFilter === 'todos'
      ? state.feed
      : state.feed.filter((item) => item.type === state.activeFilter);

    list.innerHTML = items.map((item) => `
      <article class="feed-item">
        <span class="feed-badge">${item.badge}</span>
        <p class="feed-text">${item.text}</p>
      </article>
    `).join('');
  }

  function renderAccountSlots() {
    const container = document.getElementById('accountSlotsList');
    const activeAcc = state.accounts.find((a) => a.id === state.activeAccountId) || state.accounts[0];

    const subAcc = document.getElementById('subtitleActiveAccount');
    const ccUser = document.getElementById('ccUsername');
    const handleEl = document.getElementById('profileHandle');
    if (subAcc && activeAcc) subAcc.textContent = activeAcc.handle;
    if (ccUser && activeAcc) ccUser.textContent = activeAcc.handle;
    if (handleEl && activeAcc) handleEl.textContent = activeAcc.handle;

    if (!container) return;
    container.innerHTML = state.accounts.slice(0, MAX_ACCOUNTS).map((acc) => {
      const active = acc.id === state.activeAccountId;
      return `
        <div class="account-slot-row ${active ? 'active' : ''}" data-account-id="${acc.id}">
          <span>${acc.handle}</span>
          <span>${active ? '●' : '○'}</span>
        </div>
      `;
    }).join('');
  }

  function syncUI() {
    const nameEl = document.getElementById('profileName');
    const inputName = document.getElementById('inputProfileName');
    const ccName = document.getElementById('ccName');
    const ccStatus = document.getElementById('ccStatus');
    const subTema = document.getElementById('subtitleTema');
    const subIdioma = document.getElementById('subtitleIdioma');
    const subPriv = document.getElementById('statusPrivText');

    if (nameEl) nameEl.textContent = state.profileName;
    if (inputName) inputName.value = state.profileName;
    if (ccName) ccName.textContent = state.profileName;
    if (ccStatus) ccStatus.textContent = state.privacy === 'Conta privada' ? 'Privada' : 'Pública';
    if (subTema) subTema.textContent = state.theme;
    if (subIdioma) subIdioma.textContent = state.language;
    if (subPriv) subPriv.textContent = state.privacy === 'Conta privada' ? 'Privada' : 'Pública';

    document.querySelectorAll('.filter-tab').forEach((btn) => {
      const isActive = btn.dataset.filter === state.activeFilter;
      btn.classList.toggle('active', isActive);
      btn.setAttribute('aria-selected', String(isActive));
    });

    document.querySelectorAll('[data-theme]').forEach((el) => {
      el.classList.toggle('selected', el.dataset.theme === state.theme);
    });
    document.querySelectorAll('[data-lang]').forEach((el) => {
      el.classList.toggle('selected', el.dataset.lang === state.language);
    });
    document.querySelectorAll('[data-privacy]').forEach((el) => {
      el.classList.toggle('selected', el.dataset.privacy === state.privacy);
    });

    applyTheme();
    renderAccountSlots();
    renderFeed();
  }

  function bindEvents() {
    document.querySelectorAll('[data-open-settings]').forEach((btn) => {
      btn.addEventListener('click', () => openSettingsDrawer('config'));
    });
    document.querySelectorAll('[data-close-settings]').forEach((btn) => {
      btn.addEventListener('click', closeSettingsDrawer);
    });

    // Refino B: Configurações de informações pessoais em Editar perfil abre a tela de configurações
    const btnEdit = document.getElementById('btnEditProfile');
    const panelEdit = document.getElementById('editProfilePanel');
    if (btnEdit && panelEdit) {
      btnEdit.addEventListener('click', () => {
        panelEdit.hidden = !panelEdit.hidden;
      });
    }

    const btnPersonalInfo = document.getElementById('btnPersonalInfoSettings');
    if (btnPersonalInfo) {
      btnPersonalInfo.addEventListener('click', () => {
        openSettingsDrawer('central-contas');
      });
    }

    const btnSaveProfile = document.getElementById('btnSaveProfile');
    if (btnSaveProfile) {
      btnSaveProfile.addEventListener('click', () => {
        const val = document.getElementById('inputProfileName')?.value.trim();
        if (val) {
          state.profileName = val;
          saveState();
          syncUI();
          toast('Perfil atualizado');
        }
      });
    }

    // Tabs de filtro (Refino A)
    document.querySelectorAll('.filter-tab').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.activeFilter = btn.dataset.filter;
        saveState();
        syncUI();
      });
    });

    // Virais (Refino C)
    const btnVirais = document.getElementById('btnViraisMenu');
    const sheetVirais = document.getElementById('viraisSheet');
    if (btnVirais && sheetVirais) {
      btnVirais.addEventListener('click', () => {
        const expanded = btnVirais.getAttribute('aria-expanded') === 'true';
        btnVirais.setAttribute('aria-expanded', String(!expanded));
        sheetVirais.hidden = expanded;
      });
    }

    document.querySelectorAll('[data-viral-action]').forEach((btn) => {
      btn.addEventListener('click', () => {
        toast(`Virais: ${btn.textContent.trim()}`);
        if (sheetVirais && btnVirais) {
          sheetVirais.hidden = true;
          btnVirais.setAttribute('aria-expanded', 'false');
        }
      });
    });

    // Navegação interna da gaveta
    document.querySelectorAll('#settingsDrawer [data-go]').forEach((el) => {
      el.addEventListener('click', () => goSettingsScreen(el.dataset.go));
    });

    document.querySelectorAll('#settingsDrawer [data-cfg-toast]').forEach((el) => {
      el.addEventListener('click', () => toast(el.dataset.cfgToast));
    });

    document.querySelectorAll('[data-theme]').forEach((el) => {
      el.addEventListener('click', () => {
        state.theme = el.dataset.theme;
        saveState();
        syncUI();
      });
    });

    document.querySelectorAll('[data-lang]').forEach((el) => {
      el.addEventListener('click', () => {
        state.language = el.dataset.lang;
        saveState();
        syncUI();
      });
    });

    document.querySelectorAll('[data-privacy]').forEach((el) => {
      el.addEventListener('click', () => {
        state.privacy = el.dataset.privacy;
        saveState();
        syncUI();
      });
    });

    document.getElementById('accountSlotsList')?.addEventListener('click', (e) => {
      const row = e.target.closest('[data-account-id]');
      if (!row) return;
      const id = Number(row.dataset.accountId);
      const chosen = state.accounts.find((a) => a.id === id);
      if (!chosen) return;
      state.activeAccountId = chosen.id;
      saveState();
      renderAccountSlots();
      toast(`Conta selecionada: ${chosen.handle}`);
    });

    document.getElementById('btnSendSupport')?.addEventListener('click', () => {
      const input = document.getElementById('supportMessageInput');
      if (!input || !input.value.trim()) {
        toast('Descreva seu problema');
        return;
      }
      input.value = '';
      toast('Solicitação enviada ao suporte');
    });

    document.getElementById('btnConfirmDelete')?.addEventListener('click', () => {
      const chk = document.getElementById('chkAgreeDelete');
      if (!chk || !chk.checked) {
        toast('Marque "Li e concordo" para continuar');
        return;
      }
      toast('Solicitação de exclusão enviada');
    });

    document.getElementById('btnLogoutConfirm')?.addEventListener('click', () => {
      toast('Sessão encerrada');
      closeSettingsDrawer();
    });
  }

  bindEvents();
  syncUI();
})();
