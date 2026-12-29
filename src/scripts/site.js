// Mobil menü
const dugme = document.querySelector('.menu-dugme');
const menu = document.getElementById('menu');
dugme?.addEventListener('click', () => {
  const acik = menu?.classList.toggle('acik') ?? false;
  dugme.setAttribute('aria-expanded', String(acik));
});

// IBAN kopyalama
for (const k of document.querySelectorAll('[data-kopyala]')) {
  k.addEventListener('click', async () => {
    await navigator.clipboard.writeText(k.getAttribute('data-kopyala') ?? '');
    const eski = k.textContent;
    k.textContent = k.getAttribute('data-tamam');
    setTimeout(() => (k.textContent = eski), 2000);
  });
}
