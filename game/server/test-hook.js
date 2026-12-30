// Served only when EMBERWICK_TEST=1: gives browser tests a look inside the client.
globalThis.__emberwickTest = api => { window.__game = api; };
