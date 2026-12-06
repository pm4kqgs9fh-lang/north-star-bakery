/* ==========================================================
   North Star Bakery script

   1. Saved pre-order list (Products page)
      Visitors click "Add to my list" on a product. The list
      on the page updates and is saved with localStorage.
   2. Pre-order form (Contact page)
      The saved list is filled into the form, and the form is
      checked before it can be sent.
   ========================================================== */

// ---------- Data ----------

// Array of objects: every product a visitor can save.
// Each id matches the data-id on a button in products.html.
const products = [
  { id: "signature-loaf", name: "Signature Loaf", price: "$9 to $11" },
  { id: "country-sourdough", name: "Country sourdough", price: "$8 to $10" },
  { id: "seeded-multigrain", name: "Seeded multigrain", price: "$8 to $10" },
  { id: "baguette", name: "Baguette", price: "$4 to $5" },
  { id: "dinner-rolls", name: "Dinner rolls", price: "$6 to $8" },
  { id: "butter-croissant", name: "Butter croissant", price: "$4 to $5" },
  { id: "cinnamon-roll", name: "Cinnamon roll", price: "$4 to $6" },
  { id: "fruit-danish", name: "Seasonal fruit danish", price: "$4 to $6" },
  { id: "cookies", name: "Cookies", price: "$2 to $4 each" },
  { id: "cookie-tray", name: "Cookie tray", price: "$22 to $28" },
  { id: "six-inch-cake", name: "Six-inch celebration cake", price: "$32 to $45" },
  { id: "eight-inch-cake", name: "Eight-inch celebration cake", price: "$48 to $65" },
  { id: "cupcakes", name: "Cupcakes", price: "$30 to $42" },
  { id: "sheet-cake", name: "Event sheet cake", price: "$70 to $140" }
];

// Object: the message shown for each form problem
const errorMessages = {
  name: "Please enter your full name (at least 2 characters).",
  email: "Please enter an email address like name@example.com.",
  requestType: "Please choose a request type.",
  pickupMissing: "Please choose a pickup date for your order.",
  pickupTooSoon: "Please choose a date at least 2 days from today.",
  itemDetails: "Please tell us what you would like (at least 10 characters)."
};

// Array: the form fields that are checked
const formFields = ["name", "email", "request-type", "pickup-date", "item-details"];

// Array: the ids of the products on the visitor's list
let savedItems = [];

// ---------- Browser storage ----------

// Get the saved list back when a page opens
function loadSavedItems() {
  const stored = localStorage.getItem("savedItems");
  if (stored !== null) {
    // localStorage only keeps text, so turn the text back into an array
    savedItems = JSON.parse(stored);
  }
}

// Save the list every time it changes
function storeSavedItems() {
  localStorage.setItem("savedItems", JSON.stringify(savedItems));
}

// ---------- Saved pre-order list ----------

// Find one product object by its id
function findProduct(id) {
  for (let i = 0; i < products.length; i++) {
    if (products[i].id === id) {
      return products[i];
    }
  }
  return null;
}

// Add the product if it is not on the list. Remove it if it is.
function toggleItem(id) {
  const position = savedItems.indexOf(id);
  if (position === -1) {
    savedItems.push(id);
  } else {
    savedItems.splice(position, 1);
  }
  storeSavedItems();
  showSavedList();
  updateButtons();
}

// Empty the whole list
function clearList() {
  savedItems = [];
  storeSavedItems();
  showSavedList();
  updateButtons();
}

// Build the "My pre-order list" section on the Products page
function showSavedList() {
  const list = document.getElementById("saved-items");
  if (list === null) {
    return; // this page does not have the list
  }

  list.innerHTML = "";
  for (let i = 0; i < savedItems.length; i++) {
    const product = findProduct(savedItems[i]);
    if (product !== null) {
      const item = document.createElement("li");
      item.textContent = product.name + ", " + product.price;

      const removeButton = document.createElement("button");
      removeButton.type = "button";
      removeButton.className = "small-button";
      removeButton.textContent = "Remove";
      removeButton.addEventListener("click", function () {
        toggleItem(product.id);
      });

      item.appendChild(removeButton);
      list.appendChild(item);
    }
  }

  // Update the heading, the message, and the buttons under the list
  const count = savedItems.length;
  document.getElementById("list-heading").textContent = "My pre-order list (" + count + ")";

  const message = document.getElementById("list-message");
  const actions = document.getElementById("list-actions");
  if (count === 0) {
    message.textContent = "Your list is empty. Choose \"Add to my list\" on anything you would like to reserve.";
    actions.classList.add("hidden");
  } else {
    message.textContent = "Items on your list: " + count + ". Your list is saved on this device.";
    actions.classList.remove("hidden");
  }
}

// Make each product button match the list
function updateButtons() {
  const buttons = document.querySelectorAll(".save-button");
  for (let i = 0; i < buttons.length; i++) {
    const id = buttons[i].getAttribute("data-id");
    if (savedItems.indexOf(id) === -1) {
      buttons[i].textContent = "Add to my list";
      buttons[i].classList.remove("saved");
    } else {
      buttons[i].textContent = "Remove from my list";
      buttons[i].classList.add("saved");
    }
  }
}

