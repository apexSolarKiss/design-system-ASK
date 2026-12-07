/* Worked example page. The keyed network and table use the owner's assessment
   application. Both ring treatments share the same calculation and controls. */
(function () {
  'use strict';

  const reference = window.NETWORK_DIAGRAMS.find(item => item.id === 'network.forward-backward');
  const spec = window.createRoomTemperatureExample(reference);
  const layers = spec.network.layers;
  const calculation = window.DIAGRAM_NETWORK_ASSESSMENT.prepare(
    spec, window.DIAGRAM_NETWORK, window.DIAGRAM_NETWORK_GLYPHS);
  const spread = document.getElementById('spread');
  const mode = document.getElementById('mode');
  const appearance = document.getElementById('appearance');

  function select(group, choice) {
    for (const button of group.querySelectorAll('button')) {
      button.setAttribute('aria-pressed', String(button.dataset.choice === choice));
    }
    if (group === appearance) {
      document.documentElement.dataset.theme = choice;
    } else {
      spread.innerHTML = window.DIAGRAM_NETWORK_ASSESSMENT.renderComparison(
        spec, window.DIAGRAM_NETWORK, window.DIAGRAM_NETWORK_GLYPHS, choice);
    }
  }

  const theme = document.documentElement.dataset.theme ||
    (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
  select(appearance, theme);
  select(mode, 'neutral');
  for (const group of [mode, appearance]) {
    group.addEventListener('click', event => {
      const button = event.target.closest('button[data-choice]');
      if (button) select(group, button.dataset.choice);
    });
  }

  function tableCell(row, tag, value, scope) {
    const cell = document.createElement(tag);
    if (scope) cell.scope = scope;
    cell.textContent = value;
    row.append(cell);
  }

  const container = document.getElementById('weights');
  spec.weightsByDestination.forEach((matrix, i) => {
    const table = document.createElement('table');
    table.className = 'weights';
    table.createCaption().textContent = layers[i].label + ' → ' + layers[i + 1].label;
    const header = table.createTHead().insertRow();
    tableCell(header, 'th', 'To / from', 'col');
    for (let column = 0; column < layers[i].n; column++) {
      tableCell(header, 'th', layers[i].id + '.' + column, 'col');
    }
    const body = table.createTBody();
    matrix.forEach((weights, j) => {
      const row = body.insertRow();
      tableCell(row, 'th', layers[i + 1].id + '.' + j, 'row');
      for (const weight of weights) tableCell(row, 'td', weight ?? '—');
    });
    container.append(table);
  });

  const layerValues = calculation.levels.map(level => '(' + level.join(', ') + ')');
  document.getElementById('calculation').textContent =
    'The input values are ' + layerValues[0] + '. Each unit adds its weighted inputs with zero bias. ' +
    'Hidden units apply ReLU, which keeps positive sums and returns zero otherwise. ' +
    'The hidden layers give ' + layerValues.slice(1, -1).join(' and ') + '. ' +
    'The two outputs return their sums directly.';
  document.getElementById('credit').textContent = spec.network.credit;
})();
