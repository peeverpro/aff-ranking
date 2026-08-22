(async function(){
  try {
    const form = new FormData();
    form.append('productName', 'Integration Test Product');
    form.append('productLink', 'https://example.com/product/123');

    const res = await fetch('http://localhost:4000/api/hook-studio', { method: 'POST', body: form });
    const created = await res.json();
    console.log('created:', JSON.stringify(created, null, 2));
    const id = created.id;
    if (!id) return console.error('No project id returned');

    const gen = await fetch(`http://localhost:4000/api/hook-studio/${id}/storyboard-images`, { method: 'POST' });
    const gj = await gen.json();
    console.log('generation:', JSON.stringify(gj, null, 2));
  } catch (e) {
    console.error('error', e);
  }
})();
