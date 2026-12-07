/* Two room temperatures // an ASK-authored synthetic calculation on the topology of
   LeCun, Bengio and Hinton (2015), Fig. 1c–d. The source-derived figure and
   its exports are excluded from the repository's Apache 2.0 grant. See NOTICE. */
(function (root, buildExample) {
  if (typeof module === 'object' && module.exports) module.exports = buildExample;
  else root.createRoomTemperatureExample = buildExample;
})(typeof globalThis === 'object' ? globalThis : this, function buildExample(reference) {
  'use strict';

  if (!reference || reference.id !== 'network.forward-backward') {
    throw new Error('The synthetic calculation requires the forward/backward reference network.');
  }

  // Each row is a destination, each column a source in the preceding layer.
  // null is an absent connection. Keep fractions readable in the disclosure.
  const weightsByDestination = [
    [
      ['2', null, null],
      ['1', '3/2', null],
      ['1', '1', '1'],
      [null, '1', '2'],
    ],
    [
      ['1', '1/2', '2/3', null],
      ['1/2', '1/2', '1/2', '3/4'],
      [null, null, '1/3', '1/4'],
    ],
    [
      ['1', '1', '1'],
      ['1/2', '1', '1/2'],
    ],
  ];
  const inputs = [1, 2, 3];
  const activations = ['relu', 'relu', 'identity'];
  const bias = 0;
  const labels = ['Inputs', 'Hidden 1', 'Hidden 2', 'Outputs'];
  const layers = reference.layers.map((layer, i) => ({ ...layer, label: labels[i] }));

  return {
    network: {
      id: 'network.two-room-temperatures',
      title: 'Two room temperatures',
      layerOrder: 'top-down',
      layers,
      edges: reference.edges,
      panels: [{ direction: 'forward' }],
      credit: reference.credit,
    },
    semantic: {
      system: 'criterion-assessment',
      criterion: 'How close was each prediction?',
      direction: 'lower-absolute-error',
      scope: 'The two room predictions for one synthetic observation.',
      basis: 'One synthetic forward pass with the disclosed inputs, weights and targets.',
      unit: '°C',
      thresholds: { favorableAtMost: 0.5, cautionAtMost: 1.5 },
      outputs: [
        { node: 'out.0', label: 'Room A', target: 26.5, role: 'adverse' },
        { node: 'out.1', label: 'Room B', target: 18.3, role: 'favorable' },
      ],
    },
    inputs,
    activations,
    bias,
    weightsByDestination,
  };
});
