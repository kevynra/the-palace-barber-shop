window.PalaceStorage = (() => {
  const getConfig = () => window.PALACE_CONFIG;

  const isSupabaseEnabled = () => {
    const cfg = getConfig();
    return Boolean(cfg && cfg.supabaseUrl && cfg.supabaseAnonKey);
  };

  const clone = (obj) => JSON.parse(JSON.stringify(obj));

  const mergeContent = (override) => {
    const base = clone(getConfig().defaultContent);
    if (!override || typeof override !== 'object') return base;

    if (override.business) Object.assign(base.business, override.business);
    if (override.manifesto) Object.assign(base.manifesto, override.manifesto);
    if (override.reviews) Object.assign(base.reviews, override.reviews);
    if (Array.isArray(override.services) && override.services.length > 0) {
      base.services = override.services.map((item) => ({
        title: String(item.title || '').trim(),
        description: String(item.description || '').trim(),
        price: String(item.price || 'Consultar tarifa').trim()
      }));
    }
    return base;
  };

  const readLocal = () => {
    try {
      const raw = localStorage.getItem(getConfig().localStorageKey);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  };

  const writeLocal = (content) => {
    try {
      localStorage.setItem(getConfig().localStorageKey, JSON.stringify(content));
    } catch {
      // Ignore storage quota errors in private browsing
    }
  };

  const loadSiteContent = async () => {
    const cfg = getConfig();
    if (!isSupabaseEnabled()) {
      return mergeContent(readLocal());
    }

    const baseUrl = cfg.supabaseUrl.replace(/\/+$/, '');
    const endpoint = `${baseUrl}/rest/v1/${cfg.tableName}?id=eq.${encodeURIComponent(cfg.rowId)}&select=data`;

    try {
      const headers = { apikey: cfg.supabaseAnonKey };
      if (cfg.supabaseAnonKey.startsWith('eyJ')) {
        headers.Authorization = `Bearer ${cfg.supabaseAnonKey}`;
      }
      const res = await fetch(endpoint, {
        headers,
        cache: 'no-store'
      });
      if (!res.ok) throw new Error('Supabase read error');
      const rows = await res.json();
      if (Array.isArray(rows) && rows[0] && rows[0].data) {
        const merged = mergeContent(rows[0].data);
        writeLocal(merged);
        return merged;
      }
    } catch {
      // Fallback to local cache/defaults if offline
    }
    return mergeContent(readLocal());
  };

  const signInSupabase = async (email, password) => {
    const cfg = getConfig();
    const baseUrl = cfg.supabaseUrl.replace(/\/+$/, '');
    const res = await fetch(`${baseUrl}/auth/v1/token?grant_type=password`, {
      method: 'POST',
      headers: {
        apikey: cfg.supabaseAnonKey,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ email, password })
    });

    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.error_description || data.msg || 'Credenciales incorrectas');
    }
    return data;
  };

  const saveSiteContent = async (content, accessToken) => {
    const cfg = getConfig();
    const clean = mergeContent(content);

    if (!isSupabaseEnabled()) {
      writeLocal(clean);
      return { mode: 'local', content: clean };
    }

    if (!accessToken) {
      throw new Error('Sesión expirada. Inicia sesión nuevamente.');
    }

    const baseUrl = cfg.supabaseUrl.replace(/\/+$/, '');
    const res = await fetch(`${baseUrl}/rest/v1/${cfg.tableName}`, {
      method: 'POST',
      headers: {
        apikey: cfg.supabaseAnonKey,
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
        Prefer: 'resolution=merge-duplicates,return=representation'
      },
      body: JSON.stringify({
        id: cfg.rowId,
        data: clean,
        updated_at: new Date().toISOString()
      })
    });

    if (!res.ok) {
      const errText = await res.text();
      throw new Error(`No se pudo guardar en Supabase: ${errText}`);
    }

    writeLocal(clean);
    return { mode: 'supabase', content: clean };
  };

  const resetLocalContent = () => {
    try {
      localStorage.removeItem(getConfig().localStorageKey);
    } catch {
      // Ignore
    }
    return clone(getConfig().defaultContent);
  };

  const buildWhatsAppUrl = (number, message) => {
    const digits = String(number || '').replace(/\D/g, '');
    return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
  };

  return {
    isSupabaseEnabled,
    loadSiteContent,
    signInSupabase,
    saveSiteContent,
    resetLocalContent,
    buildWhatsAppUrl
  };
})();