// Listen for clicks on every product button
function setUpButtons() {
  const buttons = document.querySelectorAll(".save-button");
  for (let i = 0; i < buttons.length; i++) {
    const button = buttons[i];
    button.addEventListener("click", function () {
      toggleItem(button.getAttribute("data-id"));
    });
  }

  const clearButton = document.getElementById("clear-list");
  if (clearButton !== null) {
    clearButton.addEventListener("click", clearList);
  }
}

// ---------- Pre-order form: fill in the saved list ----------

function fillFormFromList() {
  const details = document.getElementById("item-details");
  if (savedItems.length === 0 || details.value !== "") {
    return; // nothing is saved, or the visitor already typed something
  }

  let text = "I would like to pre-order:";
  for (let i = 0; i < savedItems.length; i++) {
    const product = findProduct(savedItems[i]);
    if (product !== null) {
      text = text + "\n1 x " + product.name;
    }
  }

  details.value = text;
  document.getElementById("request-type").value = "pre-order";
  document.getElementById("prefill-note").classList.remove("hidden");
}

// ---------- Pre-order form: validation ----------

// Show a message under a field and mark the field
function showError(fieldId, message) {
  document.getElementById(fieldId + "-error").textContent = message;
  document.getElementById(fieldId).classList.add("input-error");
}

// Remove the message when the field is fixed
function clearError(fieldId) {
  document.getElementById(fieldId + "-error").textContent = "";
  document.getElementById(fieldId).classList.remove("input-error");
}

function checkName() {
  const value = document.getElementById("name").value.trim();
  if (value.length < 2) {
    showError("name", errorMessages.name);
    return false;
  }
  clearError("name");
  return true;
}

function checkEmail() {
  const value = document.getElementById("email").value.trim();
  const atPosition = value.indexOf("@");
  const dotPosition = value.lastIndexOf(".");
  // There must be text before the @, a dot after the @, and text after the dot
  if (atPosition < 1 || dotPosition < atPosition + 2 || dotPosition === value.length - 1) {
    showError("email", errorMessages.email);
    return false;
  }
  clearError("email");
  return true;
}

function checkRequestType() {
  const value = document.getElementById("request-type").value;
  if (value === "") {
    showError("request-type", errorMessages.requestType);
    return false;
  }
  clearError("request-type");
  return true;
}

function checkPickupDate() {
  const requestType = document.getElementById("request-type").value;
  const value = document.getElementById("pickup-date").value;

  // A date is only required when the visitor is ordering something
  if (value === "") {
    if (requestType === "pre-order" || requestType === "event") {
      showError("pickup-date", errorMessages.pickupMissing);
      return false;
    }
    clearError("pickup-date");
    return true;
  }

  // The bakery needs 2 days of notice
  const earliest = new Date();
  earliest.setHours(0, 0, 0, 0);
  earliest.setDate(earliest.getDate() + 2);
  const picked = new Date(value + "T00:00");
  if (picked < earliest) {
    showError("pickup-date", errorMessages.pickupTooSoon);
    return false;
  }
  clearError("pickup-date");
  return true;
}

function checkItemDetails() {
  const value = document.getElementById("item-details").value.trim();
  if (value.length < 10) {
    showError("item-details", errorMessages.itemDetails);
    return false;
  }
  clearError("item-details");
  return true;
}

// Runs when the visitor clicks "Send request"
function handleSubmit(event) {
  // This site has no server yet, so the form never leaves the page
  event.preventDefault();

  const nameOk = checkName();
  const emailOk = checkEmail();
  const typeOk = checkRequestType();
  const dateOk = checkPickupDate();
  const detailsOk = checkItemDetails();

  if (nameOk && emailOk && typeOk && dateOk && detailsOk) {
    showConfirmation();
  }
  // If something is wrong, the form stays filled in so the visitor can fix it
}

function showConfirmation() {
  const name = document.getElementById("name").value.trim();
  const confirmation = document.getElementById("form-confirmation");
  confirmation.textContent = "Thank you, " + name + ". Your request is in. We will reply by email within one business day.";
  confirmation.classList.remove("hidden");

  document.getElementById("request-form").reset();
  document.getElementById("prefill-note").classList.add("hidden");

  // The request was sent, so the saved list starts over
  savedItems = [];
  storeSavedItems();
}

// Check the form on submit, and clear a field's message when the visitor starts fixing it
function setUpForm() {
  const form = document.getElementById("request-form");
  if (form === null) {
    return; // this page does not have the form
  }

  // Turn off the browser's own pop-up messages so the messages above show under each field
  form.setAttribute("novalidate", "");

  fillFormFromList();
  form.addEventListener("submit", handleSubmit);

  for (let i = 0; i < formFields.length; i++) {
    const fieldId = formFields[i];
    document.getElementById(fieldId).addEventListener("input", function () {
      clearError(fieldId);
    });
  }

  // The pickup date rule depends on the request type, so clear its message too
  document.getElementById("request-type").addEventListener("input", function () {
    clearError("pickup-date");
  });
}

// ---------- Start ----------
loadSavedItems();
showSavedList();
setUpButtons();
updateButtons();
setUpForm();
