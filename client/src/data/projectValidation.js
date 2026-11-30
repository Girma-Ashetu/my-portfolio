function text(value) { return String(value || '').trim(); }
export function demoUrlError(value) {
  const input = text(value);
  if (!input) return '';
  const address = /^https?:\/\//i.test(input) ? input : (/^[\w-]+(?:\.[\w-]+)+(?:[:/?#]|$)/.test(input) ? `https://${input}` : input);
  try {
    const url = new URL(address);
    if (['http:','https:'].includes(url.protocol) && !url.username && !url.password && address.length <= 2048) return '';
  } catch { /* Show one actionable field error. */ }
  return 'Enter an HTTP or HTTPS URL under 2,048 characters, without login details.';
}
export function validateStudioProject(project = {}) {
  const errors = {};
  if (!text(project.title)) errors.title = 'Enter a project title.';
  else if (text(project.title).length > 255) errors.title = 'Use 255 characters or fewer.';
  if (project.publication_status === 'published') {
    if (!text(project.description)) errors.description = 'Add a short description before publishing.';
    if (!text(project.technologies)) errors.technologies = 'Add technologies before publishing.';
  }
  if (text(project.description).length > 2000) errors.description = 'Use 2,000 characters or fewer.';
  if (text(project.long_description).length > 12000) errors.long_description = 'Use 12,000 characters or fewer.';
  if (text(project.technologies).length > 255) errors.technologies = 'Use 255 characters or fewer.';
  if (!['draft','published'].includes(project.publication_status)) errors.publication_status = 'Choose Draft or Published.';
  for (const field of ['link','demo_url']) { const error = demoUrlError(project[field]); if (error) errors[field] = error; }
  if (text(project.image_url).length > 255) errors.image_url = 'Use a screenshot URL or filename under 256 characters.';
  for (const key of ['role','problem','approach','outcome','lessons']) {
    if (text(project.case_study?.[key]).length > 1500) errors['case.' + key] = 'Use 1,500 characters or fewer.';
  }
  return errors;
}
export const projectFieldIds = { title: 'project-title-input', description: 'project-description', long_description: 'project-story', technologies: 'project-tech', publication_status: 'project-visibility', link: 'project-source', demo_url: 'project-demo', image_url: 'project-image' };
export function projectFieldId(field) { return field.startsWith('case.') ? 'case-' + field.slice(5) : projectFieldIds[field]; }
