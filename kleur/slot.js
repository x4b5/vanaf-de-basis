/* Alles op een rij: waar twee mensen uit elkaar gaan, met jouw eigen metingen erbij. */
(function () {
  'use strict';
  const { $ } = T;
  const bij = () => {
    const u = Uitslag, r = [];
    if (u.jurk) r.push(`de jurk was voor jou ${u.jurk}`);
    if (u.groen) r.push(`zuiver groen legde je bij ongeveer ${u.groen} nanometer`);
    if (u.grens) r.push(`blauw begint voor jou bij tint ${u.grens}`);
    const z = r.length > 1 ? r.slice(0, -1).join(', ') + ' en ' + r[r.length - 1] : r[0];
    $('slot-tekst').textContent = r.length ? `Jouw uitslag: ${z}. Vraag iemand anders om dezelfde proefjes te doen, op dit scherm.` : 'Je hebt nog geen proefje gedaan. Bij de jurk, bij zuiver groen en bij de grens met blauw kun je jezelf meten.';
  };
  addEventListener('uitslag', bij); bij();
})();
