async function shortenUrl() {
  const longUrl = document.getElementById("longUrl").value;
  if (!longUrl) {
    alert("Please enter a valid URL!");
    return;
  }

  const response = await fetch("/shorten", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ longUrl })
  });

  const data = await response.json();

  if (data.error) {
    document.getElementById("result").innerHTML = `<p style="color:red">${data.error}</p>`;
  } else {
    document.getElementById("result").innerHTML = `
      <p>Your Short URL:</p>
      <a href="${data.shortUrl}" target="_blank">${data.shortUrl}</a>
    `;
  }
}
