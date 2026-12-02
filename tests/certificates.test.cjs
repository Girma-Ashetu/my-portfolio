const {test}=require('node:test');
const assert=require('node:assert/strict');
const express=require('express');
const {registerCertificateRoutes,validateCertificate,assetMime}=require('../certificate-routes');
const webp=Buffer.from('UklGRiIAAABXRUJQVlA4IBYAAAAwAQCdASoBAAEADsD+JaQAA3AAAAAA','base64');
test('certificate publication validates fields, calendar dates and local uploaded assets',()=>{
  const base={title:'Award',issuer:'Academy',date:'2025-02-28',description:'Completed',publication_status:'published',file_url:'/ethical-hacker-certificate.png'};
  assert.deepEqual(validateCertificate(base).errors,{});
  assert.ok(validateCertificate({...base,date:'2025-02-30'}).errors.date);
  assert.ok(validateCertificate({...base,file_url:'javascript:alert(1)'}).errors.file_url);
  assert.ok(validateCertificate({...base,publication_status:'other'}).errors.publication_status);
  assert.ok(validateCertificate({...base,file_url:''}).errors.file_url);
  assert.deepEqual(validateCertificate({title:'Draft',publication_status:'draft'}).errors,{});
  assert.equal(assetMime(webp),'image/webp');
  assert.equal(assetMime(Buffer.from('<svg onload="alert(1)"/>')),null);
});
test('certificates save, publish, unpublish and protect private uploads',async()=>{
  const records=new Map(),assets=new Map();
  const db={query:async(sql,v=[])=>{
    if(sql.startsWith('CREATE'))return[{}];
    if(sql.startsWith('INSERT IGNORE')){if(!records.has(v[0]))records.set(v[0],v[1]);return[{}];}
    if(sql==='SELECT payload FROM certificates')return[[...records.values()].map(payload=>({payload}))];
    if(sql==='SELECT payload FROM certificates WHERE id=?')return[records.has(v[0])?[{payload:records.get(v[0])}]:[]];
    if(sql.startsWith('INSERT INTO certificates')){records.set(v[0],v[1]);return[{}];}
    if(sql.startsWith('UPDATE certificates')){records.set(v[1],v[0]);return[{}];}
    if(sql.startsWith('INSERT INTO certificate_assets')){assets.set(v[0],{mime:v[1],content:v[2]});return[{}];}
    if(sql.includes('FROM certificate_assets'))return[assets.has(v[0])?[assets.get(v[0])]:[]];
    throw Error(sql);
  }};
  const app=express();app.use(express.json());registerCertificateRoutes(app,{db,auth:(req,res,next)=>req.headers.authorization==='Bearer test'?next():res.status(401).json({message:'Sign in'})});
  const server=app.listen(0,'127.0.0.1');await new Promise(r=>server.once('listening',r));const base='http://127.0.0.1:'+server.address().port;
  const headers={Authorization:'Bearer test','Content-Type':'application/json'};
  try{
    assert.equal((await fetch(base+'/api/admin/certificates')).status,401);
    assert.equal((await(await fetch(base+'/api/certificates')).json()).length,4);
    const body=new FormData();body.append('file',new Blob([webp],{type:'image/webp'}),'test.webp');
    const uploaded=await fetch(base+'/api/admin/certificate-assets',{method:'POST',headers:{Authorization:'Bearer test'},body});assert.equal(uploaded.status,201);const{url}=await uploaded.json();
    assert.equal((await fetch(base+url)).status,401);
    const draft={title:'Temporary test',issuer:'Academy',date:'2026-12-02',file_url:url,preview_url:url,publication_status:'draft'};
    let response=await fetch(base+'/api/admin/certificates',{method:'POST',headers,body:JSON.stringify(draft)});assert.equal(response.status,201);const{certificate}=await response.json();
    assert.equal((await(await fetch(base+'/api/certificates')).json()).length,4);
    response=await fetch(base+'/api/admin/certificates/'+certificate.id,{method:'PUT',headers,body:JSON.stringify({...draft,publication_status:'published'})});assert.equal(response.status,200);
    assert.equal((await(await fetch(base+'/api/certificates')).json()).length,5);
    response=await fetch(base+url);assert.equal(response.status,200);assert.match(response.headers.get('content-type'),/image\/webp/);assert.equal(response.headers.get('x-content-type-options'),'nosniff');
    await fetch(base+'/api/admin/certificates/'+certificate.id,{method:'PUT',headers,body:JSON.stringify(draft)});
    assert.equal((await fetch(base+url)).status,401);
    assert.equal((await fetch(base+url,{headers})).status,200);
    assert.equal((await fetch(base+'/api/admin/certificates/missing',{method:'PUT',headers,body:JSON.stringify(draft)})).status,404);
    assert.equal((await(await fetch(base+'/api/admin/certificates',{headers})).json()).length,5);
  }finally{await new Promise(r=>server.close(r));}
});
