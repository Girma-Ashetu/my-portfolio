import { useEffect, useId, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import './certificates.css';

function CertificateViewer({ certificate, image, actions, onClose }) {
  const dialog = useRef(null);
  const heading = useId();
  const [zoomed, setZoomed] = useState(false);
  useEffect(() => {
    const element = dialog.current;
    const opener = document.activeElement;
    const overflow = document.body.style.overflow;
    element.showModal();
    document.body.style.overflow = 'hidden';
    return () => { element.close(); document.body.style.overflow = overflow; opener?.focus(); };
  }, []);
  return createPortal(<dialog ref={dialog} className="certificate-viewer" aria-labelledby={heading} onCancel={event => { event.preventDefault(); onClose(); }}>
    <header className="certificate-viewer-head"><div><p className="studio-eyebrow">CERTIFICATE PREVIEW</p><h2 id={heading}>{certificate.title}</h2><p>{certificate.issuer}</p></div><button autoFocus type="button" className="studio-button secondary" onClick={onClose} aria-label="Close certificate preview">Close <span aria-hidden="true">×</span></button></header>
    <div className="certificate-viewer-toolbar"><button type="button" className="studio-button secondary" aria-pressed={zoomed} onClick={() => setZoomed(!zoomed)}>{zoomed ? 'Fit to screen' : 'Zoom in'}</button><span>Press Esc to close</span></div>
    <div className={'certificate-viewer-image' + (zoomed ? ' is-zoomed' : '')} tabIndex={0} role="region" aria-label="Certificate image; scroll to explore when zoomed"><img src={image} alt={certificate.title + ' certificate'} /></div>
    <footer className="certificate-viewer-footer">{actions}</footer>
  </dialog>, document.body);
}

export function CertificateCard({ certificate, privateToken = '', editable = false, onEdit }) {
  const [preview, setPreview] = useState('');
  const [error, setError] = useState('');
  const [viewing, setViewing] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const source = certificate.preview_url || (/\.(webp|png|jpe?g)$/i.test(certificate.file_url || '') ? certificate.file_url : '');
  useEffect(() => {
    let active = true, objectUrl;
    setPreview(''); setError(''); setViewing(false);
    if (!source) return;
    if (!privateToken || !source.startsWith('/api/')) { setPreview(source); return; }
    fetch(source, { headers: { Authorization: 'Bearer ' + privateToken }, signal: AbortSignal.timeout(12000) }).then(async response => {
      if (!response.ok) throw Error('Preview unavailable. Retry after saving.');
      objectUrl = URL.createObjectURL(await response.blob()); if (active) setPreview(objectUrl); else URL.revokeObjectURL(objectUrl);
    }).catch(() => { if (active) setError('Preview unavailable. You can still review the certificate details.'); });
    return () => { active = false; if (objectUrl) URL.revokeObjectURL(objectUrl); };
  }, [source, privateToken]);
  async function openFile() {
    if (downloading) return;
    setDownloading(true);
    try {
      setError('');
      const response = await fetch(certificate.file_url, { headers: { Authorization: 'Bearer ' + privateToken }, signal: AbortSignal.timeout(12000) });
      if (!response.ok) throw Error();
      const mime = response.headers.get('content-type') || '';
      const extension = mime.includes('pdf') ? '.pdf' : mime.includes('png') ? '.png' : mime.includes('jpeg') ? '.jpg' : '.webp';
      const url = URL.createObjectURL(await response.blob());
      const anchor = document.createElement('a'); anchor.href = url; anchor.download = certificate.title + extension; anchor.click(); setTimeout(() => URL.revokeObjectURL(url), 30000);
    } catch { setError('Could not download this file. Please retry or sign in again if your session expired.'); }
    finally { setDownloading(false); }
  }
  const fileActions = certificate.file_url && (privateToken ? <button className="education-story-link" type="button" disabled={downloading} onClick={openFile}>{downloading ? 'Preparing download…' : 'Download file'}</button> : <><a className="education-story-link" href={certificate.file_url} target="_blank" rel="noopener noreferrer">Open original <span className="sr-only">for {certificate.title} (opens in a new tab)</span> ↗</a><a className="education-story-link" href={certificate.file_url} download>Download <span className="sr-only">{certificate.title} certificate</span> ↓</a></>);
  return <article className="certificate-card">
    {preview ? <button type="button" className="certificate-thumbnail" onClick={() => setViewing(true)} aria-label={'Enlarge ' + certificate.title + ' certificate'}><img src={preview} alt={certificate.title + ' certificate'} loading="lazy" decoding="async" width="1200" height="850" onError={() => { setPreview(''); setError('Image preview could not load. Use the original document link below.'); }} /><span>Enlarge preview <span aria-hidden="true">↗</span></span></button> : <div className="certificate-document" aria-label="Certificate document">Certificate {certificate.file_url?.endsWith('.pdf') ? '· PDF' : ''}</div>}
    <div className="certificate-card-body"><p className="education-status">{editable ? certificate.publication_status === 'published' ? 'Published' : 'Private draft' : 'Certificate & achievement'}</p><h3>{certificate.title}</h3><p>{certificate.issuer}{certificate.date && <> · <time dateTime={certificate.date}>{new Date(certificate.date + 'T12:00:00').toLocaleDateString('en-US', { year:'numeric',month:'long',day:'numeric' })}</time></>}</p><p>{certificate.description}</p>{error && <p role="alert">{error}</p>}<div className="studio-actions">{editable && <button type="button" className="studio-button secondary" onClick={() => onEdit(certificate)}>Edit certificate</button>}{fileActions}</div></div>
    {viewing && preview && <CertificateViewer certificate={certificate} image={preview} actions={fileActions} onClose={() => setViewing(false)} />}
  </article>;
}
