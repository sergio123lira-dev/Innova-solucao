/* Innova Admin: login + ponte entre o dashboard e o Supabase.
   Substitui o window.claude.use(...) do artifact por:
   - 'db'        -> banco no Supabase (tabela docs), com atualização em tempo real
   - 'downloads' -> download normal do navegador
   - 'sample'    -> indisponível fora do claude.ai (as telas já tratam isso) */
(function () {
  const SUPABASE_URL = 'https://wyqubaawtbbolzctrqbr.supabase.co';
  const SUPABASE_KEY = 'sb_publishable_yYjYI_D5rbV-VVbfghSR4Q_WsiRYnuI';
  const sb = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY);
  window.__innovaSb = sb;

  // ---------- tela de login ----------
  const css = `
  #innLogin{position:fixed;inset:0;z-index:2147483000;display:flex;align-items:center;justify-content:center;
    background:#0b1220;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif}
  #innLogin form{background:#fff;border-radius:14px;padding:32px 28px;width:min(360px,90vw);box-shadow:0 20px 60px rgba(0,0,0,.4)}
  #innLogin h1{margin:0 0 4px;font-size:20px;color:#0b1220}
  #innLogin p{margin:0 0 20px;font-size:13px;color:#5b6570}
  #innLogin label{display:block;font-size:12px;color:#5b6570;margin:12px 0 4px}
  #innLogin input{width:100%;box-sizing:border-box;padding:10px 12px;border:1px solid #cfd6de;border-radius:8px;font-size:15px;background:#fff;color:#0b1220}
  #innLogin button{margin-top:20px;width:100%;padding:11px;border:0;border-radius:8px;background:#f3a713;color:#0b1220;font-weight:600;font-size:15px;cursor:pointer}
  #innLogin button:disabled{opacity:.6;cursor:default}
  #innLogin .err{color:#c0392b;font-size:13px;min-height:18px;margin-top:10px}
  #innSair{position:fixed;right:12px;bottom:12px;z-index:2147482000;padding:6px 12px;border-radius:999px;border:1px solid #cfd6de;
    background:#fff;color:#0b1220;font:12px -apple-system,sans-serif;cursor:pointer;opacity:.75}
  #innSair:hover{opacity:1}`;
  const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  const box = document.createElement('div');
  box.id = 'innLogin';
  box.innerHTML = `<form autocomplete="on">
      <h1>Innova · Painel</h1><p>Entre com seu e-mail e senha.</p>
      <label for="innEmail">E-mail</label><input id="innEmail" type="email" autocomplete="username" required>
      <label for="innSenha">Senha</label><input id="innSenha" type="password" autocomplete="current-password" required>
      <button type="submit">Entrar</button><div class="err" id="innErr"></div></form>`;
  document.body.appendChild(box);

  let resolveAuth;
  const authReady = new Promise(r => (resolveAuth = r));

  async function liberar(session) {
    // confere se é admin (RLS só devolve linha para o próprio usuário)
    const { data, error } = await sb.from('admins').select('user_id').eq('user_id', session.user.id).maybeSingle();
    if (error || !data) {
      await sb.auth.signOut();
      document.getElementById('innErr').textContent = 'Este login não tem acesso ao painel.';
      return false;
    }
    box.remove();
    const sair = document.createElement('button');
    sair.id = 'innSair'; sair.textContent = 'Sair';
    sair.onclick = async () => { await sb.auth.signOut(); location.reload(); };
    document.body.appendChild(sair);
    resolveAuth(session);
    return true;
  }

  box.querySelector('form').addEventListener('submit', async e => {
    e.preventDefault();
    const btn = box.querySelector('button'); const err = document.getElementById('innErr');
    btn.disabled = true; err.textContent = '';
    const { data, error } = await sb.auth.signInWithPassword({
      email: document.getElementById('innEmail').value.trim(),
      password: document.getElementById('innSenha').value
    });
    if (error) { err.textContent = 'E-mail ou senha incorretos.'; btn.disabled = false; return; }
    if (!(await liberar(data.session))) btn.disabled = false;
  });

  sb.auth.getSession().then(({ data }) => { if (data.session) liberar(data.session); });

  // ---------- banco: API no estilo do artifact ----------
  const store = new Map();          // collection -> Map(id -> data)
  const colListeners = new Map();   // collection -> Set(fn)
  const docListeners = new Map();   // 'col/id'   -> Set(fn)
  let loaded = null;

  const clone = v => (v == null ? v : JSON.parse(JSON.stringify(v)));
  const colMap = c => { if (!store.has(c)) store.set(c, new Map()); return store.get(c); };
  const split = path => { const i = path.indexOf('/'); return [path.slice(0, i), path.slice(i + 1)]; };

  function colSnap(c) {
    const docs = [...colMap(c).entries()].map(([id, d]) => ({ id, exists: true, data: () => clone(d) }));
    return { docs, size: docs.length, empty: docs.length === 0, forEach: f => docs.forEach(f) };
  }
  function docSnap(c, id) {
    const d = colMap(c).get(id);
    return { id, exists: d !== undefined, data: () => clone(d) };
  }
  function notify(c, id) {
    (colListeners.get(c) || []).forEach(f => { try { f(colSnap(c)); } catch (e) { console.error(e); } });
    (docListeners.get(c + '/' + id) || []).forEach(f => { try { f(docSnap(c, id)); } catch (e) { console.error(e); } });
  }

  async function loadAll() {
    let from = 0; const page = 1000;
    for (;;) {
      const { data, error } = await sb.from('docs').select('collection,id,data').range(from, from + page - 1);
      if (error) throw error;
      data.forEach(r => colMap(r.collection).set(r.id, r.data));
      if (data.length < page) break;
      from += page;
    }
    sb.channel('docs-rt')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'docs' }, p => {
        const row = p.eventType === 'DELETE' ? p.old : p.new;
        if (!row || !row.collection) return;
        if (p.eventType === 'DELETE') colMap(row.collection).delete(row.id);
        else colMap(row.collection).set(row.id, row.data);
        notify(row.collection, row.id);
      })
      .subscribe();
  }

  function listen(map, key, fn, snapFn) {
    if (!map.has(key)) map.set(key, new Set());
    map.get(key).add(fn);
    loaded.then(() => fn(snapFn()));
    return () => map.get(key).delete(fn);
  }

  async function write(c, id, data) {
    colMap(c).set(id, clone(data)); notify(c, id);
    const { error } = await sb.from('docs').upsert({ collection: c, id, data, updated_at: new Date().toISOString() });
    if (error) throw error;
  }

  const db = {
    collection(c) {
      return { onSnapshot: (fn, onErr) => listen(colListeners, c, fn, () => colSnap(c)) };
    },
    doc(path) {
      const [c, id] = split(path);
      return {
        onSnapshot: (fn, onErr) => listen(docListeners, c + '/' + id, fn, () => docSnap(c, id)),
        async get() { await loaded; return docSnap(c, id); },
        set: data => write(c, id, data),
        async update(campos) {
          await loaded;
          const atual = colMap(c).get(id);
          if (atual === undefined) { const e = new Error('Documento não existe'); e.code = 'not-found'; throw e; }
          return write(c, id, Object.assign(clone(atual), campos));
        },
        async delete() {
          colMap(c).delete(id); notify(c, id);
          const { error } = await sb.from('docs').delete().eq('collection', c).eq('id', id);
          if (error) throw error;
        }
      };
    }
  };

  const downloads = {
    async save({ filename, data }) {
      const blob = data instanceof Blob ? data : new Blob([data]);
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a'); a.href = url; a.download = filename || 'arquivo';
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 4000);
    }
  };

  window.claude = {
    async use(name) {
      if (name === 'db') {
        await authReady;
        if (!loaded) loaded = loadAll();
        await loaded;
        return db;
      }
      if (name === 'downloads') return downloads;
      throw new Error('Recurso indisponível fora do claude.ai: ' + name);
    }
  };
})();
