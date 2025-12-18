// Set current year in footer
document.addEventListener("DOMContentLoaded", () => {
  const yearSpan = document.getElementById("year");
  if (yearSpan) {
    yearSpan.textContent = new Date().getFullYear();
  }
});

// Simple front-end form handler (no real sending, just a success message)
function handleSubmit(event) {
  event.preventDefault();

  const status = document.getElementById("form-status");
  const form = event.target;

  if (!status) return false;

  const name = form.name.value.trim();
  const email = form.email.value.trim();
  const message = form.message.value.trim();

  if (!name || !email || !message) {
    status.textContent = "Please fill in all fields.";
    status.classList.remove("success");
    status.classList.add("error");
    return false;
  }

  status.textContent = "Thank you! Your message is recorded locally (no server yet).";
  status.classList.remove("error");
  status.classList.add("success");

  // Clear the form fields
  form.reset();

  return false;
}


