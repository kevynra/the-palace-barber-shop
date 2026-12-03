(() => {
  const Storage = window.PalaceStorage;
  const TOKEN_KEY = 'palace_supabase_token';

  const modeBadge = document.getElementById('modeBadge');
  const localNotice = document.getElementById('localNotice');
  const loginView = document.getElementById('loginView');
  const editorView = document.getElementById('editorView');
  const logoutBtn = document.getElementById('logoutBtn');

  const loginForm = document.getElementById('loginForm');
  const loginEmail = document.getElementById('loginEmail');
  const loginPassword = document.getElementById('loginPassword');
  const loginError = document.getElementById('loginError');

  const editorForm = document.getElementById('editorForm');
  const servicesContainer = document.getElementById('servicesContainer');
  const addServiceBtn = document.getElementById('addServiceBtn');
  const saveBtn = document.getElementById('saveBtn');
  const resetBtn = document.getElementById('resetBtn');
  const saveStatus = document.getElementById('saveStatus');

  let currentContent = null;
  const supabaseActive = Storage.isSupabaseEnabled();

  const showStatus = (msg, isError = false) => {
    saveStatus.textContent = msg;
    saveStatus.classList.remove('is-hidden', 'status-msg--error');
    if (isError) saveStatus.classList.add('status-msg--error');
  };

  const getByPath = (obj, path) =>
    path.split('.').reduce((acc, key) => (acc && acc[key] !== undefined ? acc[key] : ''), obj);

  const setByPath = (obj, path, value) => {
    const keys = path.split('.');
    let cursor = obj;
    for (let i = 0; i < keys.length - 1; i++) {
      if (!cursor[keys[i]]) cursor[keys[i]] = {};
      cursor = cursor[keys[i]];
    }
    cursor[keys[keys.length - 1]] = value;
  };

  const renderServicesEditor = (services) => {
    servicesContainer.innerHTML = '';
    services.forEach((svc, idx) => {
      const card = document.createElement('div');
      card.className = 'service-card';

      const top = document.createElement('div');
      top.className = 'service-card__top';

      const num = document.createElement('span');
      num.className = 'service-card__num';
      num.textContent = `SERVICIO ${String(idx + 1).padStart(2, '0')}`;

      const removeBtn = document.createElement('button');
      removeBtn.type = 'button';
      removeBtn.className = 'service-card__remove';
      removeBtn.textContent = 'Eliminar';
      removeBtn.addEventListener('click', () => {
        if (currentContent.services.length <= 1) {
          showStatus('Debe quedar al menos un servicio.', true);
          return;
        }
        syncFormToState();
        currentContent.services.splice(idx, 1);
        renderServicesEditor(currentContent.services);
      });

      top.append(num, removeBtn);

      const grid = document.createElement('div');
      grid.className = 'field-grid';

      const titleField = createInputField('Nombre del servicio', svc.title, 'svc-title', idx);
      const priceField = createInputField('Tarifa visible (ej. $25.000 COP)', svc.price, 'svc-price', idx);

      grid.append(titleField, priceField);

      const descField = createInputField('Descripción corta', svc.description, 'svc-desc', idx);
      descField.classList.add('field--mt');

      card.append(top, grid, descField);
      servicesContainer.appendChild(card);
    });
  };

  const createInputField = (labelText, value, role, index) => {
    const label = document.createElement('label');
    label.className = 'field';

    const span = document.createElement('span');
    span.className = 'field__label';
    span.textContent = labelText;

    const input = document.createElement('input');
    input.type = 'text';
    input.className = 'field__input';
    input.value = value || '';
    input.dataset.role = role;
    input.dataset.index = String(index);

    label.append(span, input);
    return label;
  };

  const populateForm = (content) => {
    currentContent = JSON.parse(JSON.stringify(content));
    editorForm.querySelectorAll('[name]').forEach((input) => {
      input.value = getByPath(currentContent, input.getAttribute('name'));
    });
    renderServicesEditor(currentContent.services || []);
  };

  const syncFormToState = () => {
    editorForm.querySelectorAll('[name]').forEach((input) => {
      setByPath(currentContent, input.getAttribute('name'), input.value.trim());
    });

    const updatedServices = currentContent.services.map((svc, idx) => {
      const titleInput = servicesContainer.querySelector(`[data-role="svc-title"][data-index="${idx}"]`);
      const priceInput = servicesContainer.querySelector(`[data-role="svc-price"][data-index="${idx}"]`);
      const descInput = servicesContainer.querySelector(`[data-role="svc-desc"][data-index="${idx}"]`);
      return {
        title: titleInput ? titleInput.value.trim() : svc.title,
        price: priceInput ? priceInput.value.trim() : svc.price,
        description: descInput ? descInput.value.trim() : svc.description
      };
    });
    currentContent.services = updatedServices.filter((s) => s.title !== '');
  };

  const openEditor = async () => {
    loginView.classList.add('is-hidden');
    editorView.classList.remove('is-hidden');
    if (supabaseActive) {
      logoutBtn.classList.remove('is-hidden');
    }
    const content = await Storage.loadSiteContent();
    populateForm(content);
  };

  const init = async () => {
    if (supabaseActive) {
      modeBadge.textContent = 'CONECTADO A SUPABASE';
      localNotice.classList.add('is-hidden');
      const token = sessionStorage.getItem(TOKEN_KEY);
      if (token) {
        await openEditor();
      } else {
        loginView.classList.remove('is-hidden');
      }
    } else {
      modeBadge.textContent = 'MODO PRUEBA LOCAL';
      await openEditor();
    }
  };

  if (loginForm) {
    loginForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      loginError.classList.add('is-hidden');
      try {
        const auth = await Storage.signInSupabase(loginEmail.value.trim(), loginPassword.value);
        sessionStorage.setItem(TOKEN_KEY, auth.access_token);
        await openEditor();
      } catch (err) {
        loginError.textContent = err.message || 'No se pudo iniciar sesión.';
        loginError.classList.remove('is-hidden');
      }
    });
  }

  if (logoutBtn) {
    logoutBtn.addEventListener('click', () => {
      sessionStorage.removeItem(TOKEN_KEY);
      window.location.reload();
    });
  }

  if (addServiceBtn) {
    addServiceBtn.addEventListener('click', () => {
      syncFormToState();
      currentContent.services.push({
        title: 'Nuevo servicio',
        description: 'Descripción breve del servicio.',
        price: 'Consultar tarifa'
      });
      renderServicesEditor(currentContent.services);
    });
  }

  if (saveBtn) {
    saveBtn.addEventListener('click', async () => {
      syncFormToState();
      const token = sessionStorage.getItem(TOKEN_KEY);
      try {
        const result = await Storage.saveSiteContent(currentContent, token);
        populateForm(result.content);
        showStatus(
          result.mode === 'supabase'
            ? 'Cambios publicados en vivo en la página web.'
            : 'Cambios guardados en este navegador. Abre "Ver página" para revisarlos.'
        );
      } catch (err) {
        showStatus(err.message || 'Error al guardar.', true);
      }
    });
  }

  if (resetBtn) {
    resetBtn.addEventListener('click', () => {
      if (supabaseActive) {
        showStatus('En modo Supabase, edita manualmente los campos y guarda.', true);
        return;
      }
      const defaults = Storage.resetLocalContent();
      populateForm(defaults);
      showStatus('Se restauraron los textos originales en este navegador.');
    });
  }

  init();
})();
