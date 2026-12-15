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
    box.innerHTML=visible.map((b,i)=>'<article class="admin-book" style="animation-delay:'+Math.min(i*35,280)+'ms"><img class="admin-thumb" src="'+esc(b.image||((cats[b.cat]||cats.novels).image))+'" alt="Cover of '+esc(b.title)+'" loading="lazy"><div><h3>'+esc(b.title)+'</h3><p>'+esc(b.author)+' · '+esc((cats[b.cat]||cats.novels).short)+' · <span class="book-price">₹'+Number(b.price).toLocaleString('en-IN')+'</span></p><p>'+(b.mrp> b.price?'MRP ₹'+Number(b.mrp).toLocaleString('en-IN')+' · ':'')+esc(b.lang||'English')+(b.age?' · '+esc(b.age):'')+(b.activity?' · '+esc(b.activity):'')+'</p><span class="book-stock '+(b.stock?'':'out')+'">'+(b.stock?'In stock':'Out of stock')+(b.best?' · In Bestselling books':'')+'</span></div><div class="admin-book-actions"><button type="button" data-toggle-best="'+esc(b.id)+'" aria-label="'+(b.best?'Remove '+esc(b.title)+' from':'Add '+esc(b.title)+' to')+' Bestselling books">'+(b.best?'★ Bestseller ✓':'☆ Mark bestseller')+'</button><button type="button" data-edit="'+esc(b.id)+'" aria-label="Edit '+esc(b.title)+'">Edit</button><button class="delete" type="button" data-delete="'+esc(b.id)+'" aria-label="Delete '+esc(b.title)+'">Remove</button></div></article>').join('');
  }
  function clearForm(){ $('bookForm').reset();$('bookId').value='';imageValue='';pendingFile=null;$('imagePreview').style.display='none';$('formTitle').textContent='Add a new book';$('saveBtn').textContent='Save book';$('inStock').checked=true;$('featured').checked=false;$('ageGroup').value='';$('activityType').value='';setStatus(''); }
  function fill(b){$('bookId').value=b.id;$('title').value=b.title;$('author').value=b.author;$('category').value=b.cat;$('language').value=b.lang||'English';$('price').value=b.price;$('mrp').value=b.mrp||'';$('description').value=b.desc||'';$('ageGroup').value=b.age||'';$('activityType').value=b.activity||'';$('inStock').checked=!!b.stock;$('featured').checked=!!b.best;imageValue=b.image||'';pendingFile=null;if(imageValue){$('imagePreview').src=imageValue;$('imagePreview').style.display='block'}else $('imagePreview').style.display='none';$('formTitle').textContent='Edit book';$('saveBtn').textContent='Update book';window.scrollTo({top:0,behavior:'smooth'});}
  function resizeFile(file){return new Promise((resolve,reject)=>{if(!file)return resolve(null);if(!file.type.startsWith('image/'))return reject(Error('Choose an image file.'));const reader=new FileReader();reader.onerror=()=>reject(Error('Could not read this image.'));reader.onload=()=>{const img=new Image();img.onerror=()=>reject(Error('This image could not be opened.'));img.onload=()=>{const maxW=900,maxH=1200,scale=Math.min(1,maxW/img.width,maxH/img.height);const canvas=document.createElement('canvas');canvas.width=Math.round(img.width*scale);canvas.height=Math.round(img.height*scale);const ctx=canvas.getContext('2d');ctx.fillStyle='#f4efe6';ctx.fillRect(0,0,canvas.width,canvas.height);ctx.drawImage(img,0,0,canvas.width,canvas.height);canvas.toBlob(blob=>{if(!blob)return reject(Error('Could not process this image.'));resolve({blob,dataUrl:canvas.toDataURL('image/jpeg',.82)})},'image/jpeg',.82)};img.src=reader.result};reader.readAsDataURL(file)})}
  $('coverImage').addEventListener('change',async e=>{const file=e.target.files[0];if(!file)return;try{const processed=await resizeFile(file);pendingFile=processed;$('imagePreview').src=processed.dataUrl;$('imagePreview').style.display='block';setStatus('Cover ready. It will upload securely when you save.')}catch(err){setStatus(err.message,true)}});
  $('bookForm').addEventListener('submit',async e=>{e.preventDefault();$('saveBtn').disabled=true;$('saveBtn').textContent='Saving…';try{
    const id=$('bookId').value||(cloud.configured?'book-'+crypto.randomUUID():'owner-'+Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,7));
    const previous=items.find(b=>b.id===id);const price=Number($('price').value),mrp=Number($('mrp').value||price);
    if(!Number.isFinite(price)||price<0||mrp<price)throw Error('Check the price. MRP must be equal to or higher than the selling price.');
    let image=imageValue;
    if(pendingFile){if(cloud.configured){const file=new File([pendingFile.blob],( $('title').value.trim().replace(/[^a-z0-9]+/gi,'-').toLowerCase()||'book')+'.jpg',{type:'image/jpeg'});image=await cloud.uploadCover(file)}else image=pendingFile.dataUrl;}
    const b={...(previous||{}),id,cat:$('category').value,title:$('title').value.trim(),author:$('author').value.trim(),lang:$('language').value,age:$('ageGroup').value,activity:$('activityType').value.trim(),price,mrp,stock:$('inStock').checked,best:$('featured').checked,desc:$('description').value.trim(),image,ownerAdded:previous?!!previous.ownerAdded:true};
    if(!b.title||!b.author)throw Error('Book title and author are required.');await cloud.saveBook(b);await reload();clearForm();setStatus(cloud.configured?'Saved online. This book will appear for customers on every device.':'Saved in this browser preview. Built-in books can now be edited too. Configure online storage to publish changes across devices.');
  }catch(err){setStatus(err.message||'Could not save the book.',true)}finally{$('saveBtn').disabled=false;$('saveBtn').textContent=$('bookId').value?'Update book':'Save book';}});
  $('resetBtn').addEventListener('click',clearForm);
  async function loadUpiSettings(){const v=await cloud.loadPaymentSettings();$('ownerUpiId').value=v.upiId||window.BBM_PUBLIC_UPI_ID||'';if(!cloud.configured){$('upiSettingsStatus').textContent='Preview mode: saving here affects this browser only. For the live website, set BBM_PUBLIC_UPI_ID in cloud-config.js or configure Supabase for shared settings.';}}
  loadUpiSettings().catch(err=>{console.warn(err);$('upiSettingsStatus').textContent='Could not load UPI settings.';});
  $('upiSettingsForm').addEventListener('submit',async e=>{e.preventDefault();const btn=$('saveUpiSettingsBtn');btn.disabled=true;btn.textContent='Saving…';try{const saved=await cloud.savePaymentSettings({upiId:$('ownerUpiId').value});$('ownerUpiId').value=saved.upiId;$('upiSettingsStatus').textContent=cloud.configured?'Owner UPI ID saved online.':'UPI ID saved in this browser preview only. To make it available to all customers on the live website, set BBM_PUBLIC_UPI_ID in cloud-config.js or configure Supabase.';$('upiSettingsStatus').style.color='#a9e6b8';}catch(err){$('upiSettingsStatus').textContent=err.message||'Could not save UPI ID.';$('upiSettingsStatus').style.color='#ffb4a0';}finally{btn.disabled=false;btn.textContent='Save UPI ID';}});
  async function loadShippingForm(){const v=await cloud.loadShippingSettings();$('deliveryCharge').value=v.flat;$('freeDeliveryThreshold').value=v.freeAbove;}
  loadShippingForm().catch(err=>{console.warn(err);$('shippingStatus').textContent='Could not load saved delivery settings; default values are shown.';});
  $('shippingSettingsForm').addEventListener('submit',async e=>{e.preventDefault();const btn=$('saveShippingBtn');btn.disabled=true;btn.textContent='Saving…';try{const flat=Number($('deliveryCharge').value),freeAbove=Number($('freeDeliveryThreshold').value);if(!Number.isFinite(flat)||flat<0||!Number.isFinite(freeAbove)||freeAbove<0)throw Error('Enter valid amounts of ₹0 or more.');const saved=await cloud.saveShippingSettings({flat,freeAbove});$('deliveryCharge').value=saved.flat;$('freeDeliveryThreshold').value=saved.freeAbove;$('shippingStatus').textContent=cloud.configured?'Delivery settings saved online. Customers on other devices will use these values.':'Delivery settings saved in this browser preview only.';$('shippingStatus').style.color='#a9e6b8';}catch(err){$('shippingStatus').textContent=err.message||'Could not save delivery settings.';$('shippingStatus').style.color='#ffb4a0';}finally{btn.disabled=false;btn.textContent='Save delivery settings';}});
  $('inventorySearch').addEventListener('input',draw);
  $('inventory').addEventListener('click',async e=>{const toggle=e.target.closest('[data-toggle-best]'),edit=e.target.closest('[data-edit]'),del=e.target.closest('[data-delete]');if(toggle){const b=items.find(x=>x.id===toggle.dataset.toggleBest);if(b){toggle.disabled=true;try{await cloud.saveBook({...b,best:!b.best});await reload();setStatus(b.best?'Removed from the homepage Bestselling books section.':'Added to the homepage Bestselling books section.');}catch(err){setStatus(err.message||'Could not update bestseller status.',true)}finally{toggle.disabled=false}}return;}if(edit){const b=items.find(x=>x.id===edit.dataset.edit);if(b){fill(b);$('bookEditor').scrollIntoView({behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'start'});}}if(del){const b=items.find(x=>x.id===del.dataset.delete);if(b&&confirm('Remove “'+b.title+'” from the customer catalogue? This action affects the online catalogue when online mode is configured.')){try{await cloud.deleteBook(b.id);await reload();setStatus('Book removed from your catalogue.')}catch(err){setStatus(err.message,true)}}}});
  $('exportBtn').addEventListener('click',()=>{const blob=new Blob([JSON.stringify(items,null,2)],{type:'application/json'});const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='bhramari-book-backup.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);setStatus('Inventory backup downloaded. Keep it somewhere safe.')});
  $('importFile').addEventListener('change',async e=>{const file=e.target.files[0];if(!file)return;try{const parsed=JSON.parse(await file.text());if(!Array.isArray(parsed))throw Error('Backup must contain a list of books.');const valid=parsed.every(b=>b&&b.id&&b.title&&b.author&&cats[b.cat]&&Number.isFinite(Number(b.price)));if(!valid)throw Error('The backup contains invalid book entries.');if(confirm('Import '+parsed.length+' books into the catalogue?')){await cloud.replaceBooks(parsed);await reload();setStatus('Inventory backup imported.')}}catch(err){setStatus(err.message||'Could not import backup.',true)}e.target.value=''});
  $('clearCustomBtn').addEventListener('click',async()=>{const ownerItems=items.filter(b=>b.ownerAdded);if(ownerItems.length&&confirm('Delete all books added through this dashboard? Built-in catalogue books will remain. This cannot be undone.')){try{for(const b of [...ownerItems])await cloud.deleteBook(b.id);await reload();clearForm();setStatus('Owner-added inventory cleared.')}catch(err){setStatus(err.message,true)}}});
  function workspace(on){$('ownerWorkspace').style.display=on?'grid':'none';$('ownerLogoutBtn').style.display=on&&cloud.configured?'inline-flex':'none';$('ownerLoginBtn').style.display=on?'none':'inline-flex';$('ownerEmail').disabled=on;$('ownerPassword').disabled=on;}
  $('ownerLoginForm').addEventListener('submit',async e=>{e.preventDefault();$('ownerLoginBtn').disabled=true;authStatus('Signing in…');try{await cloud.signIn($('ownerEmail').value.trim(),$('ownerPassword').value);await reload();workspace(true);authStatus('Signed in. Your online inventory is ready.');await loadOrders()}catch(err){authStatus(err.message||'Sign in failed. Check your email and password.',true)}finally{$('ownerLoginBtn').disabled=false}});
  
  // Forgot password: send a Supabase password recovery email.
  const forgotBtn = $('forgotPasswordBtn');

  if (forgotBtn) {
    forgotBtn.addEventListener('click', async () => {
      const email = $('ownerEmail').value.trim();

      if (!email) {
        authStatus('Enter your owner email first.', true);
        $('ownerEmail').focus();
        return;
      }

      if (!cloud.configured || !cloud.client) {
        authStatus('Password recovery is not configured.', true);
        return;
      }

      forgotBtn.disabled = true;
      authStatus('Sending password reset email…');

      try {
        const { error } = await cloud.client.auth.resetPasswordForEmail(
          email,
          {
            redirectTo: window.location.origin + '/reset-password.html'
          }
        );

        if (error) throw error;

        authStatus(
          'Password reset email sent. Check your inbox and spam folder.'
        );
      } catch (err) {
        authStatus(
          err.message || 'Could not send the password reset email.',
          true
        );
      } finally {
        forgotBtn.disabled = false;
      }
    });
  }

  $('ownerLogoutBtn').addEventListener('click',async()=>{try{await cloud.signOut();workspace(false);items=[];draw();authStatus('Signed out.')}catch(err){authStatus(err.message,true)}});
  const orderStatus=(msg,bad=false)=>{const el=$('ordersStatus');el.textContent=msg;el.style.color=bad?'#ffb4a0':'#a9e6b8'};
  async function loadOrders(){
    const list=$('ordersList'); if(!cloud.configured){list.innerHTML='<div class="admin-empty"><strong>Online orders are not connected.</strong>Configure Supabase to receive orders from customers on other devices.</div>';orderStatus('Local preview mode: online order confirmation is unavailable.');return;}
    if(!cloud.user||!(await cloud.isAdmin())){list.innerHTML='';orderStatus('Sign in as the authorised owner to view orders.');return;}
    const {data,error}=await cloud.client.from('orders').select('*').order('created_at',{ascending:false}).limit(100);
    if(error){list.innerHTML='';orderStatus('Could not load orders. Run the updated supabase-setup.sql and check permissions: '+error.message,true);return;}
    if(!data||!data.length){list.innerHTML='<div class="admin-empty"><strong>No orders yet.</strong>New customer orders will appear here after online setup.</div>';orderStatus('No customer orders found.');return;}
    list.innerHTML=data.map(o=>{const lines=(Array.isArray(o.items)?o.items:[]).map(i=>esc(i.title)+' × '+Number(i.qty||0)).join(', ');const paid=o.payment_status==='paid';const email=o.email?esc(o.email):'No email provided';return '<article class="admin-book" style="grid-template-columns:minmax(0,1fr) auto"><div><h3>'+esc(o.id)+' · ₹'+Number(o.total||0).toLocaleString('en-IN')+'</h3><p>'+esc(o.customer_name)+' · '+esc(o.phone)+' · '+email+'</p><p>'+esc(lines)+'</p><p>Delivery: '+esc(o.address||'')+'</p><span class="book-stock '+(paid?'':'out')+'">'+(paid?'Paid':'Payment pending')+' · '+esc(o.payment_method||'UPI')+(o.upi_reference?' · Ref: '+esc(o.upi_reference):'')+'</span></div><div class="admin-book-actions">'+(paid?(o.receipt_email_sent?'<span class="book-stock">Receipt email sent</span>':'<button type="button" data-confirm-paid="'+esc(o.id)+'">Retry receipt email</button>'):'<button type="button" data-confirm-paid="'+esc(o.id)+'">Confirm payment &amp; email receipt</button>')+'</div></article>'}).join('');
    orderStatus('Showing '+data.length+' recent order(s). Confirm only after checking the actual bank/UPI transaction.');
  }
  $('refreshOrdersBtn').addEventListener('click',()=>loadOrders().catch(e=>orderStatus(e.message,true)));
  $('ordersList').addEventListener('click',async e=>{const btn=e.target.closest('[data-confirm-paid]');if(!btn)return;const id=btn.dataset.confirmPaid;if(!confirm('Have you checked the bank/UPI app and verified that this exact payment was received? Only continue if yes.'))return;btn.disabled=true;btn.textContent='Confirming…';try{if(!cloud.configured||!cloud.user||!(await cloud.isAdmin()))throw Error('Sign in as the authorised owner first.');const {data,error}=await cloud.client.functions.invoke('confirm-upi-payment',{body:{orderId:id}});if(error)throw error;if(data&&data.error)throw Error(data.error);orderStatus(data?.emailSent?'Payment marked paid and receipt email sent.':'Payment marked paid, but receipt email was not sent. Check customer email and Resend setup.',!data?.emailSent);await loadOrders();}catch(err){orderStatus('Could not confirm payment: '+(err.message||'Unknown error')+'. Ensure the confirm-upi-payment function and Resend secrets are configured.',true);btn.disabled=false;btn.textContent='Confirm payment & email receipt';}});
  async function start(){
    if(cloud.configured){$('ownerLoginPanel').style.display='block';$('ownerLoginHint').textContent='Sign in with the email and password created for the shop owner in Supabase Authentication.';$('storageModeLabel').textContent='Online database';$('storageModeNotice').innerHTML='<strong>Online mode:</strong> Products and cover photos are shared across customer devices. Keep your owner login private.';$('ownerLoginBtn').style.display='inline-flex';workspace(false);try{await cloud.session();if(cloud.user){if(await cloud.isAdmin()){await reload();workspace(true);authStatus('You are signed in as '+cloud.user.email);await loadOrders()}else{await cloud.signOut();workspace(false);authStatus('This account is not authorised as the shop owner.',true)}}}catch(err){authStatus('Could not connect to the online store: '+err.message,true)}}
    else{$('ownerLoginPanel').style.display='none';$('storageModeLabel').textContent='Local test mode';$('ownerLogoutBtn').style.display='none';workspace(true);$('storageModeNotice').innerHTML='<strong>Local testing only — no sign-in:</strong> You can test adding, editing, deleting and stock status without logging in. Changes are saved only in this browser and will NOT update the live website or other devices. Before publishing, configure Supabase so the owner dashboard is protected by email/password authentication.';try{await reload();authStatus('Test mode is open. Changes stay in this browser only.');await loadOrders()}catch(err){setStatus(err.message,true)}}
  }
  start().catch(err=>setStatus(err.message,true));
})();
