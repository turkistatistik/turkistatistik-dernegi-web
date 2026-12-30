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

// Sözlükte arama
const ara = document.getElementById('ara');
if (ara instanceof HTMLInputElement) {
  const sadelestir = (s) => s.toLocaleLowerCase('tr').normalize('NFD').replace(/\p{M}/gu, '').replaceAll('ı', 'i').trim();
  const terimler = [...document.querySelectorAll('.terim')].map((oge) => ({ oge, metin: sadelestir(oge.textContent) }));
  const bolumler = [...document.querySelectorAll('.harf-bolumu')];
  const sonuc = document.getElementById('sonuc');
  ara.closest('.arama').hidden = false;
  const suz = () => {
    const aranan = sadelestir(ara.value);
    let n = 0;
    for (const t of terimler) if (!(t.oge.hidden = !t.metin.includes(aranan))) n++;
    for (const b of bolumler) {
      b.hidden = !b.querySelector('.terim:not([hidden])');
      document.querySelector(`.harfler a[href="#${b.id}"]`).parentElement.hidden = b.hidden;
    }
    sonuc.textContent = n ? `${n} ${sonuc.dataset.terim}` : sonuc.dataset.yok;
  };
  ara.addEventListener('input', suz);
  if (ara.value) suz();
}
