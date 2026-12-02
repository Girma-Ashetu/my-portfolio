import { useEffect, useState } from 'react';
import './certificates.css';
export function CertificateCard({ certificate, privateToken = '', editable = false, onEdit }) {
  const [preview, setPreview] = useState('');
  const [error, setError] = useState('');
  const source = certificate.preview_url || (/\.(webp|png|jpe?g)$/i.test(certificate.file_url || '') ? certificate.file_url : '');
  useEffect(() => {
    let active = true, objectUrl;
    setPreview(''); setError('');
    if (!source) return;
    if (!privateToken || !source.startsWith('/api/')) { setPreview(source); return; }
    fetch(source, { headers: { Authorization: 'Bearer ' + privateToken }, signal: AbortSignal.timeout(12000) }).then(async response => {
      if (!response.ok) throw Error('Preview unavailable. Retry after saving.');
      objectUrl = URL.createObjectURL(await response.blob()); if (active) setPreview(objectUrl); else URL.revokeObjectURL(objectUrl);
    }).catch(() => { if (active) setError('Preview unavailable. You can still review the certificate details.'); });
    return () => { active = false; if (objectUrl) URL.revokeObjectURL(objectUrl); };
  }, [source, privateToken]);
  async function openFile() {
    try {
      setError('');
      const response = await fetch(certificate.file_url, { headers: { Authorization: 'Bearer ' + privateToken }, signal: AbortSignal.timeout(12000) });
      if (!response.ok) throw Error();
      const url = URL.createObjectURL(await response.blob());
      const anchor = document.createElement('a'); anchor.href = url; anchor.download = certificate.title + (response.headers.get('content-type')?.includes('pdf') ? '.pdf' : '.webp'); anchor.click(); setTimeout(() => URL.revokeObjectURL(url), 30000);
    } catch { setError('Could not open this file. Your session may have expired; sign in again and retry.'); }
  }
  return <article className="certificate-card">
    {preview ? <img src={preview} alt={certificate.title + ' certificate'} loading="lazy" decoding="async" width="1200" height="850" /> : <div className="certificate-document" aria-label="Certificate document">Certificate {certificate.file_url?.endsWith('.pdf') ? '· PDF' : ''}</div>}
    <div className="certificate-card-body"><p className="education-status">{editable ? certificate.publication_status === 'published' ? 'Published' : 'Private draft' : 'Certificate & achievement'}</p><h3>{certificate.title}</h3><p>{certificate.issuer}{certificate.date && <> · <time dateTime={certificate.date}>{new Date(certificate.date + 'T12:00:00').toLocaleDateString('en-US', { year:'numeric',month:'long',day:'numeric' })}</time></>}</p><p>{certificate.description}</p>{error && <p role="alert">{error}</p>}<div className="studio-actions">{editable && <button className="studio-button secondary" onClick={() => onEdit(certificate)}>Edit certificate</button>}{certificate.file_url && (privateToken ? <button className="education-story-link" type="button" onClick={openFile}>Download file for review</button> : <><a className="education-story-link" href={certificate.file_url} target="_blank" rel="noopener noreferrer">View certificate <span className="sr-only">for {certificate.title} (opens in a new tab)</span> ↗</a><a className="education-story-link" href={certificate.file_url} download>Download <span className="sr-only">{certificate.title} certificate</span> ↓</a></>)}</div></div>
  </article>;
}
