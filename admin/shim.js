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
  const fonte = document.createElement('link');
  fonte.rel = 'stylesheet';
  fonte.href = 'https://fonts.googleapis.com/css2?family=Figtree:wght@400;500;600;700;800&display=swap';
  document.head.appendChild(fonte);
  document.title = 'Central Innova · Innova Solução e Terceirização';

  const css = `
  #innLogin{position:fixed;inset:0;z-index:2147483000;display:flex;font-family:'Figtree',-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;background:#f4f6fa}
  #innLogin .lado{flex:1.1;position:relative;overflow:hidden;color:#fff;display:flex;flex-direction:column;justify-content:space-between;padding:48px 56px;
    background:radial-gradient(1200px 600px at -10% 110%,rgba(243,91,19,.35),transparent 60%),linear-gradient(150deg,#26518b 0%,#1b3c69 55%,#0f2443 100%)}
  #innLogin .lado:after{content:'';position:absolute;right:-120px;top:-120px;width:420px;height:420px;border-radius:50%;border:60px solid rgba(255,255,255,.05)}
  #innLogin .lado img{width:220px;max-width:70%;display:block}
  #innLogin .lado h2{margin:0 0 14px;font-size:44px;line-height:1.05;font-weight:800;letter-spacing:-.5px}
  #innLogin .lado h2 span{color:#f35b13}
  #innLogin .lado .sub{font-family:'Figtree',-apple-system,sans-serif !important;letter-spacing:0;font-size:16px;line-height:1.5;color:rgba(255,255,255,.82);max-width:420px;margin:0}
  #innLogin .lado ul{list-style:none;padding:0;margin:26px 0 0;display:flex;flex-direction:column;gap:10px;font-size:14px;color:rgba(255,255,255,.9)}
  #innLogin .lado li:before{content:'';display:inline-block;width:8px;height:8px;border-radius:50%;background:#f35b13;margin-right:10px;vertical-align:middle}
  #innLogin .lado .rodape{font-size:12px;color:rgba(255,255,255,.55)}
  #innLogin .form-lado{flex:1;display:flex;align-items:center;justify-content:center;padding:32px}
  #innLogin form{width:min(380px,100%)}
  #innLogin form .logo-m{display:none;width:180px;margin:0 auto 26px}
  #innLogin form h1{margin:0 0 6px;font-size:28px;font-weight:800;color:#14233c;letter-spacing:-.3px}
  #innLogin form p{margin:0 0 26px;font-size:14px;color:#5b6570}
  #innLogin label{display:block;font-size:13px;font-weight:600;color:#26518b;margin:16px 0 6px}
  #innLogin input{width:100%;box-sizing:border-box;padding:13px 14px;border:1.5px solid #d6dde7;border-radius:10px;font:15px 'Figtree',sans-serif;background:#fff;color:#14233c;transition:border-color .15s, box-shadow .15s}
  #innLogin input:focus{outline:none;border-color:#26518b;box-shadow:0 0 0 4px rgba(38,81,139,.12)}
  #innLogin button{margin-top:26px;width:100%;padding:14px;border:0;border-radius:10px;background:#f35b13;color:#fff;font:700 15px 'Figtree',sans-serif;cursor:pointer;
    box-shadow:0 8px 20px rgba(243,91,19,.28);transition:transform .1s, background .15s}
  #innLogin button:hover{background:#e04e0a}
  #innLogin button:active{transform:translateY(1px)}
  #innLogin button:disabled{opacity:.6;cursor:default}
  #innLogin .err{color:#c0392b;font-size:13px;min-height:18px;margin-top:12px;text-align:center}
  #innLogin .esq{display:block;margin:14px auto 0;background:none;border:0;color:#26518b;font:600 13px 'Figtree',sans-serif;cursor:pointer;text-decoration:underline;text-underline-offset:3px;padding:0;width:auto;box-shadow:none;margin-top:14px}
  #innLogin .esq:hover{background:none;color:#f35b13}
  #innLogin .ok{color:#1e8449;font-size:13px;margin-top:12px;text-align:center;line-height:1.45}
  #innLogin .seg{margin-top:22px;font-size:12px;color:#8a94a0;text-align:center}
  @media (max-width:820px){
    #innLogin .lado{display:none}
    #innLogin form .logo-m{display:block}
    #innLogin form h1,#innLogin form p{text-align:center}
  }
  #innSair{position:fixed;right:12px;bottom:12px;z-index:2147482000;padding:7px 14px;border-radius:999px;border:0;
    background:#26518b;color:#fff;font:600 12px 'Figtree',-apple-system,sans-serif;cursor:pointer;opacity:.8}
  #innSair:hover{opacity:1;background:#f35b13}`;
  const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  const box = document.createElement('div');
  box.id = 'innLogin';
  box.innerHTML = `
    <div class="lado">
      <img src="/logo-negativo.png" alt="Innova Solução e Terceirização">
      <div>
        <h2>Central<br><span>Innova</span></h2>
        <p class="sub">Propostas, eventos, equipe e financeiro da Innova Solução e Terceirização, tudo num lugar só.</p>
        <ul><li>Faturamento e lucro por evento</li><li>Resumo mensal, trimestral, semestral e anual</li><li>Propostas, escalas e materiais</li></ul>
      </div>
      <div class="rodape">© ${new Date().getFullYear()} Innova Solução e Terceirização · Recife/PE</div>
    </div>
    <div class="form-lado">
      <form autocomplete="on">
        <img class="logo-m" src="/logo.png" alt="Innova Solução e Terceirização">
        <h1 id="innTit">Bem-vindo de volta</h1><p id="innSub">Entre na Central Innova com seu e-mail e senha.</p>
        <div id="innCampoEmail"><label for="innEmail">E-mail</label><input id="innEmail" type="email" autocomplete="username" placeholder="seu@email.com" required></div>
        <div id="innCampoSenha"><label for="innSenha" id="innSenhaLbl">Senha</label><input id="innSenha" type="password" autocomplete="current-password" placeholder="••••••••" required></div>
        <div id="innCampoSenha2" style="display:none"><label for="innSenha2">Repita a nova senha</label><input id="innSenha2" type="password" autocomplete="new-password" placeholder="••••••••"></div>
        <button type="submit" id="innBtn">Entrar</button><div class="err" id="innErr"></div><div class="ok" id="innOk"></div>
        <button type="button" class="esq" id="innEsq">Esqueci minha senha</button>
        <div class="seg">🔒 Acesso restrito à administração da Innova</div>
      </form>
    </div>`;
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

  // ---------- modos da tela: entrar / recuperar senha / criar nova senha ----------
  const $ = id => document.getElementById(id);
  let modo = 'entrar';
  const emRecuperacao = /type=recovery/.test(location.hash);
  function setModo(m) {
    modo = m; $('innErr').textContent = ''; $('innOk').textContent = '';
    const txt = {
      entrar:    ['Bem-vindo de volta', 'Entre na Central Innova com seu e-mail e senha.', 'Entrar', 'Esqueci minha senha'],
      recuperar: ['Esqueci minha senha', 'Digite seu e-mail. Vamos mandar um link para você criar uma senha nova.', 'Enviar link', 'Voltar para o login'],
      nova:      ['Criar nova senha', 'Escolha a nova senha da Central Innova (mínimo 8 caracteres).', 'Salvar nova senha', '']
    }[m];
    $('innTit').textContent = txt[0]; $('innSub').textContent = txt[1]; $('innBtn').textContent = txt[2];
    $('innEsq').textContent = txt[3]; $('innEsq').style.display = txt[3] ? '' : 'none';
    $('innCampoEmail').style.display = m === 'nova' ? 'none' : '';
    $('innEmail').required = m !== 'nova';
    $('innCampoSenha').style.display = m === 'recuperar' ? 'none' : '';
    $('innSenha').required = m !== 'recuperar';
    $('innSenhaLbl').textContent = m === 'nova' ? 'Nova senha' : 'Senha';
    $('innSenha').autocomplete = m === 'nova' ? 'new-password' : 'current-password';
    $('innCampoSenha2').style.display = m === 'nova' ? '' : 'none';
    $('innSenha2').required = m === 'nova';
    $('innSenha').value = ''; $('innSenha2').value = '';
  }
  $('innEsq').addEventListener('click', () => setModo(modo === 'entrar' ? 'recuperar' : 'entrar'));

  function motivo(error) {
    const m = (error && error.message || '').toLowerCase();
    if (error && error.status === 429 || /rate limit|too many/.test(m)) return 'Muitas tentativas seguidas. Espere alguns minutos e tente de novo.';
    if (/invalid login credentials/.test(m)) return 'E-mail ou senha incorretos.';
    if (/email not confirmed/.test(m)) return 'Este e-mail ainda não foi confirmado. Veja o e-mail de confirmação na sua caixa de entrada.';
    if (/password should be|weak|at least/.test(m)) return 'Senha fraca: use pelo menos 8 caracteres, misturando letras e números.';
    if (/same.*password|different from the old/.test(m)) return 'A nova senha precisa ser diferente da anterior.';
    if (/failed to fetch|network/.test(m)) return 'Sem conexão com o servidor. Confira sua internet e tente de novo.';
    return 'Não foi possível concluir: ' + (error && error.message || 'erro desconhecido') + '.';
  }

  box.querySelector('form').addEventListener('submit', async e => {
    e.preventDefault();
    const btn = $('innBtn'); const err = $('innErr'); const ok = $('innOk');
    btn.disabled = true; err.textContent = ''; ok.textContent = '';
    try {
      if (modo === 'recuperar') {
        const { error } = await sb.auth.resetPasswordForEmail($('innEmail').value.trim(), { redirectTo: location.origin + '/admin/' });
        if (error) { err.textContent = motivo(error); return; }
        ok.textContent = 'Pronto! Se esse e-mail estiver cadastrado, chega em instantes um link para criar a senha nova. Veja também o spam.';
        return;
      }
      if (modo === 'nova') {
        const s1 = $('innSenha').value, s2 = $('innSenha2').value;
        if (s1.length < 8) { err.textContent = 'Use pelo menos 8 caracteres.'; return; }
        if (s1 !== s2) { err.textContent = 'As duas senhas não são iguais.'; return; }
        const { error } = await sb.auth.updateUser({ password: s1 });
        if (error) { err.textContent = motivo(error); return; }
        history.replaceState(null, '', location.pathname);
        const { data } = await sb.auth.getSession();
        if (data.session) await liberar(data.session); else setModo('entrar');
        return;
      }
      const { data, error } = await sb.auth.signInWithPassword({
        email: $('innEmail').value.trim(),
        password: $('innSenha').value
      });
      if (error) { err.textContent = motivo(error); return; }
      await liberar(data.session);
    } finally { btn.disabled = false; }
  });

  if (emRecuperacao) {
    // chegou pelo link do e-mail: pede a senha nova antes de abrir o painel
    setModo('nova');
    const erroLink = new URLSearchParams(location.hash.slice(1)).get('error_description');
    if (erroLink) { setModo('recuperar'); $('innErr').textContent = 'O link expirou ou já foi usado. Peça um novo abaixo.'; }
  } else {
    const erroLink = new URLSearchParams(location.hash.slice(1)).get('error_description');
    if (erroLink) { setModo('recuperar'); $('innErr').textContent = 'O link expirou ou já foi usado. Peça um novo abaixo.'; history.replaceState(null, '', location.pathname); }
    sb.auth.getSession().then(({ data }) => { if (data.session) liberar(data.session); });
  }
  sb.auth.onAuthStateChange(ev => { if (ev === 'PASSWORD_RECOVERY') setModo('nova'); });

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
