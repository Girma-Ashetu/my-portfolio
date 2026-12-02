import { useEffect, useState } from 'react';
import { CertificateCard } from './CertificateCard';
export default function CertificateGallery() {
  const [items,setItems]=useState([]),[unavailable,setUnavailable]=useState(false),[loading,setLoading]=useState(true);
  useEffect(()=>{let active=true;fetch('/api/certificates',{cache:'no-store',signal:AbortSignal.timeout(12000)}).then(async response=>{if(!response.ok)throw Error();const rows=await response.json();if(!Array.isArray(rows))throw Error();if(active)setItems(rows);}).catch(()=>{if(active)setUnavailable(true);}).finally(()=>{if(active)setLoading(false);});return()=>{active=false;};},[]);
  return <section className="education-certificates" aria-labelledby="path-certificates-heading"><div className="education-section-heading"><p className="studio-eyebrow">CERTIFICATES & ACHIEVEMENTS</p><h2 id="path-certificates-heading" tabIndex={-1}>Learning, with evidence.</h2><p>Course completions and awards, with the original documents available to view.</p>{unavailable && <p role="status">Certificates are temporarily unavailable. Please reload to retry.</p>}</div><div className="certificate-grid">{items.map(c=><CertificateCard key={c.id} certificate={c} />)}</div>{loading && <p role="status">Loading certificates…</p>}{!loading && !unavailable && !items.length && <p>New certificates will appear here when published.</p>}</section>;
}
