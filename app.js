/* SILAS VINO · GitHub Pages + Supabase Auth. A configuração do site usa apenas a chave publicável. */
(() => {
  'use strict';

  const $ = (s, root = document) => root.querySelector(s);
  const $$ = (s, root = document) => [...root.querySelectorAll(s)];
  const currency = new Intl.NumberFormat('pt-PT', { style: 'currency', currency: 'EUR' });
  const dateTime = new Intl.DateTimeFormat('pt-PT', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' });
  const integer = new Intl.NumberFormat('pt-PT');
  const CATEGORIES = { tinto: 'Tintos', branco: 'Brancos', rose: 'Rosés', espumante: 'Espumantes', sobremesa: 'Sobremesa', por_confirmar: 'Tipo a confirmar' };
  const WINE_TYPES = {
    tinto: {label: 'Tinto', color: '#78243c'},
    branco: {label: 'Branco', color: '#d7a64b'},
    rose: {label: 'Rosé', color: '#cf7d76'},
    espumante: {label: 'Espumante', color: '#bca79a'},
    sobremesa: {label: 'Sobremesa', color: '#66765f'},
    por_confirmar: {label: 'A confirmar', color: '#77716e'}
  };
  const ACTIONS = { sale: 'Venda', refill: 'Repor arcas', return: 'Devolver à garrafeira', receive: 'Nova entrada', loss: 'Quebra / perda', count: 'Contagem física', move: 'Mudança de prateleira', remove: 'Retirada de stock' };
  const STOCK_LOCATION_LABELS = {fridge: 'Arcas (total conjunto)', storage: 'Garrafeira'};
  const VIEW_TITLES = {
    painel: 'Gestão da garrafeira', inventario: 'Inventário', mapas: 'Mapas da garrafeira', carta: 'Carta de vinhos',
    entradas: 'Entradas', saidas: 'Saídas', vendas: 'Vendas', alertas: 'Notificações', movimentos: 'Histórico', reposicoes: 'Reposições', equipa: 'Definições'
  };
  const HISTORY_TYPES = {movimentos: Object.keys(ACTIONS), vendas: ['sale'], entradas: ['receive'], saidas: ['sale', 'loss', 'remove'], reposicoes: ['refill']};
  const ROLE_LABELS = {staff:'Colaborador', viewer:'Consulta', admin:'Administrador'};
  const LOW_STOCK_THRESHOLD = 3;
  const OVERSTOCK_THRESHOLD = 10;
  const ICONS = {
    home: '<path d="m3 10 9-7 9 7M5 9v12h5v-7h4v7h5V9"/>',
    layers: '<path d="m12 3 9 5-9 5-9-5 9-5ZM3 12l9 5 9-5M3 16l9 5 9-5"/>',
    'arrow-in': '<path d="M14 3h5a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-5M3 12h13m-5-5 5 5-5 5"/>',
    bell: '<path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9m-8 12a2 2 0 0 0 4 0"/>',
    user: '<circle cx="12" cy="8" r="3.5"/><path d="M5 20v-2a5 5 0 0 1 5-5h4a5 5 0 0 1 5 5v2"/>',
    snowflake: '<path d="M12 2v20M3.3 7l17.4 10M3.3 17 20.7 7M9 4l3 3 3-3M9 20l3-3 3 3M3.6 10.5l4.1-1.1-1.1-4.1m10.8 13.4-1.1-4.1 4.1-1.1M6.6 18.7l1.1-4.1-4.1-1.1m16.8-3-4.1-1.1 1.1-4.1"/>',
    bottles: '<path d="M5 3h3m-2.5 0v6l-2 2v9a1 1 0 0 0 1 1h4a1 1 0 0 0 1-1v-9l-2-2V3M11 3h3m-2.5 0v6l-2 2v9a1 1 0 0 0 1 1h4a1 1 0 0 0 1-1v-9l-2-2V3M17 3h3m-2.5 0v6l-2 2v9a1 1 0 0 0 1 1h4a1 1 0 0 0 1-1v-9l-2-2V3"/>',
    chart: '<path d="M3 21h18M5 17V9h3v8m3 0V4h3v13m3 0V7h3v10"/>',
    pin: '<path d="M19 10c0 5-7 11-7 11s-7-6-7-11a7 7 0 1 1 14 0Z"/><circle cx="12" cy="10" r="2"/>',
    'arrow-right': '<path d="M3 12h17m-6-6 6 6-6 6"/>',
    bottle: '<path d="M10 3h4m-3 0v6l-3 3v8a1 1 0 0 0 1 1h6a1 1 0 0 0 1-1v-8l-3-3V3M8 14h8m-8 4h8"/>',
    'book-open': '<path d="M12 7v14"/><path d="M3 18V4a1 1 0 0 1 1-1h5a3 3 0 0 1 3 3v15a3 3 0 0 0-3-3H4a1 1 0 0 0-1 1z"/><path d="M21 18V4a1 1 0 0 0-1-1h-5a3 3 0 0 0-3 3v15a3 3 0 0 1 3-3h5a1 1 0 0 1 1 1z"/>',
    warehouse: '<path d="M3 10V6l9-4 9 4v4"/><rect x="3" y="10" width="18" height="12" rx="1"/><path d="M7 22v-8h10v8M7 17h10M12 14v8"/>',
    history: '<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5M12 7v5l4 2"/>',
    users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/>',
    'shield-check': '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10"/><path d="m9 12 2 2 4-4"/>',
    'log-out': '<path d="M10 17l5-5-5-5M15 12H3"/><path d="M12 3h6a3 3 0 0 1 3 3v12a3 3 0 0 1-3 3h-6"/>',
    'refresh-cw': '<path d="M3 11a9 9 0 0 1 15.3-6.3L21 7M21 3v4h-4M21 13a9 9 0 0 1-15.3 6.3L3 17M3 21v-4h4"/>',
    'alert-triangle': '<path d="m10.3 3.8-8.4 14.5A2 2 0 0 0 3.6 21h16.8a2 2 0 0 0 1.7-2.7L13.7 3.8a2 2 0 0 0-3.4 0zM12 9v4M12 17h.01"/>',
    'search': '<circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/>',
    'plus': '<path d="M12 5v14M5 12h14"/>',
    'wine': '<path d="M8 21h8M12 15v6M4 3h16l-2 7a6 6 0 0 1-12 0zM5 7h14"/>',
    'circle-check': '<circle cx="12" cy="12" r="10"/><path d="m8 12 2.5 2.5L16 9"/>',
    'circle-x': '<circle cx="12" cy="12" r="10"/><path d="m9 9 6 6m0-6-6 6"/>',
    'x': '<path d="M5 5l14 14M19 5 5 19"/>',
    'download': '<path d="M12 3v12m-5-5 5 5 5-5M4 17v4h16v-4"/>',
    'filter': '<path d="M4 7h16M7 12h10M10 17h4"/>',
    'check': '<path d="m4 12 5 5L20 6"/>',
    'settings': '<circle cx="12" cy="12" r="3"/><path d="m19.4 15 .2.2 1.1.9-1.5 2.7-1.4-.5a8 8 0 0 1-1.7 1l-.3 1.5h-3l-.3-1.5a8 8 0 0 1-1.8-.8l-1.4.5L6 17.2l1-1.1a8 8 0 0 1-.1-2l-1.4-.7v-3l1.5-.3a8 8 0 0 1 .8-1.8l-.5-1.4L10 5.4l1.1 1a8 8 0 0 1 2-.1l.7-1.4h3l.3 1.5a8 8 0 0 1 1.8.8l1.4-.5 1.5 2.6-1 .9a8 8 0 0 1 .1 2l1.4.7v3z"/>',
    'info': '<circle cx="12" cy="12" r="10"/><path d="M12 10v6m0-9h.01"/>',
    'file-text': '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8zM14 2v6h6M8 13h8M8 17h8"/>',
    more: '<circle cx="5" cy="12" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/>',
  };
  function icon(n) { return `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[n] || ICONS.info}</svg>`; }
  function hydrateIcons(root = document) { $$('[data-icon]', root).forEach(el => { el.innerHTML = icon(el.dataset.icon); }); }
  const esc = (v) => String(v ?? '').replace(/[&<>"']/g, ch => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' }[ch]));
  const norm = (s) => String(s ?? '').toLowerCase().normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '').replace(/[-–—\s]+/g, ' ').trim();
  const euro = (c) => c == null ? 'Sob consulta' : currency.format(c / 100);
  const fmtTime = (s) => s ? dateTime.format(new Date(s)) : '—';
  const config = window.SILAS_CONFIG || {};
  const authKey = 'silas-vino-auth-v1';
  const accountDomain = 'garrafeira.silasvino.example';
  let storeInTab = null;
  let sb = null, realtime = null, syncScheduled = null, poll = null;
  let loadRevision = 0;

  const state = {
    ready:false, view:'painel', category:'all', region:'all', year:'all', search:'', availability:'all', menu:null, area:'all', map:'Esquerda',
    movementSearch:'', movementType:'all', page:1, pageSize:24, busy:false,
    wines:[], movements:[], sales:[], salesSyncFailed:false, refillHistory:[], refillRequests:[], notRestocked:[], refillTab:'pending', refillSyncFailed:false,
    profiles:[], user:null, profile:null, modal:null, lastSync:null
  };

  const authStorage = {
    getItem(key) {
      return sessionStorage.getItem(key) ?? localStorage.getItem(key);
    },
    setItem(key, value) {
      const temporary = storeInTab ?? (sessionStorage.getItem(authKey) !== null);
      const target = temporary ? sessionStorage : localStorage;
      const other = temporary ? localStorage : sessionStorage;
      target.setItem(key, value);
      other.removeItem(key);
    },
    removeItem(key) {
      sessionStorage.removeItem(key);
      localStorage.removeItem(key);
    }
  };

  const roleAdmin = () => state.profile?.role === 'admin';
  const readOnly = () => state.profile?.role === 'viewer';

  function showScreen(screen) {
    $('#loading-screen').classList.toggle('hidden',screen!=='loading');
    $('#auth-screen').classList.toggle('hidden',screen!=='auth');
    $('#pending-screen').classList.toggle('hidden',screen!=='pending');
    $('#shell').classList.toggle('hidden',screen!=='app');
    if (screen !== 'app') $('#options-menu').open = false;
  }
  function toast(message, type = 'ok') {
    const root = $('#toast-root');
    const node = document.createElement('div');
    node.className='toast'+(type==='ok'?'':` ${type}`);
    node.innerHTML=`${icon(type==='error'?'circle-x':type==='warning'?'alert-triangle':'circle-check')}<span>${esc(message)}</span><button type="button" aria-label="Fechar">${icon('x')}</button>`;
    root.appendChild(node);
    $('button',node).addEventListener('click',()=>node.remove());
    setTimeout(()=>node.remove(),5600);
  }
  function errorMessage(err) {
    let t = err?.message || String(err || 'Não foi possível concluir a operação.');
    if(/invalid login credentials/i.test(t)) return 'Utilizador ou palavra-passe incorretos.';
    if(/failed to fetch|network/i.test(t)) return 'Sem ligação à base de dados. Confirma a Internet e a configuração.';
    return t.replaceAll('do frigorífico', 'das arcas')
      .replaceAll('no frigorífico', 'nas arcas')
      .replaceAll('o frigorífico', 'as arcas')
      .replaceAll('do armazém', 'da garrafeira')
      .replaceAll('no armazém', 'na garrafeira')
      .replaceAll('o armazém', 'a garrafeira');
  }
  function showLoginError(message) {
    showScreen('auth');
    const box = $('#auth-error');
    box.textContent = message;
    box.classList.remove('hidden');
  }

  function resetSession() {
    clearRealtime();
    closeModal();
    Object.assign(state, {
      ready:false, busy:false, view:'painel', user:null, profile:null, wines:[], profiles:[], movements:[],
      sales:[], salesSyncFailed:false, refillHistory:[], refillRequests:[], notRestocked:[], refillTab:'pending', refillSyncFailed:false,
      lastSync:null, search:'', category:'all', region:'all', year:'all', menu:null, area:'all', map:'Esquerda',
      availability:'all', movementSearch:'', movementType:'all', page:1
    });
    $('#main').replaceChildren();
    $('#search-input').value = '';
    $('#account-name').textContent = '';
    $('#auth-error').classList.add('hidden');
    $('#auth-password').value = '';
    showScreen('auth');
  }

  async function start() {
    hydrateIcons();
    bindEvents();
    try {
      if (!config.supabaseUrl || !config.supabaseAnonKey) {
        throw new Error('Falta configurar a ligação ao Supabase.');
      }
      if (!window.supabase?.createClient) {
        throw new Error('Não foi possível carregar o serviço de login. Atualiza a página.');
      }
      sb = window.supabase.createClient(config.supabaseUrl, config.supabaseAnonKey, {
        auth: {persistSession:true, autoRefreshToken:true, detectSessionInUrl:false, storageKey:authKey, storage:authStorage}
      });
      sb.auth.onAuthStateChange((event, session) => {
        if (event === 'SIGNED_OUT') resetSession();
        if (event === 'SIGNED_IN' && state.user && session?.user && state.user.id !== session.user.id) {
          resetSession();
          // Ler a sessão depois de o callback libertar o bloqueio do cliente Auth.
          setTimeout(restoreSession, 0);
        }
      });
      await restoreSession();
    } catch (error) {
      showLoginError(errorMessage(error));
    }
  }

  async function restoreSession() {
    try {
      const {data, error} = await sb.auth.getSession();
      if (error) throw error;
      if (data.session?.user) await loadUser(data.session.user);
      else resetSession();
    } catch (error) {
      showLoginError(errorMessage(error));
    }
  }

  async function loadUser(user) {
    state.user = user;
    state.ready = false;
    showScreen('loading');
    try {
      const {data:profile, error} = await sb.from('profiles').select('*').eq('id', user.id).maybeSingle();
      if (state.user !== user) return;
      if (error) throw error;
      state.profile = profile;
      if (!profile?.approved) { showScreen('pending'); return; }
      if (readOnly()) state.view = 'vendas';
      await loadRemote({first:true});
      if (state.user !== user) return;
      updateChrome();
      render();
      showScreen('app');
      setupRealtime();
    } catch (error) {
      if (state.user === user) showLoginError('Erro ao carregar a conta. ' + errorMessage(error));
    }
  }
  async function loadRefillRequests(failed = false) {
    const requests = [];
    const batchSize = 200;
    let after = 0;
    while (true) {
      const query = sb.from('refill_requests')
        .select('sale_id,completed_at,resolved_by_name,reason,sale:stock_movements!refill_requests_sale_id_fkey(wine_id,delta_fridge,actor_name,created_at)');
      const filtered = failed ? query.eq('resolution', 'not_restocked') : query.is('completed_at', null);
      const {data, error} = await filtered.gt('sale_id', after).order('sale_id', {ascending:true}).limit(batchSize);
      if (error) return {error};
      for (const {sale_id, sale, ...resolution} of data) {
        if (sale?.delta_fridge < 0) requests.push({...sale, ...resolution, id:String(sale_id), quantity:-sale.delta_fridge});
      }
      if (data.length < batchSize) return {data:requests};
      after = data.at(-1).sale_id;
    }
  }

  async function loadSales() {
    const sales = [];
    const pageSize = 400;
    let before = null;
    while (true) {
      const salesQuery = sb.from('stock_movements').select('*').eq('movement_type', 'sale');
      const page = before === null ? salesQuery : salesQuery.lt('id', before);
      const {data, error} = await page.order('id', {ascending:false}).limit(pageSize);
      if (error) return {error};
      sales.push(...data);
      if (data.length < pageSize) return {data:sales};
      before = data.at(-1).id;
    }
  }

  async function loadRemote({first=false,silent=false}={}){
    const user = state.user;
    if (!user || !state.profile?.approved) return;
    const revision = ++loadRevision;
    const requests=[
      sb.from('wines').select('*').order('sort_order',{ascending:true}).order('name',{ascending:true}),
      sb.from('stock_movements').select('*').order('created_at',{ascending:false}).order('id',{ascending:false}).limit(400),
      roleAdmin()?sb.from('profiles').select('*').order('created_at',{ascending:false}):Promise.resolve({data:[],error:null}),
      sb.from('stock_movements').select('*').eq('movement_type','refill').order('created_at',{ascending:false}).order('id',{ascending:false}).limit(400),
      loadRefillRequests().catch(error => ({error})),
      loadSales().catch(error => ({error})),
      loadRefillRequests(true).catch(error => ({error}))
    ];
    const [wines, movements, profiles, refillHistory, refills, sales, notRestocked] = await Promise.all(requests);
    if (state.user !== user || revision !== loadRevision) return;
    const failed = [wines, movements, profiles, refillHistory].find(result => result.error);
    if (failed) throw failed.error;
    state.wines = wines.data || [];
    state.movements = movements.data || [];
    state.salesSyncFailed = Boolean(sales.error);
    if (!sales.error) state.sales = sales.data;
    state.profiles = profiles.data || [];
    state.refillHistory = refillHistory.data || [];
    state.refillSyncFailed = Boolean(refills.error || notRestocked.error);
    if (!notRestocked.error) state.notRestocked = notRestocked.data.sort((a, b) => b.completed_at.localeCompare(a.completed_at));
    if (!refills.error) state.refillRequests = refills.data;
    state.ready=true;state.lastSync=new Date().toISOString();
    if(!first){render();updateChrome();updateSalePlan();if(!silent)toast('Dados atualizados.');}
  }
  function setupRealtime(){
    clearRealtime();if(!state.ready||!sb)return;
    realtime=sb.channel('silas-stock-live')
      .on('postgres_changes',{event:'*',schema:'public',table:'wines'},()=>queueRefresh())
      .on('postgres_changes',{event:'INSERT',schema:'public',table:'stock_movements'},()=>queueRefresh())
      .on('postgres_changes',{event:'*',schema:'public',table:'refill_requests'},()=>queueRefresh())
      .subscribe(status => { if (status === 'SUBSCRIBED') queueRefresh(); });
    poll = setInterval(() => { if (document.visibilityState === 'visible') queueRefresh(); }, 45000);
  }
  function clearRealtime(){if(syncScheduled)clearTimeout(syncScheduled);syncScheduled=null;if(poll)clearInterval(poll);poll=null;if(realtime&&sb)sb.removeChannel(realtime);realtime=null;}
  function queueRefresh() {
    if (syncScheduled || !state.ready) return;
    syncScheduled = setTimeout(() => {
      syncScheduled = null;
      if (state.busy) queueRefresh();
      else loadRemote({silent:true}).catch(() => updateChrome('offline'));
    }, 350);
  }
  function updateChrome(status) {
    const offline = status === 'offline';
    const con = $('#connection-label');
    con.textContent = offline ? 'Sem ligação' : 'Ligado';
    con.classList.toggle('is-offline', offline);
    const account = $('#account-name');
    account.textContent = state.profile?.display_name || 'Colaborador';
    account.classList.remove('hidden');
    $('#signout').classList.remove('hidden');
    $('#quick-sale').hidden = readOnly();
    $('#new-wine').classList.toggle('hidden', !roleAdmin());
    $('#last-sync').textContent = state.lastSync ? 'Sincronizado · ' + fmtTime(state.lastSync) : 'A aguardar sincronização';
    $('#last-sync').classList.remove('hidden');
    $$('.admin-only').forEach(el => el.classList.toggle('hidden', !roleAdmin()));
  }

  async function refresh() {
    if (!state.ready) return;
    try { await loadRemote(); }
    catch (error) { updateChrome('offline'); toast(errorMessage(error), 'error'); }
  }

  async function signout() {
    try {
      const {error} = await sb.auth.signOut({scope:'local'});
      if (error) throw error;
      if (state.user) resetSession();
    } catch (error) {
      toast(errorMessage(error), 'error');
    }
  }

  function getWine(id){return state.wines.find(w=>w.id===id);}
  function stockState(w){
    if(!w.fridge_verified_at)return {type:'unknown',label:'Arcas por conferir',help:'Falta confirmar a quantidade total nas arcas.'};
    if(w.fridge_qty>0)return {type:'available',label:'Disponível',help:`${w.fridge_qty} garrafa(s) nas arcas`};
    if(!w.storage_verified_at)return {type:'unknown',label:'Verificar garrafeira',help:'As arcas estão vazias. Falta conferir a garrafeira.'};
    if(w.storage_qty>0)return {type:'storage',label:'Disponível na garrafeira',help:`${w.storage_qty} garrafa(s) na garrafeira`};
    return {type:'soldout',label:'Sem stock',help:'Não há garrafas registadas em nenhum local.'};
  }
  function statusPill(w) {
    const {kind, label} = inventoryStatus(stockAmounts(w));
    return `<span class="wine-status ${kind}">${esc(label)}</span>`;
  }

  const activeWines = () => state.wines.filter(wine => !wine.archived);
  const isHistoryView = () => Object.hasOwn(HISTORY_TYPES, state.view);
  const defaultMenu = () => state.view === 'carta' && !state.search.trim() ? 'menu' : 'all';
  const selectedMenu = () => state.menu ?? defaultMenu();
  const MENU_FILTERS = [['all', 'Todos os vinhos'], ['menu', 'Na carta'], ['extras', 'Fora da carta'], ['review', 'A confirmar']];
  const ARCAS = {'Arca 1': 'Natural', 'Arca 2': 'Frio'};
  const ESTANTES = {Esquerda: 4, Frente: 2, Direita: 4};
  const AREA_FILTERS = [['all', 'Todas'], ['cellar', 'Garrafeira'], ...Object.entries(ARCAS).map(([shelf, name]) => [shelf, `${shelf} · ${name}`])];
  const menuStatus = wine => wine.menu ? 'menu' : wine.catalog_review ? 'review' : 'extras';
  const menuLabel = wine => MENU_FILTERS.find(([value]) => value === menuStatus(wine))[1];
  const cellarLocations = wine => wine?.cellar_locations ?? [];
  const isFridgeShelf = location => location.area === 'fridge';
  const preferredLocations = wine => [...cellarLocations(wine)]
    .sort((left, right) => Number(isFridgeShelf(right)) - Number(isFridgeShelf(left)));
  const shelfLabel = ({shelf, position}) => Object.hasOwn(ARCAS, shelf)
    ? `${shelf} (${ARCAS[shelf]}) · ${position}` : `${shelf} ${position}`;
  const shelfCodes = (wine, filter = () => true) => [...new Set(preferredLocations(wine).filter(filter).map(shelfLabel))].join(' · ');
  const wineYears = wine => {
    const years = cellarLocations(wine).map(location => location.vintage).filter(Boolean);
    if (!years.length && !cellarLocations(wine).length && wine.vintage_on_menu) years.push(wine.vintage_on_menu);
    return [...new Set(years)].sort((a, b) => b - a);
  };
  const formatCount = quantity => quantity === null ? '—' : integer.format(quantity);
  const shortRegion = wine => wine.region?.trim() || 'Sem região';

  const STOCK_FILTERS = [
    ['all', 'Todas'], ['available', 'Com stock nas arcas (total)'], ['warehouse', 'Na garrafeira'],
    ['low', 'Baixo stock'], ['overstock', 'Stock excessivo'], ['storage', 'A repor'], ['soldout', 'Sem stock'], ['unknown', 'Por conferir']
  ];

  function stockAmounts(wine) {
    const fridge = wine.fridge_verified_at ? Number(wine.fridge_qty) : null;
    const storage = wine.storage_verified_at ? Number(wine.storage_qty) : null;
    return {fridge, storage, total: (fridge ?? 0) + (storage ?? 0), complete: fridge !== null && storage !== null};
  }

  function liveShelfLocations(wine) {
    const locations = cellarLocations(wine);
    const quantities = new Map();
    const stock = stockAmounts(wine);
    for (const area of ['fridge', 'storage']) {
      const total = stock[area];
      if (total === null) continue;
      const inArea = locations.filter(location => isFridgeShelf(location) === (area === 'fridge') && location.quantity != null)
        .sort((a, b) => {
          const left = `${a.shelf} ${a.position}`;
          const right = `${b.shelf} ${b.position}`;
          return left < right ? -1 : Number(left > right);
        });
      const mapped = inArea.reduce((sum, location) => sum + Number(location.quantity), 0);
      let removed = Math.max(0, mapped - total);
      for (const location of inArea) {
        const amount = Number(location.quantity);
        const debit = Math.min(amount, removed);
        removed -= debit;
        quantities.set(location, amount - debit);
      }
    }
    return locations.map(location => quantities.has(location) ? {...location, quantity:quantities.get(location)} : location);
  }

  function arcaAmounts(wine) {
    const amounts = {'Arca 1': null, 'Arca 2': null};
    for (const location of liveShelfLocations(wine)) {
      if (isFridgeShelf(location) && Object.hasOwn(amounts, location.shelf) && location.quantity != null) {
        amounts[location.shelf] = (amounts[location.shelf] ?? 0) + Number(location.quantity);
      }
    }
    return amounts;
  }

  function quantityWarning(quantity) {
    if (quantity > OVERSTOCK_THRESHOLD) return {kind: 'overstock', label: 'Stock excessivo'};
    if (quantity > 0 && quantity < LOW_STOCK_THRESHOLD) return {kind: 'low', label: 'Baixo stock'};
    return null;
  }

  function inventoryStatus(stock) {
    const warning = quantityWarning(stock.total);
    if (warning) return warning;
    if (!stock.complete) {
      if (stock.storage > 0) return {kind: 'available', label: 'Em stock na garrafeira'};
      if (stock.fridge > 0) return {kind: 'available', label: 'Em stock nas arcas'};
      if (stock.storage === null && stock.fridge !== null) return {kind: 'unknown', label: 'Garrafeira por conferir'};
      if (stock.fridge === null && stock.storage !== null) return {kind: 'unknown', label: 'Arcas por conferir'};
      return {kind: 'unknown', label: 'Por conferir'};
    }
    if (stock.total === 0) return {kind: 'soldout', label: 'Sem stock'};
    if (stock.fridge === 0) return {kind: 'storage', label: 'A repor'};
    return {kind: 'available', label: 'Em stock'};
  }

  function inventoryZoneStatus(stock, wine) {
    if (state.area === 'all') return inventoryStatus(stock);
    const quantity = state.area === 'cellar' ? stock.storage : arcaAmounts(wine)[state.area];
    if (quantity === null) return {kind: 'unknown', label: state.area === 'cellar' ? 'Garrafeira por conferir' : 'Por conferir na arca'};
    return quantityWarning(quantity) ?? (quantity > 0 ? {kind: 'available', label: 'Em stock'} : {kind: 'soldout', label: 'Sem stock'});
  }

  function summarizeStock() {
    const types = Object.fromEntries(Object.keys(WINE_TYPES).map(category => [category, 0]));
    const alerts = [];
    let storage = null, pending = 0, low = 0, overstock = 0, unassignedCold = 0;
    const arcaTotals = {'Arca 1': null, 'Arca 2': null};
    for (const wine of activeWines()) {
      const stock = stockAmounts(wine);
      if (stock.storage !== null) storage = (storage ?? 0) + stock.storage;
      let mappedCold = 0;
      for (const [arca, amount] of Object.entries(arcaAmounts(wine))) {
        if (amount === null) continue;
        arcaTotals[arca] = (arcaTotals[arca] ?? 0) + amount;
        mappedCold += amount;
      }
      const cold = stock.fridge ?? mappedCold;
      unassignedCold += Math.max(0, cold - mappedCold);
      const wineTotal = (stock.storage ?? 0) + cold;
      if (!stock.complete) pending++;
      types[Object.hasOwn(types, wine.category) ? wine.category : 'por_confirmar'] += wineTotal;
      const {kind} = inventoryStatus(stock);
      if (kind === 'low') low++;
      if (kind === 'overstock') overstock++;
      if (['low', 'soldout', 'storage', 'overstock'].includes(kind)) alerts.push({wine, stock, kind});
    }
    const priority = {soldout: 0, low: 1, storage: 2, overstock: 3};
    alerts.sort((a, b) => priority[a.kind] - priority[b.kind] || a.stock.total - b.stock.total || a.wine.name.localeCompare(b.wine.name, 'pt'));
    const locations = [storage, ...Object.values(arcaTotals)];
    const knownTotals = locations.filter(quantity => quantity !== null);
    const total = knownTotals.length || unassignedCold ? knownTotals.reduce((sum, quantity) => sum + quantity, unassignedCold) : null;
    return {storage, arcaTotals, total, pending, low, overstock, types, alerts, unassignedCold};
  }

  function wineMatches(wine, query) {
    const locations = cellarLocations(wine);
    query = query.replace(/[()·]/g, ' ').replace(/\s+/g, ' ').trim();
    const locationQuery = query.match(/\b(arca [12])(?: (?:natural|frio))? (?:prateleira |p ?)([1-8])\b/);
    if (locationQuery) {
      const [, arca, shelf] = locationQuery;
      if (!locations.some(location => norm(location.shelf) === arca && norm(location.position) === `prateleira ${shelf}`)) return false;
      query = query.replace(locationQuery[0], '').trim();
    }
    const searchable = norm([wine.name, wine.region, CATEGORIES[wine.category], ...wineYears(wine), wine.note, shelfCodes(wine),
      ...locations.flatMap(location => [location.label, location.note])].join(' ')).replace(/[()·]/g, ' ');
    return query.split(' ').every(term => searchable.includes(term));
  }

  function filteredWines() {
    const query = norm(state.search.trim());
    const menu = selectedMenu();
    return activeWines().filter(wine => {
      if (menu !== 'all' && menu !== menuStatus(wine)) return false;
      const locations = cellarLocations(wine);
      if (state.area === 'cellar' && !locations.some(location => !isFridgeShelf(location)) && stockAmounts(wine).storage <= 0) return false;
      if (Object.hasOwn(ARCAS, state.area) && !locations.some(location => isFridgeShelf(location) && location.shelf === state.area)) return false;
      if (state.category !== 'all' && wine.category !== state.category) return false;
      if (state.region !== 'all' && shortRegion(wine) !== state.region) return false;
      const years = wineYears(wine).map(String);
      if (state.year !== 'all' && !(years.length ? years : ['unknown']).includes(state.year)) return false;
      if (!wineMatches(wine, query)) return false;
      if (state.availability === 'all') return true;
      const stock = stockAmounts(wine);
      if (state.availability === 'low' || state.availability === 'overstock') return inventoryZoneStatus(stock, wine).kind === state.availability;
      if (state.availability === 'available') return Object.hasOwn(ARCAS, state.area) ? arcaAmounts(wine)[state.area] > 0 : stock.fridge > 0;
      if (state.availability === 'warehouse') return stock.storage > 0;
      if (state.availability === 'unknown') return state.area === 'all' ? !stock.complete : inventoryZoneStatus(stock, wine).kind === 'unknown';
      return stockState(wine).type === state.availability;
    }).sort((a, b) => (a.sort_order ?? 9999) - (b.sort_order ?? 9999) || a.name.localeCompare(b.name, 'pt'));
  }

  function selectField(id, label, options, current) {
    const items = options.map(([value, title]) => `<option value="${esc(value)}" ${current === value ? 'selected' : ''}>${esc(title)}</option>`);
    return `<label class="field filter-field">${label}<select id="${id}">${items.join('')}</select></label>`;
  }

  function filterCount() {
    if (isHistoryView()) return Number(state.movementType !== 'all');
    return [state.category, state.region, state.year, state.availability].filter(value => value !== 'all').length
      + Number(selectedMenu() !== defaultMenu());
  }

  function operationButtons() {
    if (readOnly()) return '';
    const adding = roleAdmin()
      ? `<button class="btn btn-primary" type="button" data-action="add">${icon('plus')} Adicionar vinho</button>
         <button class="btn btn-outline" type="button" data-action="pick-wine" data-move="receive">${icon('download')} Dar entrada</button>`
      : '';
    return `<div class="inventory-actions">${adding}
      <button class="btn btn-outline" type="button" data-action="pick-wine" data-move="sale">${icon('log-out')} Registar venda</button>
    </div>`;
  }

  function inventoryToolbar(actions=false) {
    const wines = activeWines();
    const regions = [...new Set(wines.map(shortRegion))].sort((a, b) => a.localeCompare(b, 'pt'));
    const years = [...new Set(wines.flatMap(wineYears))].sort((a, b) => b - a);
    const fields = [
      selectField('category-filter', 'Tipo', [['all', 'Todos os tipos'], ...Object.entries(CATEGORIES)], state.category),
      selectField('region-filter', 'Região', [['all', 'Todas as regiões'], ...regions.map(region => [region, region])], state.region),
      selectField('year-filter', 'Ano', [['all', 'Todos os anos'], ...years.map(year => [String(year), year]), ['unknown', 'Sem ano']], state.year),
      selectField('status-filter', 'Disponibilidade', STOCK_FILTERS, state.availability)
    ];
    fields.push(selectField('menu-filter', 'Carta', MENU_FILTERS, selectedMenu()));
    return `<div class="inventory-toolbar">
      <button id="filters-toggle" class="btn btn-outline filter-button" type="button" aria-controls="filter-panel" aria-expanded="false">${icon('filter')} <span id="filters-label">Filtros</span></button>
      <div id="filter-panel" class="filter-panel" data-open="false">
        ${fields.join('')}
        <button id="clear-filters" class="text-button clear-filters" type="button" data-action="clear-filters" hidden>Limpar filtros</button>
      </div>
      ${actions ? operationButtons() : ''}
    </div>`;
  }

  function metricTile({title, value, note, symbol, theme, filter, area = 'all'}) {
    return `<button class="metric-tile metric-${theme}" type="button" data-view="inventario" data-availability="${filter}" data-inventory-area="${area}">
      <span class="metric-icon">${icon(symbol)}</span>
      <span class="metric-content"><span class="metric-title">${title}</span>
        <strong class="metric-value">${formatCount(value)}</strong><span class="metric-note">${esc(note)}</span></span>
    </button>`;
  }

  function renderMetrics(stock) {
    return `<section class="metric-grid" aria-label="Resumo do stock">
      ${metricTile({title:'Total em stock', value:stock.total,
        note:stock.unassignedCold ? `Inclui ${stock.unassignedCold} sem arca identificada` : 'Garrafeira + arcas', symbol:'bottles', theme:'total', filter:'all'})}
      ${metricTile({title:'Garrafeira', value:stock.storage,
        note:'Garrafas conferidas', symbol:'warehouse', theme:'storage', filter:'all', area:'cellar'})}
      ${Object.entries(stock.arcaTotals).map(([arca, value]) => metricTile({
        title:arca, value, note:'Garrafas no mapa', symbol:'snowflake', theme:'fridge', filter:'all', area:arca
      })).join('')}
      ${metricTile({title:'Baixo stock', value:stock.low, note:`De 1 a ${LOW_STOCK_THRESHOLD - 1} garrafas`,
        symbol:'alert-triangle', theme:'low', filter:'low'})}
      ${metricTile({title:'Stock excessivo', value:stock.overstock, note:`Mais de ${OVERSTOCK_THRESHOLD} garrafas`,
        symbol:'bottles', theme:'overstock', filter:'overstock'})}
    </section>`;
  }

  function sectionHead(id, label, symbol, view=null, actionLabel='') {
    return `<div class="section-head"><h2 id="${id}">${icon(symbol)}<span>${label}</span></h2>
      ${view ? `<button type="button" class="section-link" data-view="${view}">${actionLabel} ${icon('arrow-right')}</button>` : ''}
    </div>`;
  }

  function statusBadge({kind, label}) {
    return `<span class="status-badge status-${kind}">${esc(label)}</span>`;
  }

  function wineTableRow(wine, view) {
    const stock = stockAmounts(wine);
    const summary = inventoryZoneStatus(stock, wine);
    const type = WINE_TYPES[wine.category]?.label || '—';
    const category = WINE_TYPES[wine.category] ? wine.category : 'generic';
    const fridgeState = stockState(wine);
    const name = esc(wine.name);
    const id = esc(wine.id);
    const region = esc(shortRegion(wine));
    const year = esc(wineYears(wine).join(' / ') || '—');
    const total = stock.complete ? formatCount(stock.total) : stock.total > 0 ? `≥ ${formatCount(stock.total)}` : '—';
    const shelves = shelfCodes(wine);
    const location = [
      stock.fridge > 0 && !cellarLocations(wine).some(isFridgeShelf) ? 'Arca por identificar' : '',
      shelves,
      stock.storage > 0 && !cellarLocations(wine).some(item => !isFridgeShelf(item)) ? 'Garrafeira' : ''
    ].filter(Boolean).join(' · ');
    const arcas = Object.entries(arcaAmounts(wine));
    const caption = view === 'carta' ? euro(wine.price_cents)
      : view === 'inventario' ? [`Garrafeira ${formatCount(stock.storage)}`,
        ...arcas.filter(([, count]) => count !== null).map(([arca, count]) => `${arca} ${formatCount(count)} no mapa`)].join(' · ')
      : total === '—' ? total : `${total} ${stock.total === 1 ? 'garrafa conferida' : 'garrafas conferidas'}`;
    const actions = {available:['sale', 'Vender'], storage:['sale', 'Vender'], soldout:['alternatives', 'Alternativas'], unknown:['count', 'Conferir']};
    const [action, actionLabel] = actions[fridgeState.type];

    let counts;
    if (view === 'painel') counts = `<td class="table-count">${total}</td>
      <td class="table-location">${location ? `<span>${icon('pin')}${esc(location)}</span>` : '—'}</td>`;
    else if (view === 'inventario') counts = `<td class="table-count">${formatCount(stock.storage)}</td>${arcas.map(([, count]) => `<td class="table-count">${formatCount(count)}</td>`).join('')}`;
    else counts = `<td class="table-count">${esc(euro(wine.price_cents))}</td>`;

    return `<tr>
      <th scope="row" class="table-wine"><button type="button" class="wine-details" data-action="details" data-id="${id}">
        <span class="bottle-thumb type-${category}">${icon('bottle')}</span>
        <span class="wine-identity"><strong>${name}</strong><small>${region} · ${esc(menuLabel(wine))}${wine.volume_ml && wine.volume_ml !== 750 ? ` · ${esc(wine.volume_ml)} ml` : ''}</small>${shelves ? `<small class="wine-shelf${view === 'painel' ? ' wine-shelf-compact' : ''}">${esc(shelves)}</small>` : ''}<small class="compact-count">${year === '—' ? '' : year + ' · '}${esc(caption)}</small></span>
      </button></th>
      <td class="table-type"><span class="type-chip type-${category}">${esc(type)}</span></td>
      <td class="table-year">${year}</td>
      ${counts}
      <td class="table-status">${statusBadge(summary)}</td>
      <td class="table-action">${view === 'painel'
        ? `<button type="button" class="row-more" data-action="details" data-id="${id}" aria-label="Opções de ${name}">${icon('more')}</button>`
        : readOnly() ? '' : `<button type="button" class="btn btn-outline table-action-button" data-action="${action}" data-id="${id}" aria-label="${actionLabel} · ${name}">${actionLabel}</button>`}</td>
    </tr>`;
  }

  function wineTable(wines, view) {
    const extra = view === 'painel' ? '<th scope="col" class="table-count">Stock<small>Conferido</small></th><th scope="col" class="table-location">Localização</th>'
      : view === 'inventario' ? '<th scope="col" class="table-count">Garrafeira<small>Conferido</small></th><th scope="col" class="table-count">Arca 1<small>Mapa</small></th><th scope="col" class="table-count">Arca 2<small>Mapa</small></th>'
      : '<th scope="col" class="table-count">Preço</th>';
    return `<table class="stock-table table-${view}" aria-label="${view === 'carta' ? 'Carta de vinhos' : 'Estado do inventário'}">
      <thead><tr><th scope="col" class="table-wine">Vinho</th><th scope="col" class="table-type">Tipo</th>
        <th scope="col" class="table-year">Ano</th>${extra}<th scope="col" class="table-status">Estado</th>
        <th scope="col" class="table-action"><span class="sr-only">Ações</span></th></tr></thead>
      <tbody>${wines.map(wine => wineTableRow(wine, view)).join('')}</tbody>
    </table>`;
  }

  function chartPanel(stock) {
    const known = stock.total !== null;
    let offset = 0;
    const stops = [];
    const legend = Object.entries(WINE_TYPES).map(([category, {label, color}]) => {
      const value = stock.types[category];
      const share = stock.total ? value / stock.total * 100 : 0;
      if (value) {
        stops.push(`${color} ${offset}% ${offset + share}%`);
        offset += share;
      }
      return `<li><span class="legend-swatch" style="background:${color}" aria-hidden="true"></span>
        <span>${label}</span><strong>${known ? formatCount(value) : '—'}</strong><small>${stock.total ? `${Math.round(share)}%` : '—'}</small></li>`;
    }).join('');
    const fill = stops.length > 1 ? `conic-gradient(${stops.join(', ')})`
      : stops.length ? stops[0].split(' ')[0] : '#e9ddd3';
    return `<section class="dash-panel chart-panel" aria-labelledby="chart-title">
      ${sectionHead('chart-title', 'Stock por tipo', 'chart')}
      <div class="chart-content" data-total="${stock.total ?? 0}">
        <div class="stock-donut" style="--chart-fill:${fill}" aria-hidden="true"><div class="donut-center">
          <strong>${formatCount(stock.total)}</strong><span>Garrafas<br>registadas</span>
        </div></div>
        <ul class="chart-legend" aria-label="Garrafas registadas por tipo de vinho">${legend}</ul>
      </div>
    </section>`;
  }

  function alertList(alerts, preview=false) {
    if (!alerts.length) return `<p class="empty-list">${state.search.trim() && !preview ? 'Sem resultados para esta pesquisa.' : 'Sem alertas no stock conferido.'}</p>`;
    return `<ul class="stock-alerts">${alerts.map(({wine, stock, kind}) => `<li>
      <button type="button" class="stock-alert alert-${kind}" data-action="details" data-id="${esc(wine.id)}">
        ${icon('alert-triangle')}<span class="stock-alert-name"><strong>${esc(wine.name)}</strong><small>${esc([shortRegion(wine), shelfCodes(wine)].filter(Boolean).join(' · '))}</small></span>
        <span class="stock-alert-amount">${kind === 'storage' ? 'A repor' : kind === 'soldout' ? 'Sem stock' : `${kind === 'overstock' ? 'Stock excessivo · ' : ''}${listCount(stock.total, 'garrafa', 'garrafas')}`}</span>
      </button>
    </li>`).join('')}</ul>`;
  }

  function pendingLink(stock) {
    return stock.pending ? `<button type="button" class="pending-link section-link" data-view="inventario" data-availability="unknown">${listCount(stock.pending, 'vinho por conferir', 'vinhos por conferir')} ${icon('arrow-right')}</button>` : '';
  }

  function renderDashboard(stock) {
    return `<section class="dashboard-view" aria-labelledby="section-title">
      ${renderMetrics(stock)}
      ${inventoryToolbar(true)}
      <section class="dash-panel inventory-preview" aria-labelledby="inventory-title">
        ${sectionHead('inventory-title', 'Estado do inventário', 'layers', 'inventario', 'Ver inventário')}
        <p id="result-count" class="result-count" role="status"></p>
        <div id="list-results"></div>
      </section>
      <div class="dashboard-bottom">
        <section class="dash-panel alert-panel" aria-labelledby="stock-alerts-title">
          ${sectionHead('stock-alerts-title', 'Alertas de stock', 'bell', 'alertas', 'Ver todos')}
          ${alertList(stock.alerts.slice(0, 3), true)}
          ${pendingLink(stock)}
        </section>
        ${chartPanel(stock)}
      </div>
    </section>`;
  }

  function refillList(requests) {
    if (!requests.length) return `<p class="empty-list">${state.search.trim() && state.view === 'alertas' ? 'Sem reposições para esta pesquisa.' : 'Sem reposições pendentes.'}</p>`;
    return `<ul class="refill-list">${requests.map(request => {
      const wine = getWine(request.wine_id);
      const name = wine?.name || request.wine_id;
      const quantity = listCount(request.quantity, 'garrafa', 'garrafas');
      const blocked = !wine || wine.archived ? 'Vinho arquivado'
        : !wine.storage_verified_at ? 'Garrafeira por conferir'
        : wine.storage_qty < request.quantity ? 'Stock insuficiente na garrafeira' : '';
      return `<li class="refill-row">
        <span class="refill-icon">${icon('snowflake')}</span>
        <div class="refill-copy">
          <button type="button" class="refill-wine" data-action="details" data-id="${esc(request.wine_id)}">${esc(name)}</button>
          <p>Repor ${quantity} · Venda de ${esc(request.actor_name)}</p>
          <p class="wine-shelf">${esc(shelfCodes(wine, location => !isFridgeShelf(location)) || 'Prateleira por identificar')}</p>
          <time datetime="${esc(request.created_at)}">${esc(fmtTime(request.created_at))}</time>
          ${blocked ? `<p class="refill-warning">${blocked}</p>` : ''}
        </div>
        ${readOnly() ? '' : `<button type="button" class="btn btn-outline refill-check" data-action="confirm-refill" data-id="${esc(request.id)}"
          aria-label="Resolver reposição de ${quantity} de ${esc(name)}">${icon('check')} Reposto</button>`}
      </li>`;
    }).join('')}</ul>`;
  }

  function notRestockedList(requests) {
    if (!requests.length) return '<p class="empty-list">Nenhuma reposição marcada como não feita.</p>';
    return `<ul class="refill-list">${requests.map(request => `<li class="refill-row">
      <span class="refill-icon">${icon('circle-x')}</span>
      <div class="refill-copy">
        <button type="button" class="refill-wine" data-action="details" data-id="${esc(request.wine_id)}">${esc(getWine(request.wine_id)?.name || request.wine_id)}</button>
        <p>${listCount(request.quantity, 'garrafa', 'garrafas')} · Fechado por ${esc(request.resolved_by_name)}</p>
        <p><strong>Motivo</strong> ${esc(request.reason)}</p>
        <time datetime="${esc(request.completed_at)}">${esc(fmtTime(request.completed_at))}</time>
      </div>
    </li>`).join('')}</ul>`;
  }

  function renderAlerts(stock) {
    return `<section class="notification-view" aria-labelledby="section-title">
      <section class="dash-panel" aria-labelledby="refill-title">
        ${sectionHead('refill-title', 'Reposições', 'snowflake', 'reposicoes', 'Histórico de reposições')}
        <div class="history-tabs" role="group" aria-label="Estado das reposições">
          <button type="button" class="history-tab" data-action="refill-tab" data-tab="pending" aria-pressed="${state.refillTab === 'pending'}">Pendentes</button>
          <button type="button" class="history-tab" data-action="refill-tab" data-tab="failed" aria-pressed="${state.refillTab === 'failed'}">Não repostos</button>
        </div>
        ${state.refillSyncFailed ? '<p class="refill-warning" role="status">Não foi possível atualizar as reposições.</p>' : ''}
        <div id="refill-results"></div>
      </section>
      <section class="dash-panel alert-panel" aria-labelledby="alert-title">
        ${sectionHead('alert-title', 'Alertas de stock', 'alert-triangle')}
        <div id="alert-results"></div>
        ${pendingLink(stock)}
      </section>
    </section>`;
  }

  function movementLocation(movement) {
    if (movement.movement_type === 'sale' && movement.delta_fridge < 0 && movement.delta_storage < 0) {
      return `Arcas (${-movement.delta_fridge}) · Garrafeira (${-movement.delta_storage})`;
    }
    return STOCK_LOCATION_LABELS[movement.location] ?? movement.location;
  }

  function listCount(length, singular, plural) {
    return `${formatCount(length)} ${length === 1 ? singular : plural}`;
  }

  function resultColumns() {
    return `<div class="list-columns history-columns" aria-hidden="true">
      <div class="history-columns-main"><span class="history-name">Vinho</span><span class="history-operation">Operação</span><span class="history-time">Data e hora</span></div>
      <span class="history-quantity">Quantidade</span><span class="history-column-offset"></span>
    </div>`;
  }

  function updateResults() {
    if (state.view === 'alertas') {
      const query = norm(state.search.trim());
      const failed = state.refillTab === 'failed';
      const requests = (failed ? state.notRestocked : state.refillRequests).filter(request => {
        const wine = getWine(request.wine_id);
        return norm([request.actor_name, request.resolved_by_name, request.reason].join(' ')).includes(query)
          || (wine && wineMatches(wine, query));
      });
      $('#refill-results').innerHTML = requests.length || !state.refillSyncFailed
        ? (failed ? notRestockedList(requests) : refillList(requests)) : '';
      $('#alert-results').innerHTML = alertList(summarizeStock().alerts.filter(({wine}) => wineMatches(wine, query)));
      return;
    }
    const result = $('#list-results');
    if (!result) return;
    const history = isHistoryView();
    const preview = state.view === 'painel' && !state.search.trim() && filterCount() === 0;
    const end = state.page * state.pageSize;
    const list = history ? filteredMovements() : filteredWines();
    const query = (history ? state.movementSearch : state.search).trim();
    const filters = filterCount();
    const filtersLabel = $('#filters-label');
    const clear = $('#clear-filters');
    if (filtersLabel) filtersLabel.textContent = filters ? `Filtros (${filters})` : 'Filtros';
    if (clear) clear.hidden = filters === 0;

    const counter = $('#result-count');
    const count = history ? listCount(list.length, 'movimento', 'movimentos') : listCount(list.length, 'vinho', 'vinhos');
    const salesView = state.view === 'vendas';
    counter.textContent = salesView ? `${listCount(list.length, 'venda', 'vendas')} · ${listCount(list.reduce((sum, sale) => sum + Number(sale.quantity), 0), 'garrafa vendida', 'garrafas vendidas')}`
      : query || filters || state.area !== 'all' ? count : '';
    if (!list.length) {
      const empty = salesView ? 'Ainda sem vendas.' : state.view === 'reposicoes' ? 'Ainda sem reposições.' : 'Ainda sem movimentos.';
      result.innerHTML = `<p class="empty-list">${history && !query && !filters ? empty : 'Sem resultados.'}</p>`;
      return;
    }

    if (preview && !query && !filters) {
      list.sort((a, b) => Number(Boolean(b.fridge_verified_at || b.storage_verified_at)) - Number(Boolean(a.fridge_verified_at || a.storage_verified_at)));
    }
    const visible = list.slice(0, preview ? 5 : end);
    const markup = history
      ? `<div class="results-panel">${resultColumns()}<ul class="movement-list">${visible.map(movementRow).join('')}</ul></div>`
      : wineTable(visible, state.view);
    result.innerHTML = markup + (!preview && end < list.length ? '<div class="pagination"><button class="btn btn-outline" type="button" data-action="more">Mostrar mais</button></div>' : '');
  }

  function renderHistoryToolbar() {
    const types = HISTORY_TYPES[state.view];
    const operations = types.length > 1
      ? selectField('movement-filter', 'Operação', [['all', 'Todas as operações'], ...types.map(type => [type, ACTIONS[type]])], state.movementType)
      : '';
    const links = Object.keys(HISTORY_TYPES).map(view => `<button type="button" class="history-tab" data-view="${view}" ${state.view === view ? 'aria-current="page"' : ''}>${VIEW_TITLES[view]}</button>`);
    const canReceive = state.view === 'entradas' && roleAdmin();
    const canSell = !readOnly() && ['vendas', 'saidas'].includes(state.view);
    return `<div class="history-toolbar"><nav class="history-tabs" aria-label="Tipo de movimento">${links.join('')}</nav>
      ${operations}${canReceive || canSell
        ? `<button class="btn btn-primary" type="button" data-action="pick-wine" data-move="${canReceive ? 'receive' : 'sale'}">${icon(canReceive ? 'download' : 'log-out')} ${canReceive ? 'Dar entrada' : 'Registar venda'}</button>`
        : ''}
    </div>`;
  }

  function renderListView() {
    return `<section class="list-view" aria-labelledby="section-title">
      ${state.view === 'inventario' ? `<div class="inventory-areas" role="group" aria-label="Zona do inventário">${AREA_FILTERS.map(([value, label]) => `<button type="button" class="btn btn-outline" data-action="inventory-area" data-area="${value}" aria-pressed="${state.area === value}">${label}</button>`).join('')}<button type="button" class="btn btn-outline inventory-map-link" data-view="mapas">${icon('pin')} Ver mapas</button></div>` : ''}
      ${isHistoryView() ? renderHistoryToolbar() : inventoryToolbar(state.view === 'inventario')}
      ${state.view === 'vendas' && state.salesSyncFailed ? '<p class="refill-warning" role="status">Não foi possível atualizar as vendas.</p>' : ''}
      <p id="result-count" class="result-count" role="status"></p>
      <div id="list-results" class="${isHistoryView() ? '' : 'dash-panel inventory-list'}"></div>
    </section>`;
  }

  function buildMap(zone) {
    const cold = Object.hasOwn(ARCAS, zone);
    const columns = cold ? 2 : ESTANTES[zone];
    const title = cold ? `${zone} · ${ARCAS[zone]}` : `Estante da ${zone.toLowerCase()}`;
    const cells = Array.from({length: cold ? 8 : columns * 5}, (_, i) => {
      const code = cold ? `Prateleira ${i + 1}` : `${'ABCD'[i % columns]}${Math.floor(i / columns) + 1}`;
      return {code, entries: []};
    });
    const byPosition = new Map(cells.map(cell => [cell.code, cell.entries]));
    for (const wine of activeWines()) {
      for (const location of liveShelfLocations(wine)) {
        if (location.shelf !== zone || isFridgeShelf(location) !== cold) continue;
        const entries = byPosition.get(location.position);
        if (!entries) continue;
        const name = location.label || wine.name;
        const quantity = location.quantity == null ? '' : listCount(location.quantity, 'garrafa', 'garrafas');
        const boxes = location.boxes == null ? '' : listCount(location.boxes, 'caixa', 'caixas');
        const meta = [location.vintage, wine.volume_ml === 1500 ? '1,5 L' : '', quantity, boxes, location.note].filter(Boolean).join(' · ');
        entries.push({id: wine.id, name, meta, bottles: Number(location.quantity ?? 0)});
      }
    }
    const entries = cells.flatMap(cell => cell.entries);
    const bottles = entries.reduce((sum, entry) => sum + entry.bottles, 0);
    const refs = new Set(entries.map(entry => entry.id)).size;
    return {title, columns, cells, cold, bottles, refs};
  }

  function mapWineList(entries) {
    return `<ul class="map-wines">${entries.map(entry => `<li>
      <button type="button" data-action="details" data-id="${esc(entry.id)}">
        <strong>${esc(entry.name)}</strong>${entry.meta ? `<small>${esc(entry.meta)}</small>` : ''}
      </button></li>`).join('')}</ul>`;
  }

  function mapCellCount(entries, cold) {
    if (!entries.length) return 'Por confirmar';
    const bottles = entries.reduce((sum, entry) => sum + entry.bottles, 0);
    return cold ? listCount(bottles, 'garrafa', 'garrafas') : listCount(entries.length, 'registo', 'registos');
  }

  function renderMapPanel(map) {
    const {title, columns, cells, cold, bottles, refs} = map;
    const info = [listCount(refs, 'vinho no mapa', 'vinhos no mapa'), cold ? listCount(bottles, 'garrafa registada', 'garrafas registadas') : ''].filter(Boolean).join(' · ');
    const cols = cold ? '' : `<div class="map-columns" aria-hidden="true">${'ABCD'.slice(0, columns).split('').map(letter => `<span>${letter}</span>`).join('')}</div>`;
    return `<div class="map-board" style="--map-columns:${columns}">
      <div class="map-board-head"><div><h2 id="map-title">${esc(title)}</h2><p>${esc(info)}</p></div>
      <button type="button" class="btn map-image-button" data-action="map-image">${icon('file-text')} Ver imagem</button></div>
      <div class="map-board-body">${cols}<div class="map-grid">
      ${cells.map(({code, entries}) => `<article class="map-cell${entries.length ? '' : ' map-cell-unchecked'}">
        <button type="button" class="map-cell-open" data-action="map-position" data-position="${esc(code)}">
          <strong>${esc(code)}</strong><small>${mapCellCount(entries, cold)}</small>
        </button>${entries.length ? mapWineList(entries) : ''}</article>`).join('')}
      </div><p class="map-caption">${cold ? 'Quantidades registadas nas prateleiras das arcas.' : 'Vista de frente. Filas de cima para baixo e colunas da esquerda para a direita.'}
        <span class="map-touch-hint">Toca numa posição para ver os vinhos.</span></p></div>
    </div>`;
  }

  function renderMaps() {
    const zones = Object.keys(ESTANTES).concat(Object.keys(ARCAS));
    return `<section class="maps-view" aria-labelledby="section-title">
      <div class="map-areas" role="group" aria-label="Escolher mapa">
        ${zones.map(zone => `<button type="button" class="btn btn-outline" data-action="map-zone" data-zone="${zone}" aria-pressed="${zone === state.map}" aria-controls="map-panel">${icon(Object.hasOwn(ARCAS, zone) ? 'snowflake' : 'warehouse')} ${zone}${ARCAS[zone] ? ` · ${ARCAS[zone]}` : ''}</button>`).join('')}
      </div>
      <section id="map-panel" aria-labelledby="map-title">${renderMapPanel(buildMap(state.map))}</section>
    </section>`;
  }

  function openMapPosition(position) {
    const map = buildMap(state.map);
    const cell = map.cells.find(item => item.code === position);
    if (!cell) return;
    const wines = cell.entries.length ? mapWineList(cell.entries) : '<p class="helper-text">Nenhum vinho registado nesta posição.</p>';
    const add = roleAdmin() ? `<div class="modal-actions"><button type="button" class="btn btn-primary" data-action="map-add"
      data-zone="${esc(state.map)}" data-position="${esc(position)}">${icon('plus')} Adicionar vinho aqui</button></div>` : '';
    openModal(position, map.title, wines + add);
  }

  function drawMapImage(map) {
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    if (!ctx) throw Error('A imagem não está disponível neste navegador.');
    const root = getComputedStyle(document.documentElement);
    const color = name => root.getPropertyValue(`--${name}`).trim();
    const margin = 44, gap = 18, inset = 22;
    const width = map.columns === 4 ? 1760 : 1320;
    const cardWidth = (width - 2 * margin - (map.columns - 1) * gap) / map.columns;
    const fonts = {name: '700 22px "DM Sans", sans-serif', meta: '400 20px "DM Sans", sans-serif'};
    function wrap(text, font) {
      ctx.font = font;
      const lines = [];
      let line = '';
      for (const word of text.split(/\s+/).filter(Boolean)) {
        const candidate = line ? `${line} ${word}` : word;
        if (line && ctx.measureText(candidate).width > cardWidth - 2 * inset) {
          lines.push(line);
          line = word;
        } else line = candidate;
      }
      if (line) lines.push(line);
      return lines;
    }
    const rows = [];
    for (let i = 0; i < map.cells.length; i += map.columns) {
      const cells = map.cells.slice(i, i + map.columns).map(cell => ({...cell, lines: cell.entries.map(entry => ({
        name: wrap(entry.name, fonts.name), meta: wrap(entry.meta, fonts.meta)
      }))}));
      const height = Math.max(...cells.map(cell => 76 + cell.lines.reduce((h, entry) => h + 27 * entry.name.length + 24 * entry.meta.length + 14, 0)));
      rows.push({cells, height});
    }
    const start = map.cold ? 154 : 188;
    canvas.width = width;
    canvas.height = start + rows.reduce((y, row) => y + row.height + gap, 0) + 52;
    ctx.textBaseline = 'top';
    function rectangle(x, y, w, h, fill) { ctx.fillStyle = fill; ctx.fillRect(x, y, w, h); }
    function line(text, x, y, font, fill, maxWidth) {
      ctx.font = font;
      ctx.fillStyle = fill;
      ctx.fillText(text, x, y, maxWidth ?? width - x - margin);
    }
    rectangle(0, 0, width, canvas.height, color('paper'));
    rectangle(0, 0, width, 134, color('dark'));
    line('SILAS VINO', margin, 25, fonts.meta, color('light'));
    line(map.title, margin, 56, '400 54px "DM Serif Text", Georgia, serif', color('light'));
    if (!map.cold) {
      for (let col = 0; col < map.columns; col++) {
        line('ABCD'[col], margin + col * (cardWidth + gap) + inset, 149, '700 24px "DM Sans", sans-serif', color('wine'));
      }
    }
    let y = start;
    for (const row of rows) {
      row.cells.forEach((cell, col) => {
        const x = margin + col * (cardWidth + gap);
        rectangle(x, y, cardWidth, row.height, color('white'));
        rectangle(x, y, cardWidth, 52, color('accent-bg'));
        line(cell.code, x + inset, y + 13, '400 26px "DM Serif Text", Georgia, serif', color('wine-dark'));
        const label = mapCellCount(cell.entries, map.cold);
        ctx.font = fonts.meta;
        line(label, x + cardWidth - inset - ctx.measureText(label).width, y + 16, fonts.meta, color('muted'));
        let textY = y + 63;
        for (const entry of cell.lines) {
          for (const value of entry.name) { line(value, x + inset, textY, fonts.name, color('ink'), cardWidth - 2 * inset); textY += 27; }
          for (const value of entry.meta) { line(value, x + inset, textY, fonts.meta, color('muted'), cardWidth - 2 * inset); textY += 24; }
          textY += 14;
        }
      });
      y += row.height + gap;
    }
    line('Quantidades do levantamento · Inventário Silas Vino', margin, y + 2, fonts.meta, color('muted'));
    return canvas.toDataURL('image/png');
  }

  async function openMapImage(button) {
    if (button.hasAttribute('aria-busy')) return;
    const zone = state.map, user = state.user;
    button.setAttribute('aria-busy', 'true');
    try {
      if (document.fonts) await Promise.all(['700 22px "DM Sans"', '400 54px "DM Serif Text"'].map(font => document.fonts.load(font)));
      if (!button.isConnected || state.view !== 'mapas' || state.map !== zone || state.user !== user) return;
      const map = buildMap(zone);
      const data = drawMapImage(map);
      openModal(map.title, '', `<div class="map-image-preview">
        <a class="btn btn-primary" id="map-image-download" download="Silas-Vino-${norm(zone).replaceAll(' ', '-')}.png">${icon('download')} Descarregar PNG</a>
        <img id="map-image-preview" alt="${esc(`Imagem do mapa · ${map.title}`)}">
      </div>`, true);
      $('#map-image-preview').src = data;
      $('#map-image-download').href = data;
    } catch (error) {
      toast(errorMessage(error), 'error');
    } finally {
      button.removeAttribute('aria-busy');
    }
  }

  function filteredMovements() {
    const types = HISTORY_TYPES[state.view];
    const query = norm(state.movementSearch.trim());
    const movements = state.view === 'vendas' ? state.sales : state.view === 'reposicoes' ? state.refillHistory : state.movements;
    return movements.filter(movement => {
      if (!types.includes(movement.movement_type)) return false;
      if (state.movementType !== 'all' && movement.movement_type !== state.movementType) return false;
      return norm([getWine(movement.wine_id)?.name, movement.actor_name, movement.note, ACTIONS[movement.movement_type]].join(' ')).includes(query);
    });
  }

  function movementRow(m) {
    const name = esc(getWine(m.wine_id)?.name || m.wine_id);
    const action = esc(ACTIONS[m.movement_type] || m.movement_type);
    return `<li><details class="history-row"><summary>
      <span class="history-info"><span class="wine-name history-name">${name}</span><span class="wine-meta"><span class="history-operation">${action}</span><span class="history-time">${esc(fmtTime(m.created_at))}</span></span></span>
      <span class="history-quantity">${m.quantity} <span>un.</span></span>
    </summary><div class="history-details">
      ${m.actor_name ? `<p><b>Registado por</b> ${esc(m.actor_name)}</p>` : ''}
      ${m.note ? `<p><b>Nota</b> ${esc(m.note)}</p>` : ''}
      ${m.location ? `<p><b>Localização</b> ${esc(movementLocation(m))}</p>` : ''}
      ${!m.actor_name && !m.note && !m.location ? '<p>Sem detalhes adicionais.</p>' : ''}
    </div></details></li>`;
  }

  function renderEquipa(){if(!roleAdmin())return renderListView();
    return `
      <div class="panel"><div class="panel-head"><div><h2>Colaboradores</h2><p>${state.profiles.length||1} contas visíveis</p></div></div><div class="panel-body" style="padding-top:5px">${state.profiles.map(p=>`<div class="team-row"><span class="avatar">${esc((p.display_name||'SV').slice(0,2).toUpperCase())}</span><div class="team-info"><strong>${esc(p.display_name)}</strong><small>${p.approved?'Acesso autorizado':'Aguarda aprovação'} ${p.id===state.profile.id?'· Esta conta':''}</small></div><span class="mini-pill ${p.approved?'ok':'warning'}">${p.approved?'Ativo':'Pendente'}</span><div class="team-row-actions">${p.id===state.profile.id?'<span class="muted" style="font-size:11px">Administrador atual</span>':`<select aria-label="Papel do colaborador" id="role-${esc(p.id)}">${Object.entries(ROLE_LABELS).map(([role, label]) => `<option value="${role}" ${p.role === role ? 'selected' : ''}>${label}</option>`).join('')}</select><button class="btn btn-small ${p.approved?'btn-outline':'btn-primary'}" data-action="user-update" data-id="${esc(p.id)}" data-approved="${p.approved?'false':'true'}">${p.approved?'Suspender':'Aprovar'}</button><button class="btn btn-small btn-outline" data-action="user-role" data-id="${esc(p.id)}">Guardar papel</button>`}</div></div>`).join('')}</div></div>
      <div class="settings-block"><h3>Cópias de segurança</h3><p>Exporta um ficheiro com a carta, as quantidades e os movimentos disponíveis para esta conta. Guarda o ficheiro num local seguro.</p><div class="setting-buttons"><button class="btn btn-outline" data-action="backup">${icon('download')} Exportar cópia JSON</button><button class="btn btn-outline" data-action="export">${icon('file-text')} Inventário CSV</button></div></div>`;
  }
  function render() {
    if (!state.ready) return;
    const expandedFilters = $('#filters-toggle')?.getAttribute('aria-expanded') === 'true';
    const stock = summarizeStock();
    const search = $('#search-input');
    const history = isHistoryView();
    const prompt = state.view === 'vendas' ? 'Pesquisar vendas por vinho ou colaborador' : history ? 'Pesquisar movimentos' : state.view === 'alertas' ? 'Pesquisar vinho ou colaborador' : 'Pesquisar vinho ou prateleira';
    $('#section-title').textContent = VIEW_TITLES[state.view];
    $('#main-search').classList.toggle('hidden', state.view === 'equipa' || state.view === 'mapas');
    search.placeholder = prompt + '…';
    search.setAttribute('aria-label', prompt);
    search.value = history ? state.movementSearch : state.search;

    const views = {painel: () => renderDashboard(stock), alertas: () => renderAlerts(stock), equipa: renderEquipa, mapas: renderMaps};
    $('#main').innerHTML = (views[state.view] || renderListView)();
    if (expandedFilters && $('#filters-toggle')) setFiltersOpen(true);
    updateResults();

    const pendingCount = state.refillRequests.length;
    const badge = pendingCount > 99 ? '99+' : formatCount(pendingCount);
    for (const count of $$('#sidebar-alert-count, #bell-refill-count')) {
      count.textContent = badge;
      count.hidden = pendingCount === 0;
    }
    $('#alert-bell').setAttribute('aria-label', pendingCount
      ? `Notificações · ${listCount(pendingCount, 'reposição pendente', 'reposições pendentes')}` : 'Notificações');
    $('#export-history').classList.toggle('hidden', !history);
    $('#export-history-label').textContent = state.view === 'vendas' ? 'Exportar vendas' : 'Exportar histórico';
    $$('#primary-nav [data-view], #mobile-nav [data-view], #alert-bell, .options-popover [data-view]').forEach(button => {
      const current = button.dataset.view === state.view
        || (button.closest('#mobile-nav') && button.dataset.view === 'movimentos' && history && state.view !== 'vendas');
      if (current) button.setAttribute('aria-current', 'page');
      else button.removeAttribute('aria-current');
    });
  }

  function setFiltersOpen(open) {
    const button = $('#filters-toggle');
    if (!button) return;
    button.setAttribute('aria-expanded', String(open));
    $('#filter-panel').dataset.open = String(open);
  }

  function navTo(view, availability, area = 'all') {
    if (!state.ready || !Object.hasOwn(VIEW_TITLES, view)) return;
    if (view === 'equipa' && !roleAdmin()) return;
    $('#options-menu').open = false;
    if (state.modal) closeModal();
    if (view !== state.view || availability) {
      $('#main').focus({preventScroll: true});
      setFiltersOpen(false);
      if (view === 'alertas' || state.view === 'alertas') state.search = '';
      if (view === 'reposicoes') state.movementSearch = '';
      if (view === 'mapas' && Object.hasOwn(ARCAS, state.area)) state.map = state.area;
      state.view = view;
      state.menu = null;
      state.area = view === 'inventario' ? area : 'all';
      state.movementType = 'all';
      if (availability && STOCK_FILTERS.some(([option]) => option === availability)) {
        Object.assign(state, {category:'all', region:'all', year:'all', search:'', availability});
      }
      state.page = 1;
      render();
    }
    window.scrollTo({top: 0, behavior: 'instant'});
  }

  // Modais de operação e administração.
  function openModal(title, subtitle, body, wide=false) {
    const root = $('#modal-root');
    const opener = state.modal?.opener || document.activeElement;
    root.classList.remove('hidden');
    root.setAttribute('aria-hidden', 'false');
    root.innerHTML = `<div class="modal ${wide ? 'large' : ''}" role="dialog" aria-modal="true" aria-labelledby="modal-title" tabindex="-1">
      <div class="modal-header"><div><h2 id="modal-title">${esc(title)}</h2>${subtitle ? `<small>${esc(subtitle)}</small>` : ''}</div>
      <button class="modal-close" type="button" data-close-modal aria-label="Fechar">${icon('x')}</button></div>
      <div class="modal-body">${body}</div>
    </div>`;
    state.modal = {opener};
    $('#shell').inert = true;
    $('.modal', root).focus({preventScroll: true});
  }

  function closeModal() {
    if (!state.modal) return;
    const {opener} = state.modal;
    const root = $('#modal-root');
    root.classList.add('hidden');
    root.setAttribute('aria-hidden', 'true');
    root.innerHTML = '';
    $('#shell').inert = false;
    state.modal = null;
    (opener?.isConnected ? opener : $('#main')).focus({preventScroll: true});
  }

  function stockBoxes(w, locations=['fridge', 'storage']) {
    const boxes = locations.map(location => {
      const label = STOCK_LOCATION_LABELS[location];
      const quantity = w[location + '_verified_at'] ? w[location + '_qty'] : 'Por conferir';
      return `<div class="stock-box"><span>${label}</span><strong>${quantity}</strong></div>`;
    });
    return `<div class="modal-stock-split">${boxes.join('')}</div>`;
  }

  function openWinePicker(action) {
    if (readOnly()) return;
    const receiving = action === 'receive';
    if (receiving && !roleAdmin()) return;
    const wines = activeWines();
    if (!receiving) wines.sort((a, b) => Number(stockState(b).type === 'available') - Number(stockState(a).type === 'available'));
    const title = receiving ? 'Dar entrada' : 'Registar venda';
    if (!wines.length) {
      openModal(title, '', `<p class="modal-summary">Ainda não há vinhos ativos no catálogo.</p>
        <div class="modal-actions"><button class="btn btn-primary" type="button" data-view="inventario">Ver inventário</button></div>`);
      return;
    }
    openModal(title, '', `<label class="field">Escolher vinho<input id="wine-picker-search" type="search" placeholder="Pesquisar vinho, região ou localização…" autocomplete="off"></label>
      <p class="helper-text" id="wine-picker-count" role="status"></p>
      <div id="wine-picker-results" class="wine-picker-results"></div>
      <button id="wine-picker-more" class="btn btn-outline wine-picker-more" type="button" hidden>Mostrar mais vinhos</button>`);
    const field = $('#wine-picker-search');
    const results = $('#wine-picker-results');
    const more = $('#wine-picker-more');
    const pageSize = 12;
    let limit = pageSize;
    const update = () => {
      const query = norm(field.value.trim());
      const matches = wines.filter(wine => wineMatches(wine, query));
      $('#wine-picker-count').textContent = listCount(matches.length, 'vinho', 'vinhos');
      more.hidden = limit >= matches.length;
      results.innerHTML = matches.slice(0, limit).map(wine => {
        const saleStatus = receiving ? '' : stockState(wine).label;
        const description = [saleStatus, shortRegion(wine), shelfCodes(wine)].filter(Boolean).join(' · ');
        return `<button type="button" data-action="${action}" data-id="${esc(wine.id)}">
          <span><strong>${esc(wine.name)}</strong><small>${esc(description)}</small></span>${icon('arrow-right')}
        </button>`;
      }).join('') || '<p class="empty-list">Sem resultados.</p>';
    };
    field.addEventListener('input', () => { limit = pageSize; update(); });
    more.addEventListener('click', () => {
      const next = limit;
      limit += pageSize;
      update();
      $$('button', results)[next]?.focus();
    });
    update();
    field.focus();
  }

  function openMove(w, action='sale') {
    if (readOnly()) return;
    if (!w || !Object.hasOwn(ACTIONS, action)) return;
    if (action === 'receive' && !roleAdmin()) {
      toast('Só os administradores podem registar novas entradas.', 'warning');
      return;
    }
    if (action === 'refill') {
      const requests = state.refillRequests.filter(request => request.wine_id === w.id);
      if (requests.length) return openModal('Reposições pendentes', w.name, refillList(requests));
    }

    const isCount = action === 'count';
    const isLoss = action === 'loss';
    const isSale = action === 'sale';
    const isReceive = action === 'receive';
    const hasLocation = isCount || isLoss;
    const countStorage = isCount && w.fridge_verified_at && !w.storage_verified_at;
    const preferredLocation = countStorage ? 'storage' : 'fridge';
    const verifiedQuantity = location => w[location + '_verified_at'] ? w[location + '_qty'] : 0;
    const choices = isReceive ? receiptLocationFields() : isSale ? `<label class="field full">Origem<select name="location" id="move-location">
      <option value="fridge">Automática · arcas primeiro</option><option value="storage">Só Garrafeira</option>
    </select></label>` : hasLocation ? `<label class="field full">${isCount ? 'Contagem' : isLoss ? 'Origem' : 'Destino'}<select name="location" id="move-location">
      <option value="fridge">${STOCK_LOCATION_LABELS.fridge}</option><option value="storage" ${preferredLocation === 'storage' ? 'selected' : ''}>${STOCK_LOCATION_LABELS.storage}</option>
    </select></label>` : '';
    const quantity = isCount
      ? `<label class="field full">Garrafas contadas<input id="move-count" name="count" type="number" inputmode="numeric" min="0" max="100000" step="1" required value="${verifiedQuantity(preferredLocation)}"></label>`
      : `<label class="field full">${isSale ? 'Garrafas a vender' : 'Garrafas'}<input id="move-amount" name="amount" type="number" inputmode="numeric" min="1" max="10000" step="1" required value="1"></label>`;
    const note = isLoss
      ? '<label class="field full">Motivo da quebra<textarea name="note" maxlength="500" minlength="3" required></textarea></label>'
      : '<details class="form-disclosure full"><summary>Adicionar nota</summary><label class="field"><span class="sr-only">Nota</span><textarea name="note" maxlength="500"></textarea></label></details>';
    const confirm = isSale ? 'Confirmar venda' : isCount ? 'Guardar contagem' : 'Confirmar';
    const mappedShelves = isSale ? '' : shelfCodes(w, location => action !== 'refill' || !isFridgeShelf(location));
    openModal(ACTIONS[action], w.name, `<div id="move-stock">${stockBoxes(w)}</div>
      ${mappedShelves ? `<p class="wine-shelf">${esc(mappedShelves)}</p>` : ''}
      <form id="movement-form" class="movement-form" data-wine="${esc(w.id)}" data-kind="${esc(action)}">
        <div class="form-grid">${choices}${quantity}${isSale ? '<div id="sale-stock-plan" class="full" aria-live="polite"></div>' : ''}${note}</div>
        <div class="modal-actions"><button class="btn btn-outline" type="button" data-close-modal>Cancelar</button><button class="btn btn-primary" type="submit" id="move-submit">${confirm}</button></div>
      </form>`);
    if (isReceive) bindReceiptLocation($('#movement-form'));
    if (isSale) {
      $('#move-amount').addEventListener('input', updateSalePlan);
      $('#move-location').addEventListener('change', updateSalePlan);
      updateSalePlan();
      $('#move-amount').focus();
    }
    if (isCount) $('#move-location').addEventListener('change', e => {
      $('#move-count').value = verifiedQuantity(e.target.value);
    });
  }

  function planSale(wine, amount, source) {
    const stock = stockAmounts(wine);
    const fridge = source === 'storage' ? 0 : Math.min(amount, stock.fridge ?? 0);
    const storage = amount - fridge;
    return {fridge, storage, enough: storage <= (stock.storage ?? 0)};
  }

  function updateSalePlan() {
    const form = $('#movement-form[data-kind="sale"]');
    if (!form) return;
    const wine = getWine(form.dataset.wine);
    const amount = form.elements.amount.valueAsNumber;
    const valid = Number.isSafeInteger(amount) && amount >= 1 && amount <= 10000;
    const plan = valid && wine && !wine.archived ? planSale(wine, amount, form.elements.location.value) : null;
    $('#move-submit').disabled = state.busy || !plan?.enough;
    if (wine) $('#move-stock').innerHTML = stockBoxes(wine);
    const preview = $('#sale-stock-plan');
    if (!plan) { preview.textContent = ''; return; }
    if (!plan.enough) {
      preview.innerHTML = '<p class="refill-warning">Stock confirmado insuficiente para esta quantidade.</p>';
      return;
    }
    const sourcing = location => listCount(plan[location], 'garrafa', 'garrafas');
    const arcas = [...new Set(liveShelfLocations(wine)
      .filter(location => isFridgeShelf(location) && location.quantity > 0).map(shelfLabel))].join(' · ')
      || 'Prateleira por identificar';
    const garrafeira = shelfCodes(wine, location => !isFridgeShelf(location)) || 'Prateleira por identificar';
    preview.innerHTML = `${plan.fridge ? `<p><strong>Arcas · ${sourcing('fridge')}</strong><br>${esc(arcas)}</p>` : ''}
      ${plan.storage ? `<p class="${plan.fridge ? 'refill-warning' : 'helper-text'}"><strong>Buscar ${sourcing('storage')} na Garrafeira</strong><br>${esc(garrafeira)}</p>` : ''}
      ${plan.fridge ? `<p class="helper-text">Reposição nas arcas · ${sourcing('fridge')}</p>` : ''}`;
  }

  function openDetails(w) {
    if (!w) return;
    const {type} = stockState(w);
    const id = esc(w.id);
    const button = (action, label, primary=false) => `<button class="btn ${primary ? 'btn-primary' : 'btn-outline'}" type="button" data-action="${action}" data-id="${id}">${label}</button>`;
    const mainAction = type === 'available' ? button('sale', 'Vender', true)
      : type === 'storage' ? button('sale', 'Vender', true)
      : type === 'soldout' ? button('alternatives', 'Alternativas', true) : '';
    const refill = type !== 'storage' && w.storage_verified_at && w.fridge_verified_at && w.storage_qty > 0 ? button('refill', 'Repor') : '';
    const specs = [`${w.volume_ml || 750} ml`, wineYears(w).join(' / '), menuLabel(w)].filter(Boolean).join(' · ');
    const locations = liveShelfLocations(w).map((location, index) => ({...location, index}))
      .sort((left, right) => Number(isFridgeShelf(right)) - Number(isFridgeShelf(left)));
    const mappedShelves = locations.length ? `<section class="mapped-shelves">
      <h3 class="modal-subheading">Localizações</h3>
      <ul>${locations.map(location => {
        const pieces = [
          location.label, location.vintage, location.quantity != null ? listCount(location.quantity, 'garrafa', 'garrafas') : '',
          location.boxes ? listCount(location.boxes, 'caixa', 'caixas') : '', location.note
        ].filter(Boolean);
        const verified = isFridgeShelf(location) ? w.fridge_verified_at : w.storage_verified_at;
        const controls = !readOnly() && !w.archived && verified && location.quantity > 0
          ? `<div class="details-actions">${['move', 'remove'].map(action => {
            const label = action === 'move' ? 'Mover' : 'Retirar';
            return `<button type="button" class="btn btn-small btn-outline" data-action="shelf-${action}"
              data-id="${id}" data-shelf-index="${location.index}" data-revision="${esc(w.updated_at)}" aria-label="${label} de ${esc(shelfLabel(location))}">${label}</button>`;
          }).join('')}</div>` : '';
        return `<li><strong>${esc(shelfLabel(location))}</strong> <span>${esc(pieces.join(' · '))}</span>${controls}</li>`;
      }).join('')}</ul>
    </section>` : '';
    const extras = `${button('return', ACTIONS.return)}${button('loss', 'Registar quebra')}${roleAdmin() ? button('receive', 'Nova entrada') + button('edit', 'Editar vinho') : ''}`;
    openModal(w.name, [CATEGORIES[w.category], w.region].filter(Boolean).join(' · '), `
      <div class="wine-detail-line"><span class="details-price">${esc(euro(w.price_cents))}</span>${statusPill(w)}</div>
      ${stockBoxes(w)}
      ${mappedShelves}
      ${readOnly() ? '' : `<div class="details-actions">${mainAction}${refill}${button('count', 'Conferir', !mainAction)}</div>`}
      <details class="form-disclosure"><summary>Mais sobre o vinho</summary><p class="helper-text">${esc(specs)}</p>
      ${w.note ? `<p class="helper-text">${esc(w.note)}</p>` : ''}
      ${w.legacy_qty != null ? `<p class="helper-text">Levantamento antigo · ${w.legacy_qty} garrafa(s). O stock atual está no topo.</p>` : ''}</details>
      ${readOnly() ? '' : `<details class="form-disclosure"><summary>Outras operações</summary><div class="details-actions">${extras}</div></details>`}`);
  }
  function openAlternatives(w){const options=state.wines.filter(x=>x.menu&&!x.archived&&x.id!==w.id&&x.category===w.category&&x.fridge_verified_at&&x.fridge_qty>0).slice(0,6);
    openModal('Vinho indisponível',w.name,`<div class="batch-hint warning">${icon('alert-triangle')} <span>${esc(stockState(w).help)}</span></div><h3 class="modal-subheading">Alternativas da mesma categoria</h3>${options.length?options.map(x=>`<div class="alert-row"><span class="alert-indicator">${icon('wine')}</span><div class="alert-copy"><strong>${esc(x.name)}</strong><small>${esc(x.region)} · ${x.fridge_qty} nas arcas</small></div><strong style="white-space:nowrap;font-size:12px">${esc(euro(x.price_cents))}</strong><button class="btn btn-small btn-outline" data-action="details" data-id="${esc(x.id)}">Ver</button></div>`).join(''):'<p class="helper-text">Nenhuma alternativa da mesma categoria tem stock confirmado nas arcas.</p>'}`);
  }
  function receiptLocationFields() {
    return `<label class="field">Local
      <select name="receive_area" required>
        <option value="">Escolher</option><option value="storage">Garrafeira</option>
        ${Object.keys(ARCAS).map(arca => `<option value="${arca}">${arca}</option>`).join('')}
      </select>
    </label>
    <div data-receive-estante hidden>
      <label class="field">Estante<select name="receive_estante" disabled>
        <option value="">Escolher</option>
        ${Object.keys(ESTANTES).map(estante => `<option value="${estante}">${estante}</option>`).join('')}
      </select></label>
    </div>
    <label class="field">Prateleira<select name="receive_position" required disabled>
      <option value="">Escolher</option>
    </select></label>`;
  }

  function bindReceiptLocation(form, preset = null) {
    const {receive_area:area, receive_estante:estante, receive_position:position} = form.elements;
    const refresh = () => {
      const storage = area.value === 'storage';
      form.querySelector('[data-receive-estante]').hidden = !storage;
      estante.disabled = !storage;
      estante.required = storage;
      if (!storage) estante.value = '';
      const cold = Object.hasOwn(ARCAS, area.value);
      const columns = storage ? ESTANTES[estante.value] : 0;
      const options = cold
        ? Array.from({length:8}, (_, index) => `Prateleira ${index + 1}`)
        : Array.from({length:(columns ?? 0) * 5}, (_, index) =>
          `${'ABCD'[index % columns]}${1 + Math.floor(index / columns)}`);
      position.disabled = !options.length;
      position.innerHTML = '<option value="">Escolher</option>' +
        options.map(value => `<option value="${value}">${value}</option>`).join('');
    };
    area.addEventListener('change', refresh);
    estante.addEventListener('change', refresh);
    if (preset) {
      area.value = Object.hasOwn(ARCAS, preset.shelf) ? preset.shelf : 'storage';
      if (area.value === 'storage') estante.value = preset.shelf;
    }
    refresh();
    if (preset) position.value = preset.position;
  }

  function receiptDestination(fd) {
    const area = fd.get('receive_area');
    const p_zone = area === 'storage' ? fd.get('receive_estante') : area;
    const p_position = fd.get('receive_position');
    if (!p_zone || !p_position) throw new Error('Escolhe o local e a prateleira.');
    return {p_zone, p_position};
  }

  function openShelfChange(wine, index, removing) {
    if (!wine || wine.archived || readOnly()) return;
    const source = liveShelfLocations(wine)[index];
    if (!source || !(source.quantity > 0)) return;
    const count = listCount(source.quantity, 'garrafa registada', 'garrafas registadas');
    openModal(removing ? 'Retirar garrafas' : 'Mover garrafas', wine.name, `
      <form id="shelf-change" data-id="${esc(wine.id)}" data-index="${index}" data-revision="${esc(wine.updated_at)}" data-remove="${removing}">
        <p class="modal-summary"><strong>${esc(shelfLabel(source))}</strong> · ${count}</p>
        <div class="form-grid">
          <label class="field full">Garrafas a ${removing ? 'retirar' : 'mover'}
            <input name="amount" type="number" inputmode="numeric" min="1" max="${Math.min(10000, source.quantity)}" step="1" value="1" required>
          </label>
          ${removing ? '<label class="field full">Motivo da retirada<textarea name="note" maxlength="400" required></textarea></label>' : receiptLocationFields()}
        </div>
        <div class="modal-actions">
          <button type="button" class="btn btn-outline" data-close-modal>Cancelar</button>
          <button type="submit" class="btn btn-primary">${removing ? 'Confirmar retirada' : 'Guardar mudança'}</button>
        </div>
      </form>`);
    if (!removing) bindReceiptLocation($('#shelf-change'), source);
  }

  async function saveShelfChange(fd, form) {
    const removing = form.dataset.remove === 'true';
    const destination = removing ? null : receiptDestination(fd);
    const {error} = await sb.rpc('change_inventory_shelf', {
      p_wine_id:form.dataset.id, p_source_index:Number(form.dataset.index), p_expected_at:form.dataset.revision,
      p_amount:Number(fd.get('amount')), p_destination_shelf:destination?.p_zone ?? null,
      p_destination_position:destination?.p_position ?? null, p_note:removing ? String(fd.get('note')).trim() : null
    });
    if (error) throw error;
    await loadRemote({silent:true}).catch(() => updateChrome('offline'));
    toast(removing ? 'Garrafas retiradas do stock.' : 'Prateleira atualizada.');
  }

  function openEditor(w=null, preset=null){if(!roleAdmin()){toast('Apenas o administrador pode editar o catálogo.','warning');return;}
    const d=w||{id:'',name:'',category:'tinto',region:'',price_cents:null,menu:true,volume_ml:750,note:'',archived:false};
    openModal(w?'Editar vinho':'Adicionar vinho',w?`${CATEGORIES[w.category]} · ${w.region}`:'Nova referência no catálogo',`<form id="wine-editor" data-id="${esc(d.id)}"><div class="form-grid"><label class="field full">Nome / gama<input name="name" type="text" maxlength="180" value="${esc(d.name)}" required placeholder="Ex.: Quinta do Paral — Reserva"></label><label class="field">Categoria<select name="category">${Object.entries(CATEGORIES).map(([k,v])=>`<option value="${k}" ${d.category===k?'selected':''}>${esc(v)}</option>`).join('')}</select></label><label class="field">Região<input name="region" value="${esc(d.region)}" placeholder="Ex.: Douro"></label><label class="field">Preço (€)<input name="price" type="number" min="0" step="0.01" inputmode="decimal" value="${d.price_cents==null?'':(d.price_cents/100).toFixed(2)}" placeholder="Sem preço"></label><label class="field">Formato (ml)<input name="volume" type="number" min="1" step="1" value="${d.volume_ml||750}"></label><label class="field full">Observações<textarea name="note" maxlength="500" placeholder="Gama, características ou informação útil">${esc(d.note||'')}</textarea></label><label class="check-field full"><input name="menu" type="checkbox" ${d.menu?'checked':''}> Disponível na carta do restaurante</label>${w ? `<label class="check-field full"><input name="archived" type="checkbox" ${d.archived?'checked':''}> Arquivar referência (não apagar o histórico)</label>` : `
      ${receiptLocationFields()}<label class="field">Garrafas a adicionar<input type="number" name="receive_amount" min="1" max="10000" step="1" inputmode="numeric" required value="1"></label>`}</div><p class="helper-text">Confirma a gama, a colheita e o formato no levantamento antes de alterar uma referência.</p><div class="modal-actions"><button class="btn btn-outline" type="button" data-close-modal>Cancelar</button><button class="btn btn-primary" type="submit">Guardar vinho ${icon('check')}</button></div></form>`,true);
    if (!w) bindReceiptLocation($('#wine-editor'), preset);
  }
  async function doMovement(fd,form){
    if (readOnly()) throw new Error('Esta conta tem acesso de consulta.');
    const wineId=form.dataset.wine;const type=form.dataset.kind;const p_location=String(fd.get('location')||'fridge');
    const p_amount=type==='count'?1:Number(fd.get('amount'));const p_count=type==='count'?Number(fd.get('count')):null;
    const p_note=String(fd.get('note')||'').trim();
    if(!Number.isSafeInteger(p_amount)||p_amount<1||p_amount>10000)throw new Error('Quantidade inválida.');
    if(type==='count'&&(!Number.isSafeInteger(p_count)||p_count<0||p_count>100000))throw new Error('Contagem inválida.');
    if(type==='loss'&&p_note.length<3)throw new Error('Indica o motivo da quebra.');
    const wine = getWine(wineId);
    if (type === 'sale' && (!wine || wine.archived)) throw new Error('Vinho inexistente ou arquivado.');
    const sale = type === 'sale' ? planSale(wine, p_amount, p_location) : null;
    const args = {p_wine_id:wineId, p_amount, p_location, p_note};
    if (sale && !sale.enough) throw new Error('Stock confirmado insuficiente para esta quantidade.');
    const {error} = sale
      ? await sb.rpc('record_sale', {...args, p_expected_fridge:sale.fridge})
      : type === 'receive'
        ? await sb.rpc('receive_at_shelf', {p_wine_id:wineId, p_amount, p_note, ...receiptDestination(fd)})
        : await sb.rpc('record_movement', {...args, p_type:type, p_count});
    if (error) throw error;
    await loadRemote({silent:true}).catch(() => updateChrome('offline'));
    return sale;
  }
  function openRefillDecision(saleId) {
    if (readOnly() || state.busy) return;
    const request = state.refillRequests.find(item => item.id === saleId);
    if (!request) return;
    const wine = getWine(request.wine_id);
    const canRestock = !wine?.archived && wine?.storage_verified_at && wine.storage_qty >= request.quantity;
    openModal('Foi reposto?', wine?.name || request.wine_id, `<form id="refill-resolution" data-id="${esc(saleId)}">
      <p class="modal-summary">${listCount(request.quantity, 'garrafa a repor', 'garrafas a repor')} nas arcas.</p>
      ${canRestock ? '' : '<p class="refill-warning">A Garrafeira não tem stock confirmado suficiente para esta reposição.</p>'}
      <label class="field">Confirmação<select name="restocked" required>
        <option value="">Selecionar</option>
        <option value="yes" ${canRestock ? '' : 'disabled'}>Sim</option>
        <option value="no">Não</option>
      </select></label>
      <div id="refill-reason" hidden><label class="field">Por que não foi reposto?<textarea name="reason" maxlength="500"></textarea></label></div>
      <div class="modal-actions"><button class="btn btn-outline" type="button" data-close-modal>Cancelar</button>
        <button class="btn btn-primary" type="submit">Guardar</button></div>
    </form>`);
    const form = $('#refill-resolution');
    form.elements.restocked.addEventListener('change', () => {
      const failed = form.elements.restocked.value === 'no';
      $('#refill-reason').hidden = !failed;
      form.elements.reason.required = failed;
      if (failed) form.elements.reason.focus();
    });
  }

  async function resolveRefill(fd, form) {
    const restocked = fd.get('restocked') === 'yes';
    const reason = String(fd.get('reason') || '').trim();
    if (!restocked && !reason) throw new Error('Escreve o motivo da não reposição.');
    const {data, error} = await sb.rpc('resolve_refill', {
      p_sale_id:form.dataset.id, p_restocked:restocked, p_reason:restocked ? null : reason
    });
    if (error) throw error;
    state.refillRequests = state.refillRequests.filter(request => request.id !== form.dataset.id);
    await loadRemote({silent:true}).catch(() => updateChrome('offline'));
    toast(!data ? 'Esta reposição já foi fechada.' : restocked ? 'Reposição registada.' : 'Registado em Não repostos.');
  }
  async function saveWine(fd,form){
    const p_id=form.dataset.id||null,p_name=String(fd.get('name')||'').trim(),p_category=String(fd.get('category')),p_region=String(fd.get('region')||'').trim();
    const rawPrice=String(fd.get('price')||'').trim();const p_price_cents=rawPrice===''?null:Math.round(Number(rawPrice.replace(',','.'))*100);
    const p_menu=fd.has('menu'),p_volume_ml=Number(fd.get('volume')),p_note=String(fd.get('note')||''),p_archived=fd.has('archived');
    if(p_name.length<2)throw Error('Escreve o nome completo do vinho.');
    if(p_price_cents!=null&&(!Number.isSafeInteger(p_price_cents)||p_price_cents<0))throw Error('Preço inválido.');
    if(!Number.isSafeInteger(p_volume_ml)||p_volume_ml<=0)throw Error('Formato inválido.');
    const fields = {p_name, p_category, p_region, p_price_cents, p_menu, p_volume_ml, p_note};
    let result;
    if (p_id) {
      result = await sb.rpc('save_wine', {...fields, p_id, p_archived});
    } else {
      const p_amount = Number(fd.get('receive_amount'));
      if (!Number.isSafeInteger(p_amount) || p_amount < 1 || p_amount > 10000) throw new Error('Quantidade inválida.');
      result = await sb.rpc('add_wine_at_shelf', {...fields, p_amount, ...receiptDestination(fd)});
    }
    if (result.error) throw result.error;
    await loadRemote({silent:true}).catch(() => updateChrome('offline'));
  }
  async function updateUser(id,role,approved){
    const {error}=await sb.rpc('set_profile',{p_id:id,p_role:role,p_approved:approved});if(error)throw error;await loadRemote({silent:true});
  }
  function csvEscape(v){let s=String(v??'');if(/^[=+@\-\t\r]/.test(s))s="'"+s;return '"'+s.replace(/"/g,'""')+'"';}
  function download(filename,text,mime){const blob=new Blob([text],{type:mime});const url=URL.createObjectURL(blob);let a=document.createElement('a');a.href=url;a.download=filename;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1500);}
  function csv(rows){return '\ufeff'+rows.map(r=>r.map(csvEscape).join(';')).join('\r\n');}
  function exportStock(){
    const rows = [['Vinho','Categoria','Região','Carta','Formato (ml)','Preço (€)','Arcas (total conjunto)','Total das arcas conferido','Garrafeira','Garrafeira conferida','Prateleiras','Arca 1 (mapa)','Arca 2 (mapa)']];
    for (const wine of activeWines()) {
      const stock = stockAmounts(wine);
      const arcas = arcaAmounts(wine);
      const price = wine.price_cents == null ? '' : (wine.price_cents / 100).toFixed(2).replace('.', ',');
      rows.push([wine.name, CATEGORIES[wine.category], wine.region, menuLabel(wine), wine.volume_ml, price,
        stock.fridge, stock.fridge === null ? 'Não' : 'Sim', stock.storage, stock.storage === null ? 'Não' : 'Sim',
        shelfCodes(wine), arcas['Arca 1'], arcas['Arca 2']]);
    }
    download('silas-vino-stock-'+new Date().toISOString().slice(0,10)+'.csv',csv(rows),'text/csv;charset=utf-8');toast('Inventário exportado.');
  }
  function exportHistory(){const rows=[['Data','Vinho','Tipo','Quantidade','Localização','Total das arcas antes','Total das arcas depois','Garrafeira antes','Garrafeira depois','Colaborador','Nota']];
    const movements = state.view === 'vendas' ? state.sales : state.view === 'reposicoes' ? state.refillHistory : state.movements;
    movements.forEach(m=>rows.push([m.created_at,getWine(m.wine_id)?.name||m.wine_id,ACTIONS[m.movement_type]||m.movement_type,m.quantity,movementLocation(m),m.before_fridge_qty,m.after_fridge_qty,m.before_storage_qty,m.after_storage_qty,m.actor_name,m.note]));
    const salesOnly = state.view === 'vendas';
    download('silas-vino-' + (salesOnly ? 'vendas' : 'movimentos') + '-' + new Date().toISOString().slice(0,10) + '.csv', csv(rows), 'text/csv;charset=utf-8');
    toast(salesOnly ? 'Vendas exportadas.' : 'Histórico exportado.');
  }
  function exportBackup(){download('silas-vino-backup-'+new Date().toISOString().slice(0,10)+'.json',JSON.stringify({exported_at:new Date().toISOString(),wines:state.wines,movements:state.movements,profiles:state.profiles},null,2),'application/json');toast('Cópia exportada.');}
  function resetFilters() {
    Object.assign(state, {category:'all', region:'all', year:'all', availability:'all', menu:null, area:'all', page:1});
    render();
    const toggle = $('#filters-toggle');
    if (toggle.getClientRects().length) toggle.focus();
    else $('#category-filter').focus();
  }

  async function doAuth(e) {
    e.preventDefault();
    const button = $('#auth-submit');
    if (button.disabled) return;
    const username = $('#auth-username').value.trim().toLowerCase();
    const password = $('#auth-password').value;
    if (!sb) { showLoginError('O serviço de login está indisponível. Atualiza a página.'); return; }
    if (!/^[a-z0-9_]{1,32}$/.test(username)) {
      showLoginError('Introduz o teu nome de utilizador.');
      return;
    }
    $('#auth-error').classList.add('hidden');
    storeInTab = !$('#auth-remember').checked;
    button.disabled = true;
    button.textContent = 'A entrar…';
    try {
      const {data, error} = await sb.auth.signInWithPassword({email:`${username}@${accountDomain}`, password});
      if (error) throw error;
      $('#auth-password').value = '';
      await loadUser(data.user);
    } catch (error) {
      showLoginError(errorMessage(error));
    } finally {
      storeInTab = null;
      button.disabled = false;
      button.textContent = 'Entrar';
    }
  }

  function textInputUpdate(e) {
    if (e.target.id !== 'search-input') return;
    if (isHistoryView()) state.movementSearch = e.target.value;
    else state.search = e.target.value;
    const menuFilter = $('#menu-filter');
    if (menuFilter) menuFilter.value = selectedMenu();
    state.page = 1;
    updateResults();
  }
  async function handleClick(e){
    const menu = $('#options-menu');
    const el = e.target.closest('button');
    if (menu.open && !menu.contains(e.target)) menu.open = false;
    if (!el) return;
    if (menu.contains(el)) {
      menu.open = false;
      $('summary', menu).focus();
    }
    if(el.hasAttribute('data-close-modal')){closeModal();return;}
    if(el.dataset.view){navTo(el.dataset.view, el.dataset.availability, el.dataset.inventoryArea);return;}
    if (el.id === 'filters-toggle') { setFiltersOpen(el.getAttribute('aria-expanded') === 'false'); return; }
    if(el.id==='refresh-btn'){await refresh();return;}
    if(el.id==='signout'||el.id==='pending-signout'){await signout();return;}
    if(el.id==='pending-reload'){if(state.user)await loadUser(state.user);return;}
    let action=el.dataset.action;if(!action)return;
    if (action === 'confirm-refill') { openRefillDecision(el.dataset.id); return; }
    if (action === 'refill-tab') {
      state.refillTab = el.dataset.tab;
      $$('[data-action="refill-tab"]').forEach(button => button.setAttribute('aria-pressed', button === el));
      updateResults();
      return;
    }
    if (action === 'map-zone') {
      state.map = el.dataset.zone;
      $$('[data-action="map-zone"]').forEach(button => button.setAttribute('aria-pressed', button === el));
      $('#map-panel').innerHTML = renderMapPanel(buildMap(state.map));
      return;
    }
    if (action === 'map-position') { openMapPosition(el.dataset.position); return; }
    if (action === 'map-image') { await openMapImage(el); return; }
    if (action === 'map-add') { openEditor(null, {shelf:el.dataset.zone, position:el.dataset.position}); return; }
    if (action === 'inventory-area') {
      state.area = el.dataset.area;
      state.page = 1;
      $$('[data-action="inventory-area"]').forEach(button => button.setAttribute('aria-pressed', button === el));
      updateResults();
      return;
    }
    const w=getWine(el.dataset.id);
    if(['sale','refill','return','receive','count','loss'].includes(action)){openMove(w,action);return;}
    if(action==='details'){openDetails(w);return;}
    if (action === 'shelf-move' || action === 'shelf-remove') {
      if (w && String(w.updated_at ?? '') !== el.dataset.revision) {
        openDetails(w);
        toast('O stock mudou. Confirma a prateleira de origem.', 'warning');
      } else {
        openShelfChange(w, Number(el.dataset.shelfIndex), action === 'shelf-remove');
      }
      return;
    }
    if(action==='alternatives'){openAlternatives(w);return;}
    if(action==='edit'){openEditor(w);return;}
    if(action==='add'){openEditor();return;}
    if(action==='pick-wine'){openWinePicker(el.dataset.move);return;}
    if (action === 'more') {
      const next = state.page * state.pageSize;
      state.page++;
      updateResults();
      $$('#list-results tbody tr, #list-results li')[next]?.querySelector('button, summary')?.focus({preventScroll: true});
      return;
    }
    if(action==='clear-filters'){resetFilters();return;}
    if(action==='export'){exportStock();return;}
    if(action==='export-history'){exportHistory();return;}
    if(action==='backup'){exportBackup();return;}
    if(action==='user-update'||action==='user-role'){
      const p=state.profiles.find(x=>x.id===el.dataset.id);if(!p)return;
      const role=$('#role-'+CSS.escape(p.id))?.value||p.role;
      const approved=action==='user-update'?el.dataset.approved==='true':p.approved;
      if(!confirm(`${approved?'Autorizar':'Suspender'} ${p.display_name}? Papel: ${role}.`))return;
      el.disabled=true;try{await updateUser(p.id,role,approved);toast('Permissões atualizadas.');}catch(err){toast(errorMessage(err),'error');}finally{el.disabled=false;}return;
    }
  }
  async function handleSubmit(e) {
    const form = e.target;
    if (form.id === 'auth-form') { e.preventDefault(); await doAuth(e); return; }
    if (!['movement-form', 'wine-editor', 'refill-resolution', 'shelf-change'].includes(form.id)) return;
    e.preventDefault();
    if (state.busy) return;
    const fd = new FormData(form);
    const button = $('[type=submit]', form);
    const modal = state.modal;
    state.busy = true;
    button.disabled = true;
    try {
      if (form.id === 'movement-form') {
        const sale = await doMovement(fd, form);
        if (sale) toast(sale.fridge ? `Venda registada. A repor ${listCount(sale.fridge, 'garrafa', 'garrafas')} nas arcas.` : 'Venda registada na Garrafeira.');
        else toast(form.dataset.kind === 'count' ? 'Contagem guardada.' : 'Stock atualizado com sucesso.');
      } else if (form.id === 'refill-resolution') {
        await resolveRefill(fd, form);
      } else if (form.id === 'shelf-change') {
        await saveShelfChange(fd, form);
      } else {
        await saveWine(fd, form);
        toast(form.dataset.id ? 'Referência atualizada.' : 'Vinho adicionado ao stock e ao mapa.');
      }
      if (state.modal === modal) closeModal();
      render();
    } catch (error) {
      toast(errorMessage(error), 'error');
      if (form.dataset.kind === 'sale' || ['refill-resolution', 'shelf-change'].includes(form.id)) {
        await loadRemote({silent:true}).catch(() => updateChrome('offline'));
      }
    } finally {
      state.busy = false;
      if (button.isConnected) button.disabled = false;
      updateSalePlan();
    }
  }
  function bindEvents(){
    document.addEventListener('click',handleClick);
    document.addEventListener('submit',handleSubmit);
    document.addEventListener('input',textInputUpdate);
    document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') queueRefresh(); });
    document.addEventListener('change', e => {
      const filters = {
        'menu-filter':'menu', 'status-filter':'availability', 'category-filter':'category',
        'region-filter':'region', 'year-filter':'year', 'movement-filter':'movementType'
      };
      if (!Object.hasOwn(filters, e.target.id)) return;
      state[filters[e.target.id]] = e.target.value;
      state.page = 1;
      updateResults();
    });
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape') {
        if (state.modal) closeModal();
        else if ($('#options-menu').open) {
          $('#options-menu').open = false;
          $('#options-menu summary').focus();
        } else if ($('#filters-toggle')?.getAttribute('aria-expanded') === 'true') {
          setFiltersOpen(false);
          $('#filters-toggle').focus();
        }
      }
      if (e.key === '/' && state.ready && !state.modal && !e.ctrlKey && !e.metaKey && !['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement?.tagName)) {
        e.preventDefault();
        if (state.view === 'equipa') navTo('painel');
        if (state.view === 'mapas') navTo('inventario');
        $('#search-input').focus();
      }
    });
    $('#modal-root').addEventListener('mousedown',e=>{if(e.target.id==='modal-root'&&!state.busy)closeModal();});
    window.addEventListener('online',()=>state.ready&&refresh());
    window.addEventListener('offline',()=>state.ready&&updateChrome('offline'));
  }
  start();
})();
