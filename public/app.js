async function loadBranches() {
  const res = await fetch("/api/papers/branches");
  const branches = await res.json();
  const sel = document.getElementById("branch");

  sel.innerHTML = `<option value="">All</option>`; // reset

  branches.forEach((b) => {
    const o = document.createElement("option");
    o.value = b;
    o.textContent = b;
    sel.appendChild(o);
  });
}

async function loadPapers() {
  const branch = document.getElementById("branch").value;
  const year = document.getElementById("year").value;
  const q = document.getElementById("q").value;

  const params = new URLSearchParams();
  if (branch) params.set("branch", branch);
  if (year) params.set("year", year);
  if (q) params.set("q", q);

  const res = await fetch("/api/papers?" + params.toString());
  const arr = await res.json();

  const list = document.getElementById("list");
  list.innerHTML = "";

  if (arr.length === 0) {
    list.textContent = "No papers found";
    return;
  }

  arr.forEach((p) => {
    const div = document.createElement("div");
    div.className = "card";
    div.innerHTML = `
      <strong>${p.title}</strong><br/>
      ${p.branch} — ${p.year || ""}<br/>
      <a href="/api/papers/${p.id}/download">Download</a>
    `;
    list.appendChild(div);
  });
}

document.getElementById("filterBtn").addEventListener("click", loadPapers);

// init
loadBranches();
loadPapers();
