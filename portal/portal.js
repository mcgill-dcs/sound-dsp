// Replace empty strings with verified direct service URLs before publishing.
const services = {booking: "", equipment: "", policy: ""};
for (const link of document.querySelectorAll('[data-service]')) {
 const url = services[link.dataset.service];
 if (url && /^https:\/\//i.test(url)) link.href = url;
 else { link.querySelector('span').textContent += ' · via SharePoint'; }
}
if (new URLSearchParams(location.search).get('embed') === '1') document.body.classList.add('embed');
