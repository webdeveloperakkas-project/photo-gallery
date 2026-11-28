/* Nexa Company Products admin — Cloudinary media + Supabase catalogue. */
(() => {
  "use strict";
  const URL="https://hguwdcmwqcpswyxtskcb.supabase.co";
  const KEY="sb_publishable_NLm2aSYg_j-zzRNSU-86gQ_Oj-xyHr2";
  const db=window.supabase?.createClient(URL,KEY,{auth:{persistSession:true,autoRefreshToken:true,storageKey:"nexa-admin-auth"}});
  const $=id=>document.getElementById(id);
  const esc=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  let rows=[],imageUrl="";
  const say=(id,msg)=>{const el=$(id);if(el)el.textContent=msg||"";};
  const formatPrice=p=>new Intl.NumberFormat(undefined,{style:"currency",currency:p.currency||"USD",maximumFractionDigits:2}).format(Number(p.price||0));
  async function load(){
    if(!$("cp-list"))return;
    say("cp-list-message","Loading company products…");
    const {data,error}=await db.from("company_products").select("*").order("created_at",{ascending:false});
    if(error){say("cp-list-message","Could not load products: "+error.message+" · Run supabase-company-products.sql in Supabase SQL Editor.");$("cp-list").innerHTML="<div class='empty-state'>Company product catalogue is not ready.</div>";return;}
    rows=data||[];say("cp-list-message",rows.length+" company product(s) · Newest products appear first.");
    $("cp-list").innerHTML=rows.length?rows.map(p=>"<article class='listing-row company-product-admin-row'><img class='company-product-admin-thumb' src='"+esc(p.image_url)+"' alt=''><div class='listing-copy'><span class='status approved'>"+esc(p.category)+"</span><h3>"+esc(p.name)+"</h3><p>"+esc(formatPrice(p))+"</p><small>"+esc(p.short_description)+"</small></div><div class='company-product-admin-actions'><button class='button button-secondary' data-cp-edit='"+esc(p.id)+"'>Edit</button><button class='button button-danger' data-cp-delete='"+esc(p.id)+"'>Delete</button></div></article>").join(""):"<div class='empty-state'>No company products yet. Add your first product.</div>";
  }
  function resetForm(){
    $("company-product-form").reset();$("cp-id").value="";imageUrl="";
    $("cp-preview").hidden=true;$("cp-image-note").textContent="Cloudinary image upload · Nexa company products";
    $("company-product-form-title").textContent="Add Product";say("cp-form-message","");
  }
  function edit(id){
    const p=rows.find(x=>x.id===id);if(!p)return;
    $("cp-id").value=p.id;$("cp-category").value=p.category;$("cp-name").value=p.name;
    $("cp-price").value=p.price;$("cp-currency").value=p.currency;$("cp-short").value=p.short_description;
    $("cp-description").value=p.description;$("cp-features").value=(p.features||[]).join("\n");
    imageUrl=p.image_url;$("cp-preview").src=imageUrl;$("cp-preview").hidden=!imageUrl;
    $("cp-image-note").textContent="Current image retained unless a new image is selected.";
    $("company-product-form-title").textContent="Edit Product";$("company-product-form").hidden=false;
    $("company-product-form").scrollIntoView({behavior:"smooth",block:"start"});
  }
  async function upload(file){
    const body=new FormData();body.append("file",file);body.append("upload_preset","global_scope24_upload");body.append("folder","nexa/company-products");
    const response=await fetch("https://api.cloudinary.com/v1_1/r2lo6mql/image/upload",{method:"POST",body});
    const result=await response.json();if(!response.ok||!result.secure_url)throw new Error(result.error?.message||"Cloudinary upload failed.");
    return result.secure_url;
  }
  $("company-product-new")?.addEventListener("click",()=>{resetForm();$("company-product-form").hidden=false;$("company-product-form").scrollIntoView({behavior:"smooth",block:"start"});});
  $("cp-cancel")?.addEventListener("click",()=>{$("company-product-form").hidden=true;resetForm();});
  $("cp-image")?.addEventListener("change",()=>{const file=$("cp-image").files?.[0];if(!file)return;$("cp-preview").src=URL.createObjectURL(file);$("cp-preview").hidden=false;$("cp-image-note").textContent=file.name;});
  $("company-product-form")?.addEventListener("submit",async e=>{
    e.preventDefault();const button=$("cp-save");button.disabled=true;
    try{
      const file=$("cp-image").files?.[0];if(file){say("cp-form-message","Uploading product image to Cloudinary…");imageUrl=await upload(file);}
      if(!imageUrl)throw new Error("Please select a product image.");
      const payload={category:$("cp-category").value,name:$("cp-name").value.trim(),price:Number($("cp-price").value),currency:$("cp-currency").value,short_description:$("cp-short").value.trim(),description:$("cp-description").value.trim(),features:$("cp-features").value.split("\n").map(x=>x.trim()).filter(Boolean),image_url:imageUrl,updated_at:new Date().toISOString()};
      if(!payload.name||!payload.short_description||!payload.description||!Number.isFinite(payload.price)||payload.price<0)throw new Error("Please complete all required product fields.");
      say("cp-form-message","Saving product…");
      const id=$("cp-id").value;
      const result=id?await db.from("company_products").update(payload).eq("id",id):await db.from("company_products").insert(payload);
      if(result.error)throw result.error;
      $("company-product-form").hidden=true;resetForm();await load();say("cp-list-message","Product saved successfully. It is now available in its category.");
    }catch(err){say("cp-form-message","Could not save product: "+(err.message||"Please try again."));}
    finally{button.disabled=false;}
  });
  $("cp-list")?.addEventListener("click",async e=>{
    const editButton=e.target.closest("[data-cp-edit]");if(editButton){edit(editButton.dataset.cpEdit);return;}
    const del=e.target.closest("[data-cp-delete]");if(!del)return;
    const p=rows.find(x=>x.id===del.dataset.cpDelete);if(!p||!confirm("Permanently delete this company product?\n\n"+p.name))return;
    del.disabled=true;const {error}=await db.from("company_products").delete().eq("id",p.id);
    if(error){del.disabled=false;alert("Could not delete product: "+error.message);return;}await load();
  });
  window.nexaLoadCompanyProducts=load;
  document.addEventListener("DOMContentLoaded",()=>{if($("cp-list"))load();});
})();
