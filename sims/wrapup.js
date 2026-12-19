export function mount(root) {
  root.classList.add("stack");
  const make = (tag, text, cls) => {
    const el = document.createElement(tag);
    if (text) el.textContent = text;
    if (cls) el.className = cls;
    return el;
  };

  root.append(make("h3", "What did you learn?"));
  root.append(make("p", "Write it in your own words. It stays on your screen only; nothing is saved or sent anywhere."));
  const ta = make("textarea");
  ta.placeholder = "One thing that surprised me was...";
  root.append(ta);
  const copy = make("button", "Copy my answer");
  copy.onclick = () => {
    navigator.clipboard.writeText(ta.value).then(() => { copy.textContent = "Copied"; });
  };
  root.append(copy);

  root.append(make("h3", "This is a model, not real data"));
  root.append(make("p", "Every student, mark and cutoff here is invented to show a mechanism. It is not a measurement of real Indian students or boards.", "note"));
  const limits = [
    "Real students are not two clean types; thinking styles overlap and change.",
    "Real exams differ by board, subject and examiner. Many allow equivalent answers.",
    "The numbers (penalties, time, coaching boosts) are my assumptions, not research findings.",
    "Wealth, language, gender, caste and geography also shape results and are not modelled.",
    "Redesigned assessments bring their own bias, cost and workload problems."
  ];
  const ul = make("ul");
  limits.forEach(t => ul.append(make("li", t)));
  root.append(ul);

  root.append(make("h3", "Read further"));
  const links = [
    ["National Education Policy 2020 (Ministry of Education, India)", "https://www.education.gov.in/nep"],
    ["ASER reports (Pratham): what children can actually read and do", "https://asercentre.org"],
    ["PARAKH: national assessment centre set up under NEP 2020", "https://www.education.gov.in"]
  ];
  const ol = make("ul");
  links.forEach(([text, href]) => {
    const li = make("li");
    const a = make("a", text);
    a.href = href; a.target = "_blank"; a.rel = "noopener";
    li.append(a);
    ol.append(li);
  });
  root.append(ol);
  root.append(make("p", "Also look up research on rote learning and assessment design, and add the papers you read here.", "small"));
}
