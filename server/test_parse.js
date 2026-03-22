const parseIssueIds = (message = "") => {
  const regex = /(?:fixes|closes|resolves|ref|references)[:\s]*#?([a-f0-9]{24}|[A-Za-z]{6})/gi;
  const ids = [];
  let match;
  while ((match = regex.exec(message)) !== null) {
    ids.push({
      id: match[1],
      shouldClose: /fixes|closes|resolves/i.test(match[0]),
    });
  }
  return ids;
};

const testCases = [
  "fixes 123456",
  "closes ABCDEF",
  "ref: GHIJKL",
  "resolves#MNOPQR",
  "fixes:#STUVWX",
  "references: #YZABCD",
  "no keyword ABCDEF", // should fail if no keyword
  "random text fixes 123456 more text",
  "fixes 65fbcd519c5c994f31c2386a",
  "closes: 65fbcd519c5c994f31c2386a",
  "fixes: ABCDEF and ref: GHIJKL",
];

testCases.forEach(tc => {
  console.log(`Test: "${tc}"`);
  console.log(`Result:`, JSON.stringify(parseIssueIds(tc)));
  console.log('---');
});
