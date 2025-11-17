document.getElementById("uploadForm").addEventListener("submit", async (e) => {
  e.preventDefault();
  
  const form = e.target;
  const fd = new FormData(form);

  const res = await fetch("/api/papers", {
    method: "POST",
    body: fd
  });

  const data = await res.json();
  const msg = document.getElementById("uploadMsg");

  if (res.ok) {
    msg.textContent = "Uploaded successfully! ID: " + data.id;
    form.reset();
  } else {
    msg.style.color = "red";
    msg.textContent = "Error: " + (data.error || JSON.stringify(data));
  }
});
