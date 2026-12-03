import './certificates.css';
import { useEffect, useState } from 'react';
import { CertificateCard } from './CertificateCard';
import { prepareScreenshot } from '../data/prepareScreenshot';

const empty = {title:'',issuer:'',date:'',description:'',file_url:'',preview_url:'',publication_status:'draft'};
export default function CertificateStudio({ api, token, onDirty }) {
  const [items,setItems] = useState([]), [form,setForm] = useState(null), [baseline,setBaseline] = useState('');
  const [busy,setBusy] = useState(false), [uploading,setUploading] = useState(''), [loading,setLoading] = useState(true), [notice,setNotice] = useState(null), [errors,setErrors] = useState({}), [preview,setPreview] = useState(false), [reload,setReload] = useState(0);
  const dirty = Boolean(form && JSON.stringify(form) !== baseline);
  useEffect(() => { onDirty(dirty || busy); return () => onDirty(false); },[dirty,busy,onDirty]);
  useEffect(() => { let active=true; setLoading(true); api('/api/admin/certificates').then(data=>{ if(!Array.isArray(data)) throw Error('The server returned an invalid certificate list.'); if(active){setItems(data);setNotice(null);} }).catch(e=>{if(active)setNotice({error:true,text:e.message});}).finally(()=>{if(active)setLoading(false);}); return()=>{active=false;}; },[reload,token]);
  function start(item = empty) { if(dirty && !window.confirm('Discard unsaved certificate edits?')) return; const next={...item};setForm(next);setBaseline(JSON.stringify(next));setErrors({});setNotice(null);setPreview(false); }
  const field = key => ({id:'cert-'+key,value:form[key],onChange:e=>setForm({...form,[key]:e.target.value}),'aria-invalid':Boolean(errors[key])||undefined,'aria-describedby':errors[key]?'cert-'+key+'-error':undefined});
  const error = key => errors[key] && <p className="studio-field-error" id={'cert-'+key+'-error'}>{errors[key]}</p>;
  async function upload(event,key) {
    const file=event.target.files?.[0];event.target.value='';if(!file)return;
    setBusy(true);setUploading(key);setNotice(null);
    try {
      const isPdf=file.type==='application/pdf';
      if(key==='preview_url' && isPdf)throw Error('Choose an image for the preview.');
      if(isPdf && file.size>3500000)throw Error('Choose a PDF under 3.5 MB.');
      const blob=isPdf?file:await prepareScreenshot(file);
      const body=new FormData();body.append('file',blob,isPdf?'certificate.pdf':'certificate.webp');
      const data=await api('/api/admin/certificate-assets',{method:'POST',body});
      setForm(previous=>({...previous,[key]:data.url,...(key==='file_url'?{preview_url:isPdf?'':data.url}:{})}));
      setNotice({text:'File uploaded. Save the certificate to apply it; unpublished files stay private.'});
    }catch(e){setNotice({error:true,text:e.message});}finally{setBusy(false);setUploading('');}
  }
  async function save(event) {
    event.preventDefault();if(busy)return;
    const next={};if(!form.title.trim())next.title='Enter a title.';
    if(form.publication_status==='published')for(const key of ['issuer','date','file_url'])if(!form[key])next[key]='Required before publishing.';
    setErrors(next);if(Object.keys(next).length){document.getElementById('cert-'+Object.keys(next)[0])?.focus();return;}
    setBusy(true);setNotice(null);
    try {
      const data=await api('/api/admin/certificates'+(form.id?'/'+form.id:''),{method:form.id?'PUT':'POST',body:JSON.stringify(form)});
      if(!data.certificate?.id)throw Error('The server did not confirm the saved certificate.');
      setItems(previous=>[data.certificate,...previous.filter(c=>c.id!==data.certificate.id)]);setForm(null);setPreview(false);setNotice({text:data.message});
    }catch(e){setNotice({error:true,text:e.message});}finally{setBusy(false);}
  }
  return <div className="certificate-studio"><div className="studio-admin-toolbar"><div><h2>Certificates & achievements</h2><p>Upload your award or course certificate, review it, then publish it to Path. Use Draft to hide an entry.</p></div><button className="studio-button" disabled={busy} onClick={()=>start()}>Add certificate</button></div>
    {notice && <p className={'studio-admin-notice '+(notice.error?'error':'success')} role={notice.error?'alert':'status'}>{notice.text}</p>}
    {uploading && <p className="studio-admin-notice" role="status">Uploading and optimizing your {uploading === 'file_url' ? 'certificate' : 'preview'}… Keep this page open.</p>}{loading && <p role="status">Loading certificates…</p>}{!loading && notice?.error && !form && <button className="studio-button secondary" onClick={()=>setReload(x=>x+1)}>Retry certificates</button>}
    {form && <div className="studio-editor certificate-editor"><h2>{form.id?'Edit certificate':'Add certificate'}</h2><form onSubmit={save} noValidate><fieldset disabled={busy}>
      <label htmlFor="cert-title">Certificate title *</label><input {...field('title')} maxLength={180} required autoFocus />{error('title')}
      <div className="studio-form-grid"><div><label htmlFor="cert-issuer">Issuer / organization{form.publication_status === 'published' ? ' *' : ''}</label><input {...field('issuer')} maxLength={180} />{error('issuer')}</div><div><label htmlFor="cert-date">Completion or award date{form.publication_status === 'published' ? ' *' : ''}</label><input {...field('date')} type="date" /><p className="certificate-field-help">Use the date shown on your certificate.</p>{error('date')}</div></div>
      <label htmlFor="cert-description">Description</label><textarea {...field('description')} maxLength={2000} rows={3} />{error('description')}
      <label htmlFor="cert-file_url">Certificate file (PDF or image)</label><input id="cert-file_url" type="file" accept="application/pdf,image/png,image/jpeg,image/webp" onChange={e=>upload(e,'file_url')} aria-describedby="certificate-file-help" />{error('file_url')}<p className="certificate-field-help" id="certificate-file-help">PDF up to 3.5 MB, or JPG/PNG/WebP up to 10 MB. Images are optimized before upload.</p>
      {form.file_url && <p className="studio-note">✓ Certificate attached. Upload another file to replace it.</p>}
      <label htmlFor="certificate-preview-upload">Preview image (optional for PDFs)</label><input id="certificate-preview-upload" type="file" accept="image/png,image/jpeg,image/webp" onChange={e=>upload(e,'preview_url')} />{error('preview_url')}
      <p className="certificate-field-help">Use an image preview to make a PDF easier to browse on Path.</p>
      <label htmlFor="cert-publication_status">Visibility</label><select {...field('publication_status')}><option value="draft">Draft — private in Studio</option><option value="published">Published — visible on Path</option></select>{error('publication_status')}
      <p className="certificate-field-help">{form.publication_status === 'published' ? 'Saving makes this certificate visible on your public Path page.' : 'Drafts stay in Studio until you publish them.'}</p><p className="studio-note" role="status">{dirty?'You have unsaved certificate edits.':'No unsaved changes.'}</p><div className="studio-actions certificate-editor-actions"><button type="button" className="studio-button secondary" onClick={()=>setPreview(!preview)}>{preview?'Hide preview':'Preview certificate'}</button><button className="studio-button" type="submit">{uploading?'Uploading file…':busy?'Saving…':form.publication_status==='published'?'Publish certificate':'Save draft'}</button><button type="button" className="studio-button secondary" onClick={()=>{if(!dirty||window.confirm('Discard unsaved certificate edits?'))setForm(null);}}>Cancel</button></div>
    </fieldset></form>{preview && <CertificateCard certificate={form} privateToken={token} />}</div>}
    <div className="certificate-grid">{items.map(c=><CertificateCard key={c.id} certificate={c} privateToken={token} editable onEdit={start} />)}</div>
    {!loading && !items.length && !notice?.error && <p>No certificates yet. Choose Add certificate to begin.</p>}
  </div>;
}
