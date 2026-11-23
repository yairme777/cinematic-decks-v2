/* ---------- example: securing AI, layer by layer (theme glacier) ----------
   A short AI-security film: the attack path re-skinned for an AI agent (a hidden instruction in a web page turns the
   agent, and five tools each see one hop), the part switch, the membranes (each layer of the agent has its gate,
   every verdict lands in one SOC), and one closing number. Constellation, studio, constellation, editorial.
   The membrane's first refusal is reworded: the default 'reqeusts looks like requests' reads as a typo on screen. */
return makeFilm([
  LIB.path({
    stars: [['Poisoned web page', 'file'], ['AI agent', 'agent'], ['Tool call', 'plug'], ['Service account', 'pam'], ['Code repository', 'code']],
    tools: [['Web filter', 'waf'], ['Model logs', 'model'], ['API gateway', 'plug'], ['Identity', 'identity'], ['Code scanning', 'code']],
    kicker: 'An AI agent, turned' }),
  LIB.act({ parts: ['The risk', 'The control'], to: 1 }),
  LIB.membrane({ entry: 'push', refused: ['Refused · lookalike package name', 'Refused · hidden instruction in a page'] }),
  LIB.number({ from: 1240, to: 1, fromLabel: 'agent tool calls today', toLabel: 'waits for a person', kicker: 'One day of one agent',
               headline: 'Fast where safe. Paused where not.' }),
]);
