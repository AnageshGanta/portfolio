const modal = document.querySelector('#details');
const body = document.querySelector('#content');
function reconcile(index) {
  const expected = 4 * 25;
  const actual = [75, 100][index];
  body.querySelectorAll('[data-sample]').forEach(button => {
    button.setAttribute('aria-pressed', String(Number(button.dataset.sample) === index));
  });
  body.querySelector('.result').textContent =
    'Records     1 in / 1 out\nExpected    $' + expected + '\nReceived    $' + actual +
    '\nCheck       ' + (expected === actual ? 'Matched' : '$' + (expected - actual) + ' missing');
}
document.querySelectorAll('[data-open]').forEach(button => {
  button.addEventListener('click', () => {
    const id = button.dataset.open;
    body.replaceChildren(document.getElementById(id).content.cloneNode(true));
    if (id === 'audit') reconcile(0);
    modal.showModal();
    modal.scrollTop = 0;
  });
});
modal.addEventListener('click', event => {
  const sample = event.target.closest('[data-sample]');
  if (sample) reconcile(Number(sample.dataset.sample));
  if (event.target === modal) {
    const rect = modal.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) modal.close();
  }
});
document.querySelector('#close').onclick = () => modal.close();
