export function colorizeJSON(obj: unknown): string {
  const json = JSON.stringify(obj, null, 2);
  const esc = json.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  return esc.replace(
    /("(\\u[a-fA-F0-9]{4}|\\[^u]|[^\\"])*"(\s*:)?|\b(true|false|null)\b|-?\d+(\.\d+)?([eE][+\-]?\d+)?)/g,
    (match) => {
      let cls = 'tk-num';
      if (/^"/.test(match)) {
        cls = /:$/.test(match) ? 'tk-key' : 'tk-str';
      } else if (/true|false/.test(match)) {
        cls = 'tk-bool';
      } else if (/null/.test(match)) {
        cls = 'tk-null';
      }
      return `<span class="${cls}">${match}</span>`;
    },
  );
}
