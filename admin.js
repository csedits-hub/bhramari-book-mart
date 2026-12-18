
(function(){
  'use strict';
  const $=id=>document.getElementById(id), cloud=BBM.cloud, cats=BBM.CATEGORIES;
  let items=[], imageValue='', pendingFile=null;
  Object.entries(cats).forEach(([key,c])=>{const o=document.createElement('option');o.value=key;o.textContent=c.label;$('category').appendChild(o)});
  const setStatus=(msg,bad=false)=>{$('status').textContent=msg;$('status').style.color=bad?'#ffb4a0':'#a9e6b8'};
  const authStatus=(msg,bad=false)=>{$('ownerAuthStatus').textContent=msg;$('ownerAuthStatus').style.color=bad?'#ffb4a0':'#a9e6b8'};
  const esc=s=>String(s??'').replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
  async function reload(){items=await cloud.refresh();draw();}
  function draw(){
    $('bookCount').textContent=items.length;
    $('metricBooks').textContent=items.length;
    $('metricStock').textContent=items.filter(b=>b.stock).length;
    $('metricFeatured').textContent=items.filter(b=>b.best).length;
    const box=$('inventory');
    const query=($('inventorySearch')?.value||'').trim().toLocaleLowerCase();
    const visible=items.filter(b=>(String(b.title||'')+' '+String(b.author||'')+' '+String((cats[b.cat]||cats.novels).short||'')).toLocaleLowerCase().includes(query));
    if(!items.length){box.innerHTML='<div class="admin-empty"><div class="empty-icon">✦</div><strong>Your catalogue is empty.</strong>No books are currently available. Add a title using the form.</div>';return}
    if(!visible.length){box.innerHTML='<div class="admin-empty"><strong>No matching books</strong>Try another title, author or category.</div>';return}
    box.innerHTML=visible.map((b,i)=>'<article class="admin-book" style="animation-delay:'+Math.min(i*35,280)+'ms"><img class="admin-thumb" src="'+esc(b.image||((cats[b.cat]||cats.novels).image))+'" alt="Cover of '+esc(b.title)+'" loading="lazy"><div><h3>'+esc(b.title)+'</h3><p>'+esc(b.author)+' · '+esc((cats[b.cat]||cats.novels).short)+' · <span class="book-price">₹'+Number(b.price).toLocaleString('en-IN')+'</span></p><p>'+(b.mrp>b.price?'MRP ₹'+Number(b.mrp).toLocaleString('en-IN')+' · ':'')+esc(b.lang||'English')+(b.age?' · '+esc(b.age):'')+(b.activity?' · '+esc(b.activity):'')+'</p><span class="book-stock '+(b.stock?'':'out')+'">'+(b.stock?'In stock':'Out of stock')+(b.best?' · In Bestselling books':'')+'</span></div><div class="admin-book-actions"><button type="button" data-toggle-best="'+esc(b.id)+'" aria-label="'+(b.best?'Remove '+esc(b.title)+' from':'Add '+esc(b.title)+' to')+' Bestselling books">'+(b.best?'★ Bestseller ✓':'☆ Mark bestseller')+'</button><button type="button" data-edit="'+esc(b.id)+'" aria-label="Edit '+esc(b.title)+'">Edit</button><button class="delete" type="button" data-delete="'+esc(b.id)+'" aria-label="Delete '+esc(b.title)+'">Remove</button></div></article>').join('');
  }
  function clearForm(){
    $('bookForm').reset();$('bookId').value='';imageValue='';pendingFile=null;
    $('imagePreview').style.display='none';$('formTitle').textContent='Add a new book';
    $('saveBtn').textContent='Save book';$('inStock').checked=true;
    $('featured').checked=false;$('ageGroup').value='';$('activityType').value='';
    setStatus('');
  }
  function fill(b){
    $('bookId').value=b.id;$('title').value=b.title;$('author').value=b.author;
    $('category').value=b.cat;$('language').value=b.lang||'English';
    $('price').value=b.price;$('mrp').value=b.mrp||'';
    $('description').value=b.desc||'';$('ageGroup').value=b.age||'';
    $('activityType').value=b.activity||'';$('inStock').checked=!!b.stock;
    $('featured').checked=!!b.best;imageValue=b.image||'';pendingFile=null;
    if(imageValue){$('imagePreview').src=imageValue;$('imagePreview').style.display='block'}
    else $('imagePreview').style.display='none';
    $('formTitle').textContent='Edit book';$('saveBtn').textContent='Update book';
    window.scrollTo({top:0,behavior:'smooth'});
  }
  function resizeFile(file){
    return new Promise((resolve,reject)=>{
      if(!file)return resolve(null);
      if(!file.type.startsWith('image/'))return reject(Error('Choose an image file.'));
      const reader=new FileReader();
      reader.onerror=()=>reject(Error('Could not read this image.'));
      reader.onload=()=>{
        const img=new Image();
        img.onerror=()=>reject(Error('This image could not be opened.'));
        img.onload=()=>{
          const maxW=900,maxH=1200,scale=Math.min(1,maxW/img.width,maxH/img.height);
          const canvas=document.createElement('canvas');
          canvas.width=Math.round(img.width*scale);canvas.height=Math.round(img.height*scale);
          const ctx=canvas.getContext('2d');ctx.fillStyle='#f4efe6';
          ctx.fillRect(0,0,canvas.width,canvas.height);ctx.drawImage(img,0,0,canvas.width,canvas.height);
          canvas.toBlob(blob=>{
            if(!blob)return reject(Error('Could not process this image.'));
            resolve({blob,dataUrl:canvas.toDataURL('image/jpeg',.82)});
          },'image/jpeg',.82);
        };
        img.src=reader.result;
      };
      reader.readAsDataURL(file);
    });
  }
  $('coverImage').addEventListener('change',async e=>{
    const file=e.target.files[0];if(!file)return;
    try{
      const processed=await resizeFile(file);pendingFile=processed;
      $('imagePreview').src=processed.dataUrl;$('imagePreview').style.display='block';
      setStatus('Cover ready. It will upload securely when you save.');
    }catch(err){setStatus(err.message,true)}
  });
  $('bookForm').addEventListener('submit',async e=>{
    e.preventDefault();$('saveBtn').disabled=true;$('saveBtn').textContent='Saving…';
    try{
      const id=$('bookId').value||(cloud.configured?'book-'+crypto.randomUUID():'owner-'+Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,7));
      const previous=items.find(b=>b.id===id);
      const price=Number($('price').value),mrp=Number($('mrp').value||price);
      if(!Number.isFinite(price)||price<0||mrp<price)throw Error('Check the price. MRP must be equal to or higher than the selling price.');
      let image=imageValue;
      if(pendingFile){
        if(cloud.configured){
          const file=new File([pendingFile.blob],($('title').value.trim().replace(/[^a-z0-9]+/gi,'-').toLowerCase()||'book')+'.jpg',{type:'image/jpeg'});
          image=await cloud.uploadCover(file);
        }else image=pendingFile.dataUrl;
      }
      const b={...(previous||{}),id,cat:$('category').value,title:$('title').value.trim(),author:$('author').value.trim(),lang:$('language').value,age:$('ageGroup').value,activity:$('activityType').value.trim(),price,mrp,stock:$('inStock').checked,best:$('featured').checked,desc:$('description').value.trim(),image,ownerAdded:previous?!!previous.ownerAdded:true};
      if(!b.title||!b.author)throw Error('Book title and author are required.');
      await cloud.saveBook(b);await reload();clearForm();
      setStatus(cloud.configured?'Saved online. This book will appear for customers on every device.':'Saved in this browser preview. Built-in books can now be edited too. Configure online storage to publish changes across devices.');
    }catch(err){setStatus(err.message||'Could not save the book.',true)}
    finally{$('saveBtn').disabled=false;$('saveBtn').textContent=$('bookId').value?'Update book':'Save book';}
  });
  $('resetBtn').addEventListener('click',clearForm);
  async function loadUpiSettings(){
    const v=await cloud.loadPaymentSettings();
    $('ownerUpiId').value=v.upiId||window.BBM_PUBLIC_UPI_ID||'';
    if(!cloud.configured)$('upiSettingsStatus').textContent='Preview mode: saving here affects this browser only. For the live website, set BBM_PUBLIC_UPI_ID in cloud-config.js or configure Supabase for shared settings.';
  }
  loadUpiSettings().catch(err=>{console.warn(err);$('upiSettingsStatus').textContent='Could not load UPI settings.';});
  $('upiSettingsForm').addEventListener('submit',async e=>{
    e.preventDefault();const btn=$('saveUpiSettingsBtn');btn.disabled=true;btn.textContent='Saving…';
    try{
      const saved=await cloud.savePaymentSettings({upiId:$('ownerUpiId').value});
      $('ownerUpiId').value=saved.upiId;
      $('upiSettingsStatus').textContent=cloud.configured?'Owner UPI ID saved online.':'UPI ID saved in this browser preview only. To make it available to all customers on the live website, set BBM_PUBLIC_UPI_ID in cloud-config.js or configure Supabase.';
      $('upiSettingsStatus').style.color='#a9e6b8';
    }catch(err){
      $('upiSettingsStatus').textContent=err.message||'Could not save UPI settings.';
      $('upiSettingsStatus').style.color='#ffb4a0';
    }finally{btn.disabled=false;btn.textContent='Save UPI ID';}
  });
  $('inventorySearch').addEventListener('input',draw);
  $('inventory').addEventListener('click',async e=>{
    const toggle=e.target.closest('[data-toggle-best]'),edit=e.target.closest('[data-edit]'),del=e.target.closest('[data-delete]');
    if(toggle){
      const b=items.find(x=>x.id===toggle.dataset.toggleBest);
      if(b){
        toggle.disabled=true;
        try{await cloud.saveBook({...b,best:!b.best});await reload();setStatus(b.best?'Removed from the homepage Bestselling books section.':'Added to the homepage Bestselling books section.');}
        catch(err){setStatus(err.message||'Could not update bestseller status.',true)}
        finally{toggle.disabled=false}
      }
      return;
    }
    if(edit){
      const b=items.find(x=>x.id===edit.dataset.edit);
      if(b){fill(b);$('bookEditor').scrollIntoView({behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'start'});}
    }
    if(del){
      const b=items.find(x=>x.id===del.dataset.delete);
      if(b&&confirm('Remove “'+b.title+'” from the customer catalogue? This action affects the online catalogue when online mode is configured.')){
        try{await cloud.deleteBook(b.id);await reload();setStatus('Book removed from your catalogue.')}
        catch(err){setStatus(err.message,true)}
      }
    }
  });
  $('exportBtn').addEventListener('click',()=>{
    const blob=new Blob([JSON.stringify(items,null,2)],{type:'application/json'});
    const a=document.createElement('a');a.href=URL.createObjectURL(blob);
    a.download='bhramari-book-backup.json';a.click();
    setTimeout(()=>URL.revokeObjectURL(a.href),1000);
    setStatus('Inventory backup downloaded. Keep it somewhere safe.');
  });
  $('importFile').addEventListener('change',async e=>{
    const file=e.target.files[0];if(!file)return;
    try{
      const parsed=JSON.parse(await file.text());
      if(!Array.isArray(parsed))throw Error('Backup must contain a list of books.');
      const valid=parsed.every(b=>b&&b.id&&b.title&&b.author&&cats[b.cat]&&Number.isFinite(Number(b.price)));
      if(!valid)throw Error('The backup contains invalid book entries.');
      if(confirm('Import '+parsed.length+' books into the catalogue?')){
        await cloud.replaceBooks(parsed);await reload();setStatus('Inventory backup imported.');
      }
    }catch(err){setStatus(err.message||'Could not import backup.',true)}
    e.target.value='';
  });
  $('clearCustomBtn').addEventListener('click',async()=>{
    const ownerItems=items.filter(b=>b.ownerAdded);
    if(ownerItems.length&&confirm('Delete all books added through this dashboard? Built-in catalogue books will remain. This cannot be undone.')){
      try{
        for(const b of [...ownerItems])await cloud.deleteBook(b.id);
        await reload();clearForm();setStatus('Owner-added inventory cleared.');
      }catch(err){setStatus(err.message,true)}
    }
  });
  function workspace(on){
    $('ownerWorkspace').style.display=on?'grid':'none';
    $('ownerLogoutBtn').style.display=on&&cloud.configured?'inline-flex':'none';
    $('ownerLoginBtn').style.display=on?'none':'inline-flex';
    $('ownerEmail').disabled=on;$('ownerPassword').disabled=on;
  }
  let liveOrdersChannel=null;
  function subscribeToLiveOrders(){
    if(!cloud.configured||!cloud.client||liveOrdersChannel)return;
    liveOrdersChannel=cloud.client.channel('bbm-live-orders')
      .on('postgres_changes',{event:'*',schema:'public',table:'orders'},()=>{
        loadOrders().catch(err=>orderStatus('Live order refresh failed: '+(err.message||'Unknown error'),true));
      }).subscribe();
  }
  function unsubscribeFromLiveOrders(){
    if(liveOrdersChannel&&cloud.client){cloud.client.removeChannel(liveOrdersChannel);liveOrdersChannel=null;}
  }
  $('ownerLoginForm').addEventListener('submit',async e=>{
    e.preventDefault();$('ownerLoginBtn').disabled=true;authStatus('Signing in…');
    try{
      await cloud.signIn($('ownerEmail').value.trim(),$('ownerPassword').value);
      await reload();workspace(true);authStatus('Signed in. Your online inventory is ready.');
      await loadOrders();subscribeToLiveOrders();
    }catch(err){authStatus(err.message||'Sign in failed. Check your email and password.',true)}
    finally{$('ownerLoginBtn').disabled=false}
  });
  $('ownerLogoutBtn').addEventListener('click',async()=>{
    try{unsubscribeFromLiveOrders();await cloud.signOut();workspace(false);items=[];draw();authStatus('Signed out.')}
    catch(err){authStatus(err.message,true)}
  });
  
const orderStatus = (msg, bad = false) => {
  const el = $('ordersStatus');
  el.textContent = msg;
  el.style.color = bad ? '#ffb4a0' : '#a9e6b8';
};

async function loadOrders() {
  const list = $('ordersList');

  if (!cloud.configured) {
    list.innerHTML =
      '<div class="admin-empty"><strong>Online orders are not connected.</strong>' +
      'Configure Supabase to receive orders from customers on other devices.</div>';
    orderStatus('Online order confirmation is unavailable in preview mode.');
    return;
  }

  if (!cloud.user || !(await cloud.isAdmin())) {
    list.innerHTML = '';
    orderStatus('Sign in as the authorised owner to view orders.');
    return;
  }

  const { data, error } = await cloud.client
    .from('orders')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(100);

  if (error) {
    list.innerHTML = '';
    orderStatus('Could not load orders: ' + error.message, true);
    return;
  }

  if (!data || !data.length) {
    list.innerHTML =
      '<div class="admin-empty"><strong>No orders yet.</strong>' +
      'New customer orders will appear here after online setup.</div>';
    orderStatus('No customer orders found.');
    return;
  }

  list.innerHTML = data.map(o => {
    const lines = (Array.isArray(o.items) ? o.items : [])
      .map(i => esc(i.title || i.name || 'Book') +
        ' × ' + Number(i.qty || i.quantity || 0))
      .join(', ');

    const paid = String(o.payment_status || '').toLowerCase() === 'paid';
    const isCod = String(o.payment_method || '').toLowerCase()
      .includes('cash on delivery');
    const email = o.email ? esc(o.email) : 'No email provided';
    const dStatus = String(o.delivery_charge_status || 'pending').toLowerCase();

    const fee = Number(o.delivery_fee || 0);
    const total = Number(o.total || 0);
    const subtotal = Number(o.subtotal || 0);

    const oldOrder = dStatus === 'not_required';
    const approved = dStatus === 'approved' || oldOrder;

    let status = paid ? 'Paid' :
      dStatus === 'pending' ? 'Delivery charge pending' :
      dStatus === 'quoted' ? 'Awaiting customer approval' :
      dStatus === 'declined' ? 'Customer declined total' :
      dStatus === 'approved' ?
        (isCod ? 'Approved · COD due on delivery' : 'Approved · payment pending') :
      (isCod ? 'Cash on Delivery · cash not yet collected' : 'Payment pending verification');

    let quoteUI = '';

    if (!paid && !oldOrder && dStatus !== 'approved') {
      quoteUI =
        '<form data-delivery-quote="' + esc(o.id) + '" ' +
        'style="display:flex;gap:8px;flex-wrap:wrap;align-items:end;' +
        'margin-top:12px;padding:12px;border:1px solid rgba(216,173,112,.25);border-radius:12px">' +
          '<label style="display:grid;gap:5px;font-size:.82rem">' +
            'Delivery charge (₹)' +
            '<input type="number" min="0" max="100000" step="1" required ' +
            'value="' + (Number.isFinite(fee) ? fee : 0) + '" ' +
            'name="deliveryFee" style="max-width:180px;padding:10px;border-radius:8px;border:1px solid #aaa">' +
          '</label>' +
          '<button type="submit" style="padding:10px 14px">' +
            (dStatus === 'quoted' ? 'Update & resend quote' : 'Send final total for approval') +
          '</button>' +
        '</form>' +
        '<p style="font-size:.8rem;opacity:.8;margin-top:6px">' +
          'Book subtotal: ₹' + subtotal.toLocaleString('en-IN') +
          '. The customer must approve the final total before paying.' +
        '</p>';
    } else if (dStatus === 'quoted') {
      quoteUI =
        '<p>Delivery ₹' + fee.toLocaleString('en-IN') +
        ' · Proposed total ₹' + total.toLocaleString('en-IN') +
        ' · Awaiting customer approval.</p>';
    } else if (dStatus === 'approved') {
      quoteUI =
        '<p>Customer approved: subtotal ₹' + subtotal.toLocaleString('en-IN') +
        ' + delivery ₹' + fee.toLocaleString('en-IN') +
        ' = ₹' + total.toLocaleString('en-IN') + '.</p>';
    }

    const canConfirmPayment = paid || approved;

    const action = paid
      ? (o.receipt_email_sent
          ? '<span class="book-stock">Receipt email sent</span>'
          : '<button type="button" data-confirm-paid="' + esc(o.id) +
            '" data-payment-kind="retry">Retry receipt email</button>')
      : (canConfirmPayment
          ? (isCod
              ? '<button type="button" data-confirm-paid="' + esc(o.id) +
                '" data-payment-kind="cod">Mark cash collected &amp; email receipt</button>'
              : '<button type="button" data-confirm-paid="' + esc(o.id) +
                '" data-payment-kind="upi">Confirm UPI payment &amp; email receipt</button>')
          : '<span class="book-stock out">Payment actions locked until customer approval</span>');

    return '<article class="admin-book" style="grid-template-columns:minmax(0,1fr) auto">' +
      '<div>' +
        '<h3>' + esc(o.id) + ' · ' +
          (dStatus === 'pending'
            ? 'Subtotal ₹' + subtotal.toLocaleString('en-IN')
            : '₹' + total.toLocaleString('en-IN')) +
        '</h3>' +
        '<p>' + esc(o.customer_name) + ' · ' + esc(o.phone) + ' · ' + email + '</p>' +
        '<p>' + esc(lines) + '</p>' +
        '<p>Delivery address: ' + esc(o.address || '') + '</p>' +
        '<span class="book-stock ' + ((paid || dStatus === 'approved') ? '' : 'out') + '">' +
          status + ' · ' + esc(o.payment_method || 'UPI') +
          (o.upi_reference ? ' · Ref: ' + esc(o.upi_reference) : '') +
        '</span>' +
        quoteUI +
      '</div>' +
      '<div class="admin-book-actions">' + action + '</div>' +
    '</article>';
  }).join('');

  orderStatus('Showing ' + data.length +
    ' recent order(s). Set a delivery charge and wait for customer approval before verifying payment.');
}

$('ordersList').addEventListener('submit', async e => {
  const form = e.target.closest('[data-delivery-quote]');
  if (!form) return;

  e.preventDefault();

  const btn = form.querySelector('button[type="submit"]');
  const id = form.dataset.deliveryQuote;
  const fee = Number(new FormData(form).get('deliveryFee'));

  if (!Number.isFinite(fee) || fee < 0 || fee > 100000) {
    orderStatus('Enter a delivery charge from ₹0 to ₹100,000.', true);
    return;
  }

  btn.disabled = true;
  btn.textContent = 'Sending…';

  try {
    if (!cloud.configured || !cloud.user || !(await cloud.isAdmin())) {
      throw Error('Sign in as the authorised owner first.');
    }

    const { data, error } = await cloud.client.functions.invoke(
      'owner-set-delivery-charge',
      { body: { orderId: id, deliveryFee: fee } }
    );

    if (error) throw error;
    if (data && data.error) throw Error(data.error);

    orderStatus(
      data?.emailSent
        ? 'Delivery charge saved. Customer approval email sent.'
        : 'Delivery charge saved, but the email was not sent. Check email configuration.',
      !data?.emailSent
    );

    await loadOrders();
  } catch (err) {
    let message = err?.message || 'Unknown error';

    try {
      if (err?.context && typeof err.context.json === 'function') {
        const details = await err.context.json();
        if (details?.error) message = details.error;
        else if (details?.message) message = details.message;
      }
    } catch {}

    orderStatus('Could not set delivery charge: ' + message, true);
    btn.disabled = false;
    btn.textContent = 'Try again';
  }
});

$('refreshOrdersBtn').addEventListener('click', () =>
  loadOrders().catch(e => orderStatus(e.message, true))
);

$('ordersList').addEventListener('click', async e => {
  const btn = e.target.closest('[data-confirm-paid]');
  if (!btn) return;

  const id = btn.dataset.confirmPaid;
  const kind = btn.dataset.paymentKind || 'upi';

  let promptText =
    'Have you checked the shop bank/UPI account and verified that this exact payment was received? Only continue if yes.';

  if (kind === 'cod') {
    promptText = 'Have you physically collected the full cash amount for this order? Only continue if the cash is already collected.';
  }

  if (kind === 'retry') {
    promptText = 'Retry sending the receipt email for an order already marked paid?';
  }

  if (!confirm(promptText)) return;

  btn.disabled = true;
  btn.textContent = 'Processing…';

  try {
    if (!cloud.configured || !cloud.user || !(await cloud.isAdmin())) {
      throw Error('Sign in as the authorised owner first.');
    }

    const body = { orderId: id };
    if (kind === 'cod') body.cashCollected = true;
    if (kind === 'upi') body.paymentVerified = true;

    const { data, error } = await cloud.client.functions.invoke(
      'confirm-upi-payment',
      { body }
    );

    if (error) throw error;
    if (data && data.error) throw Error(data.error);

    orderStatus(
      data?.emailSent
        ? 'Order updated and receipt email sent.'
        : (data?.alreadyPaid
            ? 'Order is already paid. Receipt email has not been sent; check email configuration.'
            : 'Order updated, but receipt email was not sent. Check email configuration.'),
      !data?.emailSent
    );

    await loadOrders();
  } catch (err) {
    let message = err?.message || 'Unknown error';

    try {
      if (err?.context && typeof err.context.json === 'function') {
        const details = await err.context.json();
        if (details?.error) message = details.error;
        else if (details?.message) message = details.message;
      }
    } catch {}

    orderStatus('Could not update this order: ' + message, true);
    btn.disabled = false;
    btn.textContent = kind === 'cod'
      ? 'Mark cash collected & email receipt'
      : kind === 'retry'
        ? 'Retry receipt email'
        : 'Confirm UPI payment & email receipt';
  }
});

  async function start(){
    if(cloud.configured){
      $('ownerLoginPanel').style.display='block';
      $('ownerLoginHint').textContent='Sign in with the email and password created for the shop owner in Supabase Authentication.';
      $('storageModeLabel').textContent='Online database';
      $('storageModeNotice').innerHTML='<strong>Online mode:</strong> Products and cover photos are shared across customer devices. Keep your owner login private.';
      $('ownerLoginBtn').style.display='inline-flex';workspace(false);
      try{
        await cloud.session();
        if(cloud.user){
          if(await cloud.isAdmin()){
            await reload();workspace(true);authStatus('You are signed in as '+cloud.user.email);
            await loadOrders();subscribeToLiveOrders();
          }else{
            await cloud.signOut();workspace(false);
            authStatus('This account is not authorised as the shop owner.',true);
          }
        }
      }catch(err){authStatus('Could not connect to the online store: '+err.message,true)}
    }else{
      $('ownerLoginPanel').style.display='none';$('ownerLogoutBtn').style.display='none';workspace(true);
      $('storageModeLabel').textContent='Local test mode';
      $('storageModeNotice').innerHTML='<strong>Local testing only — no sign-in:</strong> You can test adding, editing, deleting and stock status without logging in. Changes are saved only in this browser and will NOT update the live website or other devices. Before publishing, configure Supabase so the owner dashboard is protected by email/password authentication.';
      try{await reload();authStatus('Test mode is open. Changes stay in this browser only.');await loadOrders()}
      catch(err){setStatus(err.message,true)}
    }
  }
  start().catch(err=>setStatus(err.message,true));
})();
